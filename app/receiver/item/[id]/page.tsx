"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  ArrowLeft,
  MapPin,
  Clock,
  Calendar,
  MessageSquare,
  ShieldCheck,
  AlertCircle,
  Package,
  Loader2,
  Navigation,
} from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { useToast } from "@/hooks/use-toast"
import { apiClient } from "@/lib/api-client"
import { GoogleMapUI } from "@/components/google-map-ui"

export default function ItemDetailsPage() {
  const { id } = useParams()
  const router = useRouter()
  const { toast } = useToast()
  
  const [loading, setLoading] = useState(true)
  const [item, setItem] = useState<any | null>(null)
  const [requestMessage, setRequestMessage] = useState("")
  const [isRequesting, setIsRequesting] = useState(false)
  const [requestSent, setRequestSent] = useState(false)

  useEffect(() => {
    const fetchItemDetails = async () => {
      try {
        setLoading(true)
        const response = await apiClient.get(`/items/${id}`)
        setItem(response.data.item || null)
      } catch (error: any) {
        toast({
          title: "Item Details Unavailable",
          description: error.message || "Failed to retrieve listing information.",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }
    if (id) {
      fetchItemDetails()
    }
  }, [id])

  const handleRequest = async () => {
    if (!item) return
    setIsRequesting(true)
    try {
      await apiClient.post("/requests", {
        itemId: item._id,
        requestMessage: requestMessage,
      })

      setRequestSent(true)
      toast({
        title: "Request Sent!",
        description: `Your request for "${item.title}" has been sent to the contributor.`,
      })
    } catch (error: any) {
      toast({
        title: "Failed to submit request",
        description: error.message || "Could not claim this item. It might be already claimed.",
        variant: "destructive",
      })
    } finally {
      setIsRequesting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-muted-foreground animate-pulse text-sm font-medium">Downloading listing specs...</p>
      </div>
    )
  }

  if (!item) {
    return (
      <div className="text-center py-20">
        <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-xl font-bold mb-2">Item not found</h3>
        <p className="text-muted-foreground mb-6">The donation item listing does not exist or has been deleted.</p>
        <Link href="/receiver/browse">
          <Button className="rounded-full">Back to Browse</Button>
        </Link>
      </div>
    )
  }

  const coordinates = item.location?.coordinates || [28.056702, -26.107567] // [lon, lat]
  const lon = coordinates[0]
  const lat = coordinates[1]
  const contributor = item.contributorId || {}

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20">
      <Link
        href="/receiver/browse"
        className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to browse
      </Link>
 
      <div className="grid lg:grid-cols-5 gap-8">
        {/* Left Column: Image & Main Info */}
        <div className="lg:col-span-3 space-y-6">
          <div className="relative aspect-video rounded-3xl overflow-hidden border-2 shadow-xl bg-muted flex items-center justify-center">
            {item.images && item.images.length > 0 ? (
              <Image src={item.images[0]} alt={item.title} fill className="object-cover" priority />
            ) : (
              <Package className="h-16 w-16 text-muted-foreground/30" />
            )}
          </div>

          <Card className="border-2 rounded-2xl overflow-hidden">
            <CardHeader className="pb-4">
              <div className="flex justify-between items-center">
                <CardTitle className="text-lg flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  Pickup Location
                </CardTitle>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="outline" size="sm" className="rounded-lg h-8 bg-transparent">
                    <Navigation className="h-3.5 w-3.5 mr-2" />
                    Get Directions
                  </Button>
                </a>
              </div>
            </CardHeader>
            <CardContent className="p-0 h-64 border-t">
              <GoogleMapUI
                className="rounded-none border-none"
                markers={[{ id: item._id, lat: lat, lng: lon, label: item.title }]}
              />
            </CardContent>
            <div className="bg-muted/30 px-6 py-3 border-t">
              <p className="text-xs text-muted-foreground flex items-center">
                <ShieldCheck className="h-3.5 w-3.5 mr-2 text-green-600" />
                Precise address will be shared after the contributor approves your request.
              </p>
            </div>
          </Card>

          <Card className="border-2 rounded-2xl">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <Badge className="bg-primary/10 text-primary border-none uppercase tracking-widest text-[10px] px-2 capitalize">
                    {item.category.replace("_", " ")}
                  </Badge>
                  <CardTitle className="text-3xl font-bold font-heading">{item.title}</CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <h3 className="font-bold flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-primary" />
                  Description
                </h3>
                <p className="text-muted-foreground leading-relaxed">{item.description}</p>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-muted/30 border space-y-1">
                  <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Quantity</div>
                  <div className="font-bold text-lg flex items-center gap-2">
                    <Package className="h-4 w-4 text-primary" />
                    {item.quantity} {item.unit}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-muted/30 border space-y-1">
                  <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Condition</div>
                  <div className="font-bold text-lg flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    {item.condition}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-muted/30 border space-y-1">
                  <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                    Expiry / Best By
                  </div>
                  <div className="font-bold text-lg flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-red-500" />
                    {item.expiryDate ? new Date(item.expiryDate).toLocaleDateString() : "N/A"}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Contributor Info & Request Form */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-2 rounded-2xl shadow-lg">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg">Contributor Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <ShieldCheck className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <div className="font-bold">{contributor.fullName || "Verified Contributor"}</div>
                  <div className="text-xs text-muted-foreground">NGO/Restaurant Partner</div>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex items-center text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 mr-3 text-primary/70" />
                  {item.locationName}
                </div>
                <div className="flex items-center text-sm text-muted-foreground">
                  <Clock className="h-4 w-4 mr-3 text-primary/70" />
                  Posted {new Date(item.createdAt).toLocaleDateString()}
                </div>
              </div>
            </CardContent>
            <CardFooter className="pt-0 pb-6 flex flex-col gap-3">
              <Link href={`/receiver/messages?recipientId=${contributor._id || contributor.id}`} className="w-full">
                <Button variant="outline" className="w-full rounded-xl bg-transparent">
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Chat with Contributor
                </Button>
              </Link>
            </CardFooter>
          </Card>

          {requestSent ? (
            <Card className="border-2 border-primary/20 bg-primary/5 rounded-2xl">
              <CardContent className="p-8 text-center space-y-4">
                <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto text-white shadow-lg shadow-primary/20">
                  <ShieldCheck className="h-8 w-8" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-bold">Request Submitted!</h3>
                  <p className="text-sm text-muted-foreground">
                    The contributor has been notified. You can track this request in your dashboard.
                  </p>
                </div>
                <Link href="/receiver/my-requests">
                  <Button className="w-full rounded-xl mt-4">View My Requests</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-2 rounded-2xl overflow-hidden">
              <div className="bg-primary px-6 py-4">
                <h3 className="text-white font-bold">Request This Item</h3>
              </div>
              <CardContent className="p-6 space-y-4">
                {item.availabilityStatus !== "available" ? (
                  <div className="text-center py-4 space-y-2">
                    <Badge variant="destructive" className="text-xs rounded-full">
                      Status: {item.availabilityStatus}
                    </Badge>
                    <p className="text-xs text-muted-foreground">This item is no longer accepting claim requests.</p>
                  </div>
                ) : (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="message">Message to Contributor</Label>
                      <Textarea
                        id="message"
                        placeholder="Tell the contributor why you need this item..."
                        className="min-h-[120px] rounded-xl focus:ring-primary"
                        value={requestMessage}
                        onChange={(e) => setRequestMessage(e.target.value)}
                      />
                      <p className="text-[10px] text-muted-foreground">
                        Briefly explain the intended use to help the contributor approve your request.
                      </p>
                    </div>
                    <Button
                      className="w-full h-12 rounded-xl text-base font-bold animate-pulse hover:animate-none"
                      onClick={handleRequest}
                      disabled={isRequesting}
                    >
                      {isRequesting ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Sending Request...
                        </>
                      ) : (
                        "Confirm Request"
                      )}
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

