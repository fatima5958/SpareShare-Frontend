"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CalendarIcon, Camera, Loader2, MapPin, X, UploadCloud } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { apiClient } from "@/lib/api-client"
import { LocationPickerMap } from "@/components/location-picker-map"

export default function PostItemPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)

  // Form State
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [category, setCategory] = useState<string>("")
  const [quantity, setQuantity] = useState<number | "">("")
  const [unit, setUnit] = useState("")
  const [condition, setCondition] = useState("")
  const [expiryDate, setExpiryDate] = useState("")
  const [locationName, setLocationName] = useState("")
  const [pickupInstructions, setPickupInstructions] = useState("")
  const [coords, setCoords] = useState<{ latitude: number; longitude: number }>({
    latitude: -26.107567, // Sandton, JHB default
    longitude: 28.056702,
  })
  const [images, setImages] = useState<string[]>([])

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    Array.from(files).forEach((file) => {
      if (file.size > 2 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: `${file.name} exceeds the 2MB limit.`,
          variant: "destructive",
        })
        return
      }

      const reader = new FileReader()
      reader.onloadend = () => {
        setImages((prev) => {
          if (prev.includes(reader.result as string)) return prev
          return [...prev, reader.result as string].slice(0, 5)
        })
      }
      reader.readAsDataURL(file)
    })
  }

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index))
  }

  // Attempt to geolocate user for dynamic proximity mapping
  useEffect(() => {
    if (typeof window !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCoords({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          })
        },
        (error) => {
          console.warn("Geolocation permission denied, using default coordinates.")
        }
      )
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!category) {
      toast({
        title: "Category required",
        description: "Please select a valid item category.",
        variant: "destructive",
      })
      return
    }
    if (!condition) {
      toast({
        title: "Condition required",
        description: "Please select the item condition details.",
        variant: "destructive",
      })
      return
    }
    if (!quantity || Number(quantity) <= 0) {
      toast({
        title: "Invalid Quantity",
        description: "Quantity must be greater than zero.",
        variant: "destructive",
      })
      return
    }

    setLoading(true)

    try {
      await apiClient.post("/items", {
        title,
        description,
        category,
        quantity: Number(quantity),
        unit: unit || "units",
        condition: condition || "Good",
        expiryDate: expiryDate ? new Date(expiryDate).toISOString() : undefined,
        locationName,
        latitude: coords.latitude,
        longitude: coords.longitude,
        pickupInstructions: pickupInstructions || undefined,
        images,
      })

      toast({
        title: "Item Posted Successfully!",
        description: "Your listing is now visible to receivers in your area.",
      })
      router.push("/contributor/my-listings")
    } catch (error: any) {
      toast({
        title: "Failed to post item",
        description: error.message || "An unexpected error occurred. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-heading">Post New Item</h1>
        <p className="text-muted-foreground">Share your surplus items with those who need them.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <Card className="border-2 shadow-xl">
          <CardHeader>
            <CardTitle>Item Details</CardTitle>
            <CardDescription>Provide accurate information about the item you're donating.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Item Name</Label>
              <Input
                id="title"
                placeholder="e.g. 5kg Fresh Tomatoes, 20 Loaves of Bread"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select value={category} onValueChange={(val) => setCategory(val)}>
                  <SelectTrigger id="category">
                    <SelectValue placeholder="Select Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="food">Fresh Food</SelectItem>
                    <SelectItem value="grocery">Groceries</SelectItem>
                    <SelectItem value="clothes">Clothing</SelectItem>
                    <SelectItem value="appliance">Appliances</SelectItem>
                    <SelectItem value="household_essential">Household Essentials</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-2">
                  <Label htmlFor="quantity">Quantity</Label>
                  <Input
                    id="quantity"
                    type="number"
                    min="1"
                    placeholder="e.g. 10"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value ? Number(e.target.value) : "")}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="unit">Unit</Label>
                  <Input
                    id="unit"
                    placeholder="e.g. kg, units"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="condition">Condition</Label>
                <Select value={condition} onValueChange={(val) => setCondition(val)}>
                  <SelectTrigger id="condition">
                    <SelectValue placeholder="Select Condition" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Fresh">Fresh (Food only)</SelectItem>
                    <SelectItem value="Excellent">Excellent</SelectItem>
                    <SelectItem value="Good">Good</SelectItem>
                    <SelectItem value="Lightly Used">Lightly Used</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="expiry">Expiry Date (for Food)</Label>
                <div className="relative">
                  <CalendarIcon className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="expiry"
                    type="date"
                    className="pl-10"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Describe the condition, packaging, packaging details, or any other description..."
                className="min-h-[100px]"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            {/* Geolocation Pinning & Map Picker Section */}
            <div className="space-y-4 border-t pt-6">
              <h3 className="font-bold text-base flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" />
                Pickup Location & Geotagging
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="location">Pickup Address / Location Name</Label>
                  <Input
                    id="location"
                    placeholder="e.g. 12 Sandton Drive, Morningside"
                    value={locationName}
                    onChange={(e) => setLocationName(e.target.value)}
                    required
                    className="rounded-xl border-2"
                  />
                  <p className="text-[10px] text-muted-foreground">
                    This text address is displayed publicly on the listing feed.
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pickupInstructions">Pickup Instructions (Optional)</Label>
                  <Input
                    id="pickupInstructions"
                    placeholder="e.g. Knock on door 4B"
                    value={pickupInstructions}
                    onChange={(e) => setPickupInstructions(e.target.value)}
                    className="rounded-xl border-2"
                  />
                  <p className="text-[10px] text-muted-foreground">
                    Specific access details shared only with approved claimants.
                  </p>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <Label>Interactive Map Coordinates Selector</Label>
                <LocationPickerMap
                  latitude={coords.latitude}
                  longitude={coords.longitude}
                  onChange={(newCoords) => {
                    setCoords({
                      latitude: newCoords.latitude,
                      longitude: newCoords.longitude,
                    })
                    if (newCoords.address) {
                      setLocationName(newCoords.address)
                    }
                  }}
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex flex-col gap-1">
                <Label>Item Images (Max 5)</Label>
                <p className="text-xs text-muted-foreground">
                  The first image will be used as the front cover on the items feed.
                </p>
              </div>
              
              {/* Image Previews */}
              {images.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                  {images.map((img, idx) => (
                    <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border bg-muted">
                      <img src={img} alt="Preview" className="w-full h-full object-cover" />
                      
                      {idx === 0 && (
                        <div className="absolute bottom-1.5 left-1.5 bg-primary text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow-sm">
                          Cover
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute top-1 right-1 bg-destructive text-destructive-foreground p-1 rounded-full hover:opacity-90 transition-opacity"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Uploader Box */}
              {images.length < 5 && (
                <label className="border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center space-y-2 hover:bg-muted/50 transition-colors cursor-pointer border-muted">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={handleImageChange}
                  />
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <UploadCloud className="h-6 w-6 text-primary" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium">Click to upload or drag and drop</p>
                    <p className="text-xs text-muted-foreground">PNG, JPG or JPEG (max. 2MB)</p>
                  </div>
                </label>
              )}
            </div>
          </CardContent>
          <CardFooter className="flex justify-end gap-3 border-t pt-6 bg-muted/20">
            <Button type="button" variant="ghost" onClick={() => router.back()}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="px-8 rounded-full">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Posting...
                </>
              ) : (
                "Post Item"
              )}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  )
}

