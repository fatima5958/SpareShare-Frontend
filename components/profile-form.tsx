"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Camera, Loader2, MapPin, Phone, ShieldCheck, Star } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/context/AuthContext"
import { apiClient } from "@/lib/api-client"

export function ProfileForm() {
  const { user, refreshProfile } = useAuth()
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  // Form Fields States
  const [fullName, setFullName] = useState("")
  const [phone, setPhone] = useState("")
  const [city, setCity] = useState("")
  const [address, setAddress] = useState("")

  // Sync fields whenever user context finishes loading
  useEffect(() => {
    if (user) {
      setFullName(user.fullName || "")
      setPhone(user.phone || "")
      setCity(user.city || "")
      setAddress(user.address || "")
    }
  }, [user])

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-2">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-xs text-muted-foreground animate-pulse">Loading profile settings...</p>
      </div>
    )
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!fullName.trim()) {
      toast({
        title: "Full Name is required",
        variant: "destructive",
      })
      return
    }
    if (!phone.trim()) {
      toast({
        title: "Phone number is required",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    try {
      await apiClient.put("/users/profile", {
        fullName,
        phone,
        city,
        address,
      })

      // Sync updated context state
      await refreshProfile()

      toast({
        title: "Profile Updated",
        description: "Your changes have been successfully saved to your profile.",
      })
    } catch (error: any) {
      console.error("Failed to save profile:", error)
      toast({
        title: "Update Failed",
        description: error.message || "Could not save your changes. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSave} className="max-w-3xl mx-auto space-y-8">
      <Card className="border-2 shadow-xl rounded-2xl overflow-hidden">
        <div className="h-32 bg-gradient-to-r from-primary/20 via-accent/20 to-primary/10" />
        <CardHeader className="relative pt-0 pb-8 px-8">
          <div className="absolute -top-12 left-8 flex items-end gap-6">
            <div className="relative group">
              <Avatar className="h-24 w-24 border-4 border-background shadow-xl">
                <AvatarImage src={user.profileImage || "/placeholder.svg"} />
                <AvatarFallback className="text-2xl font-bold bg-primary text-white">
                  {fullName.charAt(0) || "U"}
                </AvatarFallback>
              </Avatar>
              <button type="button" className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="text-white h-6 w-6" />
              </button>
            </div>
            <div className="pb-2">
              <div className="flex items-center gap-2">
                <CardTitle className="text-2xl font-bold font-heading">{fullName || "SpareShare User"}</CardTitle>
                {user.isVerified && (
                  <ShieldCheck className="h-5 w-5 text-emerald-600 fill-emerald-100" />
                )}
              </div>
              <div className="capitalize flex items-center gap-1.5 mt-1.5 flex-wrap">
                <Badge variant="secondary" className="px-2 py-0.5 text-[10px] capitalize">
                  {user.role}
                </Badge>
                {user.rating > 0 && (
                  <Badge variant="outline" className="px-2 py-0.5 text-[10px] flex items-center gap-1">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                    {user.rating.toFixed(1)} rating
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="px-8 space-y-8 mt-4">
          <div className="grid md:grid-cols-2 gap-6 pt-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input 
                id="fullName" 
                value={fullName} 
                onChange={(e) => setFullName(e.target.value)} 
                className="rounded-lg h-11 border-2" 
                required 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email Address (Cannot change)</Label>
              <Input 
                id="email" 
                type="email" 
                value={user.email} 
                className="rounded-lg h-11 border-2 bg-muted/30" 
                disabled 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
                <Input 
                  id="phone" 
                  value={phone} 
                  onChange={(e) => setPhone(e.target.value)} 
                  className="pl-10 rounded-lg h-11 border-2" 
                  required 
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Input 
                id="city" 
                value={city} 
                onChange={(e) => setCity(e.target.value)} 
                className="rounded-lg h-11 border-2" 
                placeholder="e.g. Johannesburg, Karachi" 
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Street Address / Organization Location</Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
              <Input
                id="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="pl-10 rounded-lg h-11 border-2"
                placeholder="e.g. 12 Sandton Drive, Morningside"
              />
            </div>
          </div>
        </CardContent>
        <CardFooter className="bg-muted/30 px-8 py-6 border-t flex justify-end gap-3">
          <Button 
            type="button" 
            variant="ghost" 
            className="rounded-lg" 
            onClick={() => {
              setFullName(user.fullName || "")
              setPhone(user.phone || "")
              setCity(user.city || "")
              setAddress(user.address || "")
            }}
          >
            Discard Changes
          </Button>
          <Button type="submit" className="rounded-full px-8 shadow-lg shadow-primary/20" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              "Save Profile"
            )}
          </Button>
        </CardFooter>
      </Card>
    </form>
  )
}
