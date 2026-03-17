"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Upload, Save } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { useProperty, useUpdateProperty } from "@/hooks/use-properties";
import type { PropertyType, UpdatePropertyDto } from "@/types";
import { toast } from "sonner";

const PROPERTY_TYPES: { value: PropertyType; label: string }[] = [
  { value: "HOTEL", label: "Hotel" },
  { value: "MOTEL", label: "Motel" },
  { value: "HOMESTAY", label: "Homestay" },
  { value: "APARTMENT", label: "Apartment" },
  { value: "VILLA", label: "Villa" },
  { value: "RESORT", label: "Resort" },
];

const AMENITIES = [
  "WiFi",
  "Air Conditioning",
  "Parking",
  "Pool",
  "Gym",
  "Restaurant",
  "Bar",
  "Spa",
  "Laundry",
  "Room Service",
  "Elevator",
  "Reception 24/7",
  "Pet Friendly",
  "Wheelchair Accessible",
  "Kitchen",
  "TV",
  "Hair Dryer",
  "Iron",
  "Balcony",
  "Garden",
];

export default function EditPropertyPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const { data: property, isLoading } = useProperty(params.id);
  const updateProperty = useUpdateProperty();

  // Form state
  const [name, setName] = useState("");
  const [type, setType] = useState<PropertyType | "">("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [ward, setWard] = useState("");
  const [district, setDistrict] = useState("");
  const [city, setCity] = useState("");
  const [amenities, setAmenities] = useState<string[]>([]);
  const [checkInTime, setCheckInTime] = useState("14:00");
  const [checkOutTime, setCheckOutTime] = useState("12:00");
  const [cancelPolicy, setCancelPolicy] = useState("");

  // Populate form when property loads
  useEffect(() => {
    if (property) {
      setName(property.name);
      setType(property.type);
      setDescription(property.description);
      setAddress(property.address);
      setWard(property.ward ?? "");
      setDistrict(property.district);
      setCity(property.city);
      setAmenities(property.amenities);
      setCheckInTime(property.checkInTime);
      setCheckOutTime(property.checkOutTime);
      setCancelPolicy(property.cancelPolicy);
    }
  }, [property]);

  function toggleAmenity(amenity: string) {
    setAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
  }

  function handleSave() {
    if (!type || !params.id) return;
    const dto: UpdatePropertyDto = {
      name: name.trim(),
      type: type as PropertyType,
      description: description.trim(),
      address: address.trim(),
      ward: ward.trim() || undefined,
      district: district.trim(),
      city: city.trim(),
      amenities,
      checkInTime,
      checkOutTime,
      cancelPolicy,
    };

    updateProperty.mutate(
      { id: params.id, dto },
      {
        onSuccess: () => {
          toast.success("Property updated successfully!");
        },
        onError: (error) => {
          toast.error(error.message || "Failed to update property");
        },
      }
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Card>
          <CardContent className="space-y-4 p-6">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-24 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/host/properties">
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Edit Property</h1>
            <p className="text-sm text-muted-foreground">
              {property?.name ?? "Loading..."}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/host/properties">
            <Button variant="outline">Cancel</Button>
          </Link>
          <Button onClick={handleSave} disabled={updateProperty.isPending}>
            {updateProperty.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Changes
          </Button>
        </div>
      </div>

      {/* Basic Info */}
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
          <CardDescription>Property name, type, and description</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Property Name *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="type">Property Type *</Label>
              <Select value={type} onValueChange={(v) => setType(v as PropertyType)}>
                <SelectTrigger id="type">
                  <SelectValue placeholder="Select a type" />
                </SelectTrigger>
                <SelectContent>
                  {PROPERTY_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Location */}
      <Card>
        <CardHeader>
          <CardTitle>Location</CardTitle>
          <CardDescription>Where your property is located</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="address">Address *</Label>
            <Input
              id="address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="ward">Ward</Label>
              <Input
                id="ward"
                value={ward}
                onChange={(e) => setWard(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="district">District *</Label>
              <Input
                id="district"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="city">City *</Label>
              <Input
                id="city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Amenities */}
      <Card>
        <CardHeader>
          <CardTitle>Amenities</CardTitle>
          <CardDescription>Facilities and features your property offers</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {AMENITIES.map((amenity) => (
              <label
                key={amenity}
                className="flex items-center gap-2 rounded-lg border border-border p-3 cursor-pointer hover:bg-muted/50 transition-colors"
              >
                <Checkbox
                  checked={amenities.includes(amenity)}
                  onCheckedChange={() => toggleAmenity(amenity)}
                />
                <span className="text-sm">{amenity}</span>
              </label>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Policies */}
      <Card>
        <CardHeader>
          <CardTitle>Policies</CardTitle>
          <CardDescription>Check-in/out times and cancellation policy</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="checkIn">Check-in Time</Label>
              <Input
                id="checkIn"
                type="time"
                value={checkInTime}
                onChange={(e) => setCheckInTime(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="checkOut">Check-out Time</Label>
              <Input
                id="checkOut"
                type="time"
                value={checkOutTime}
                onChange={(e) => setCheckOutTime(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="cancelPolicy">Cancellation Policy</Label>
            <Textarea
              id="cancelPolicy"
              rows={3}
              value={cancelPolicy}
              onChange={(e) => setCancelPolicy(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Images */}
      <Card>
        <CardHeader>
          <CardTitle>Images</CardTitle>
          <CardDescription>Photos of your property</CardDescription>
        </CardHeader>
        <CardContent>
          {property?.images && property.images.length > 0 ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {property.images.map((img, i) => (
                  <div
                    key={i}
                    className="aspect-video rounded-lg bg-muted overflow-hidden"
                  >
                    <img src={img} alt={`Image ${i + 1}`} className="h-full w-full object-cover" />
                  </div>
                ))}
              </div>
              <Separator />
            </div>
          ) : null}
          <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-8 bg-muted/30 mt-4">
            <Upload className="h-8 w-8 text-muted-foreground/50 mb-2" />
            <p className="text-sm text-muted-foreground">
              Drag & drop or click to upload more images
            </p>
            <Button variant="outline" size="sm" className="mt-3">
              Choose Files
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Bottom Actions */}
      <div className="flex items-center justify-end gap-2 pb-6">
        <Link href="/host/properties">
          <Button variant="outline">Cancel</Button>
        </Link>
        <Button onClick={handleSave} disabled={updateProperty.isPending}>
          {updateProperty.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Save Changes
        </Button>
      </div>
    </div>
  );
}
