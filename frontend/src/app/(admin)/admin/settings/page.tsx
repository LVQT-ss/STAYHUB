"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Setting, ApiResponse } from "@/types";
import {
  Settings,
  Save,
  Plus,
  Trash2,
  Pencil,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";

// Common settings with labels
const KNOWN_SETTINGS: Record<string, { label: string; description: string }> = {
  system_fee_percent: { label: "System Fee (%)", description: "Platform commission percentage on each booking" },
  site_name: { label: "Site Name", description: "The name displayed across the platform" },
  support_email: { label: "Support Email", description: "Email address for customer support" },
  support_phone: { label: "Support Phone", description: "Phone number for customer support" },
  currency: { label: "Default Currency", description: "Default currency for the platform" },
  min_payout_amount: { label: "Min Payout Amount", description: "Minimum amount required for host payouts" },
};

function useSettings() {
  return useQuery<Setting[]>({
    queryKey: ["admin", "settings"],
    queryFn: async () => {
      const { data: res } = await api.get<ApiResponse<Setting[]>>("/admin/settings");
      return res.data;
    },
  });
}

function useUpdateSetting() {
  const queryClient = useQueryClient();
  return useMutation<Setting, Error, { key: string; value: Record<string, unknown> }>({
    mutationFn: async ({ key, value }) => {
      const { data: res } = await api.put<ApiResponse<Setting>>(`/admin/settings/${key}`, { value });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "settings"] });
    },
  });
}

function useDeleteSetting() {
  const queryClient = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: async (key) => {
      await api.delete(`/admin/settings/${key}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "settings"] });
    },
  });
}

function SettingSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <Skeleton className="h-8 w-[200px]" />
          <Skeleton className="h-8 flex-1" />
          <Skeleton className="h-8 w-[60px]" />
        </div>
      ))}
    </div>
  );
}

export default function AdminSettingsPage() {
  const { data: settings, isLoading } = useSettings();
  const updateSetting = useUpdateSetting();
  const deleteSetting = useDeleteSetting();

  const [editValues, setEditValues] = useState<Record<string, string>>({});
  const [addDialog, setAddDialog] = useState(false);
  const [newKey, setNewKey] = useState("");
  const [newValue, setNewValue] = useState("");
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; key: string }>({ open: false, key: "" });

  // Initialize edit values from settings
  const getDisplayValue = (setting: Setting): string => {
    if (typeof setting.value === "object" && setting.value !== null) {
      if ("value" in setting.value) return String(setting.value.value);
      return JSON.stringify(setting.value);
    }
    return String(setting.value);
  };

  const handleSave = (key: string) => {
    const val = editValues[key];
    if (val === undefined) return;

    updateSetting.mutate(
      { key, value: { value: val } },
      {
        onSuccess: () => {
          toast.success(`Setting "${key}" updated`);
          setEditValues((prev) => {
            const next = { ...prev };
            delete next[key];
            return next;
          });
        },
        onError: () => toast.error("Failed to update setting"),
      }
    );
  };

  const handleAdd = () => {
    if (!newKey.trim() || !newValue.trim()) {
      toast.error("Key and value are required");
      return;
    }
    updateSetting.mutate(
      { key: newKey.trim(), value: { value: newValue.trim() } },
      {
        onSuccess: () => {
          toast.success("Setting added");
          setAddDialog(false);
          setNewKey("");
          setNewValue("");
        },
        onError: () => toast.error("Failed to add setting"),
      }
    );
  };

  const handleDelete = () => {
    deleteSetting.mutate(deleteDialog.key, {
      onSuccess: () => {
        toast.success("Setting deleted");
        setDeleteDialog({ open: false, key: "" });
      },
      onError: () => toast.error("Failed to delete setting"),
    });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Settings</h1>
          <p className="text-sm text-muted-foreground">
            Configure platform settings and system parameters
          </p>
        </div>
        <Button size="sm" onClick={() => setAddDialog(true)}>
          <Plus className="h-4 w-4" />
          Add Setting
        </Button>
      </div>

      {/* Known Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            System Configuration
          </CardTitle>
          <CardDescription>Core platform settings</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <SettingSkeleton />
          ) : (
            <div className="space-y-4">
              {Object.entries(KNOWN_SETTINGS).map(([key, meta]) => {
                const setting = settings?.find((s) => s.key === key);
                const currentValue = setting ? getDisplayValue(setting) : "";
                const editValue = editValues[key];
                const hasChanges = editValue !== undefined && editValue !== currentValue;

                return (
                  <div key={key} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                    <div className="sm:w-[200px] shrink-0">
                      <p className="text-sm font-medium">{meta.label}</p>
                      <p className="text-xs text-muted-foreground">{meta.description}</p>
                    </div>
                    <div className="flex-1 flex items-center gap-2">
                      <Input
                        value={editValue ?? currentValue}
                        onChange={(e) => setEditValues((prev) => ({ ...prev, [key]: e.target.value }))}
                        placeholder={`Enter ${meta.label.toLowerCase()}...`}
                      />
                      <Button
                        size="icon"
                        variant={hasChanges ? "default" : "outline"}
                        disabled={!hasChanges || updateSetting.isPending}
                        onClick={() => handleSave(key)}
                      >
                        <Save className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* All Settings Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Settings</CardTitle>
          <CardDescription>
            Raw key-value pairs stored in the system
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <SettingSkeleton />
          ) : settings && settings.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Key</TableHead>
                  <TableHead>Value</TableHead>
                  <TableHead className="hidden sm:table-cell">Updated</TableHead>
                  <TableHead className="w-20" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {settings.map((setting) => (
                  <TableRow key={setting.id}>
                    <TableCell className="font-mono text-sm">{setting.key}</TableCell>
                    <TableCell className="max-w-[300px]">
                      <p className="truncate text-sm text-muted-foreground">{getDisplayValue(setting)}</p>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell text-muted-foreground">
                      {new Date(setting.updatedAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => {
                            setEditValues((prev) => ({ ...prev, [setting.key]: getDisplayValue(setting) }));
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                        >
                          <Pencil className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => setDeleteDialog({ open: true, key: setting.key })}
                        >
                          <Trash2 className="h-3 w-3 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">No settings configured yet</p>
          )}
        </CardContent>
      </Card>

      {/* Add Setting Dialog */}
      <Dialog open={addDialog} onOpenChange={setAddDialog}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Add Setting</DialogTitle>
            <DialogDescription>Add a new configuration key-value pair.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="setting-key">Key</Label>
              <Input
                id="setting-key"
                placeholder="e.g. max_upload_size"
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="setting-value">Value</Label>
              <Input
                id="setting-value"
                placeholder="Enter value..."
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleAdd} disabled={updateSetting.isPending}>
              {updateSetting.isPending ? "Adding..." : "Add Setting"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ open, key: open ? deleteDialog.key : "" })}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Setting</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the setting <span className="font-mono font-medium">{deleteDialog.key}</span>? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialog({ open: false, key: "" })}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleteSetting.isPending}>
              {deleteSetting.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
