"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Upload } from "lucide-react";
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
import { useCreateRoomType } from "@/hooks/use-room-types";
import type { CreateRoomTypeDto } from "@/types";
import { toast } from "sonner";

const BED_TYPES = [
  "Single",
  "Double",
  "Queen",
  "King",
  "Twin",
  "Bunk Bed",
  "Sofa Bed",
];

const ROOM_AMENITIES = [
  "WiFi",
  "Air Conditioning",
  "TV",
  "Mini Bar",
  "Safe",
  "Hair Dryer",
  "Iron",
  "Balcony",
  "Bathtub",
  "Shower",
  "Coffee Maker",
  "Desk",
  "Wardrobe",
  "Heating",
  "Sea View",
  "City View",
];

export default function NewRoomTypePage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const propertyId = params.id;
  const createRoomType = useCreateRoomType();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [bedType, setBedType] = useState("");
  const [maxGuests, setMaxGuests] = useState(2);
  const [area, setArea] = useState<number | "">("");
  const [pricePerNight, setPricePerNight] = useState<number | "">("");
  const [totalRooms, setTotalRooms] = useState(1);
  const [amenities, setAmenities] = useState<string[]>([]);

  function toggleAmenity(amenity: string) {
    setAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
  }

  function handleSubmit() {
    if (!name.trim() || !bedType || !pricePerNight) {
      toast.error("Please fill in all required fields");
      return;
    }

    const dto: CreateRoomTypeDto = {
      propertyId,
      name: name.trim(),
      description: description.trim() || undefined,
      bedType,
      maxGuests,
      area: area ? Number(area) : undefined,
      pricePerNight: Number(pricePerNight),
      totalRooms,
      amenities,
    };

    createRoomType.mutate(dto, {
      onSuccess: () => {
        toast.success("Room type created successfully!");
        router.push(`/host/properties/${propertyId}/rooms`);
      },
      onError: (error) => {
        toast.error(error.message || "Failed to create room type");
      },
    });
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href={`/host/properties/${propertyId}/rooms`}>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Add Room Type</h1>
          <p className="text-sm text-muted-foreground">
            Create a new room type for this property.
          </p>
        </div>
      </div>

      {/* Basic Info */}
      <Card>
        <CardHeader>
          <CardTitle>Room Details</CardTitle>
          <CardDescription>Basic information about this room type</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Room Type Name *</Label>
            <Input
              id="name"
              placeholder="e.g. Deluxe King Room"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Describe the room, its features and view..."
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="bedType">Bed Type *</Label>
              <Select value={bedType} onValueChange={(val) => setBedType(val ?? '')}>
                <SelectTrigger id="bedType">
                  <SelectValue placeholder="Select bed type" />
                </SelectTrigger>
                <SelectContent>
                  {BED_TYPES.map((bt) => (
                    <SelectItem key={bt} value={bt}>
                      {bt}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="maxGuests">Max Guests *</Label>
              <Input
                id="maxGuests"
                type="number"
                min={1}
                max={20}
                value={maxGuests}
                onChange={(e) => setMaxGuests(Number(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="area">Area (m&sup2;)</Label>
              <Input
                id="area"
                type="number"
                min={1}
                placeholder="e.g. 35"
                value={area}
                onChange={(e) =>
                  setArea(e.target.value ? Number(e.target.value) : "")
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="totalRooms">Total Rooms *</Label>
              <Input
                id="totalRooms"
                type="number"
                min={1}
                value={totalRooms}
                onChange={(e) => setTotalRooms(Number(e.target.value))}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Pricing */}
      <Card>
        <CardHeader>
          <CardTitle>Pricing</CardTitle>
          <CardDescription>Set the nightly rate for this room type</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-w-xs">
            <Label htmlFor="price">Price per Night (USD) *</Label>
            <Input
              id="price"
              type="number"
              min={0}
              step={0.01}
              placeholder="0.00"
              value={pricePerNight}
              onChange={(e) =>
                setPricePerNight(e.target.value ? Number(e.target.value) : "")
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Amenities */}
      <Card>
        <CardHeader>
          <CardTitle>Room Amenities</CardTitle>
          <CardDescription>Features available in this room type</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {ROOM_AMENITIES.map((amenity) => (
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

      {/* Images */}
      <Card>
        <CardHeader>
          <CardTitle>Images</CardTitle>
          <CardDescription>Upload photos of this room type</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-8 bg-muted/30">
            <Upload className="h-8 w-8 text-muted-foreground/50 mb-2" />
            <p className="text-sm text-muted-foreground">
              Drag & drop or click to upload room images
            </p>
            <Button variant="outline" size="sm" className="mt-3">
              Choose Files
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex items-center justify-end gap-2 pb-6">
        <Link href={`/host/properties/${propertyId}/rooms`}>
          <Button variant="outline">Cancel</Button>
        </Link>
        <Button onClick={handleSubmit} disabled={createRoomType.isPending}>
          {createRoomType.isPending && (
            <Loader2 className="h-4 w-4 animate-spin" />
          )}
          Create Room Type
        </Button>
      </div>
    </div>
  );
}
