"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Upload, Loader2 } from "lucide-react";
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
import { Separator } from "@/components/ui/separator";
import { useCreateProperty } from "@/hooks/use-properties";
import type { PropertyType, CreatePropertyDto } from "@/types";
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

const STEPS = [
  { id: 0, title: "Basic Info", description: "Name, type & description" },
  { id: 1, title: "Location", description: "Address details" },
  { id: 2, title: "Amenities", description: "Facilities & features" },
  { id: 3, title: "Policies", description: "Rules & terms" },
  { id: 4, title: "Images", description: "Photos of your property" },
];

export default function NewPropertyPage() {
  const router = useRouter();
  const createProperty = useCreateProperty();
  const [step, setStep] = useState(0);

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
  const [cancelPolicy, setCancelPolicy] = useState("Free cancellation up to 24 hours before check-in.");

  function toggleAmenity(amenity: string) {
    setAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
  }

  function canProceed(): boolean {
    switch (step) {
      case 0:
        return !!name.trim() && !!type && !!description.trim();
      case 1:
        return !!address.trim() && !!district.trim() && !!city.trim();
      default:
        return true;
    }
  }

  function handleSubmit() {
    if (!type) return;
    const dto: CreatePropertyDto = {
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

    createProperty.mutate(dto, {
      onSuccess: (property) => {
        toast.success("Property created successfully!");
        router.push(`/host/properties/${property.id}/edit`);
      },
      onError: (error) => {
        toast.error(error.message || "Failed to create property");
      },
    });
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/host/properties">
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-foreground">New Property</h1>
          <p className="text-sm text-muted-foreground">
            Fill in the details to list your new property.
          </p>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center gap-2">
        {STEPS.map((s, i) => (
          <div key={s.id} className="flex items-center gap-2 flex-1">
            <button
              onClick={() => setStep(i)}
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-medium transition-colors ${
                i < step
                  ? "bg-primary text-primary-foreground"
                  : i === step
                  ? "bg-primary text-primary-foreground ring-2 ring-primary/30"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {i < step ? <Check className="h-4 w-4" /> : i + 1}
            </button>
            <div className="hidden sm:block min-w-0">
              <p className="text-xs font-medium text-foreground truncate">{s.title}</p>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={`h-px flex-1 ${
                  i < step ? "bg-primary" : "bg-border"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle>{STEPS[step].title}</CardTitle>
          <CardDescription>{STEPS[step].description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Step 0: Basic Info */}
          {step === 0 && (
            <>
              <div className="space-y-2">
                <Label htmlFor="name">Property Name *</Label>
                <Input
                  id="name"
                  placeholder="e.g. Sunny Beach Resort"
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
              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  placeholder="Describe your property, highlights, and what makes it special..."
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </>
          )}

          {/* Step 1: Location */}
          {step === 1 && (
            <>
              <div className="space-y-2">
                <Label htmlFor="address">Address *</Label>
                <Input
                  id="address"
                  placeholder="Street address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="ward">Ward</Label>
                  <Input
                    id="ward"
                    placeholder="Ward/Commune"
                    value={ward}
                    onChange={(e) => setWard(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="district">District *</Label>
                  <Input
                    id="district"
                    placeholder="District"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">City *</Label>
                  <Input
                    id="city"
                    placeholder="City/Province"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>
              </div>
            </>
          )}

          {/* Step 2: Amenities */}
          {step === 2 && (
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
          )}

          {/* Step 3: Policies */}
          {step === 3 && (
            <>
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
            </>
          )}

          {/* Step 4: Images */}
          {step === 4 && (
            <div className="space-y-4">
              <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-12 bg-muted/30">
                <Upload className="h-10 w-10 text-muted-foreground/50 mb-3" />
                <p className="text-sm font-medium text-foreground">
                  Upload property images
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Drag & drop or click to browse. PNG, JPG up to 5MB each.
                </p>
                <Button variant="outline" size="sm" className="mt-4">
                  Choose Files
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                You can add images after creating the property as well.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => setStep((s) => s - 1)}
          disabled={step === 0}
        >
          <ArrowLeft className="h-4 w-4" />
          Previous
        </Button>
        {step < STEPS.length - 1 ? (
          <Button onClick={() => setStep((s) => s + 1)} disabled={!canProceed()}>
            Next
            <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button onClick={handleSubmit} disabled={createProperty.isPending}>
            {createProperty.isPending && (
              <Loader2 className="h-4 w-4 animate-spin" />
            )}
            Create Property
          </Button>
        )}
      </div>
    </div>
  );
}
