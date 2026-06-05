"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MoreVertical, Edit, Trash2, Eye, MessageSquare, CheckCircle2, Clock, AlertCircle, Package, Loader2 } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import Image from "next/image"
import Link from "next/link"
import { useAuth } from "@/context/AuthContext"
import { apiClient } from "@/lib/api-client"
import { useToast } from "@/hooks/use-toast"

export default function MyListingsPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState<any[]>([])
  const [requests, setRequests] = useState<any[]>([])

  const fetchListingsData = async () => {
    if (!user) return
    try {
      setLoading(true)
      const [itemsRes, requestsRes] = await Promise.all([
        apiClient.get(`/items?contributorId=${user.id || user._id}&status=all`),
        apiClient.get("/requests")
      ])
      setItems(itemsRes.data.items || [])
      setRequests(requestsRes.data.requests || [])
    } catch (error) {
      console.error("Failed to load contributor listings:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchListingsData()
  }, [user])

  const handleDeleteListing = async (itemId: string) => {
    if (!confirm("Are you sure you want to permanently delete this listing?")) return
    try {
      await apiClient.delete(`/items/${itemId}`)
      toast({
        title: "Listing Deleted",
        description: "The item listing has been successfully removed.",
      })
      await fetchListingsData()
    } catch (error: any) {
      toast({
        title: "Delete Failed",
        description: error.message || "Could not delete the listing at this time.",
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-muted-foreground animate-pulse text-sm">Retrieving your listings feed...</p>
      </div>
    )
  }

  const activeItems = items.filter(
    (item) => item.availabilityStatus === "available" || item.availabilityStatus === "pending"
  )
  const claimedItems = items.filter((item) => item.availabilityStatus === "claimed")

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading">My Listings</h1>
          <p className="text-muted-foreground">Manage and track your donated items.</p>
        </div>
        <Link href="/contributor/post-item">
          <Button className="rounded-full">Post New Item</Button>
        </Link>
      </div>

      <Tabs defaultValue="active" className="space-y-6">
        <div className="flex items-center justify-between">
          <TabsList className="bg-muted/50 p-1 border">
            <TabsTrigger value="active" className="rounded-lg px-6">
              Active ({activeItems.length})
            </TabsTrigger>
            <TabsTrigger value="claimed" className="rounded-lg px-6">
              Claimed ({claimedItems.length})
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="active" className="space-y-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeItems.map((item) => (
              <ListingCard 
                key={item._id} 
                item={item} 
                requests={requests}
                onDelete={() => handleDeleteListing(item._id)} 
              />
            ))}
          </div>
          {activeItems.length === 0 && <EmptyListings />}
        </TabsContent>

        <TabsContent value="claimed" className="space-y-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {claimedItems.map((item) => (
              <ListingCard 
                key={item._id} 
                item={item} 
                requests={requests}
                onDelete={() => handleDeleteListing(item._id)} 
              />
            ))}
          </div>
          {claimedItems.length === 0 && <EmptyListings />}
        </TabsContent>
      </Tabs>
    </div>
  )
}

function ListingCard({ item, requests, onDelete }: { item: any; requests: any[]; onDelete: () => void }) {
  // Find associated requests for this item
  const itemRequests = requests.filter((r) => r.itemId && r.itemId._id === item._id)
  const pendingRequestsCount = itemRequests.filter((r) => r.status === "pending").length
  const approvedRequest = itemRequests.find((r) => r.status === "approved" || r.status === "completed")

  return (
    <Card className="overflow-hidden border-2 hover:shadow-lg transition-shadow">
      <div className="relative aspect-video bg-muted flex items-center justify-center">
        {item.images && item.images.length > 0 ? (
          <Image src={item.images[0]} alt={item.title} fill className="object-cover" />
        ) : (
          <Package className="h-12 w-12 text-muted-foreground/30" />
        )}
        <div className="absolute top-2 right-2">
          <Badge 
            className="capitalize"
            variant={item.availabilityStatus === "available" ? "default" : "secondary"}
          >
            {item.availabilityStatus}
          </Badge>
        </div>
      </div>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="space-y-1 min-w-0 flex-1">
            <CardTitle className="text-lg font-bold truncate">{item.title}</CardTitle>
            <CardDescription className="flex items-center gap-1 text-xs">
              <Clock className="h-3 w-3" />
              Posted {new Date(item.createdAt).toLocaleDateString()}
            </CardDescription>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem className="flex items-center gap-2">
                <Edit className="h-4 w-4" />
                Edit Listing
              </DropdownMenuItem>
              <DropdownMenuItem className="flex items-center gap-2 text-destructive" onClick={onDelete}>
                <Trash2 className="h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Badge variant="secondary" className="text-[10px] uppercase tracking-wider capitalize">
            {item.category.replace("_", " ")}
          </Badge>
          <Badge variant="outline" className="text-[10px] uppercase tracking-wider">
            {item.quantity} {item.unit}
          </Badge>
        </div>

        {item.availabilityStatus === "available" && pendingRequestsCount === 0 ? (
          <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/40 p-2 rounded-lg border">
            <AlertCircle className="h-3 w-3 text-muted-foreground" />
            <span>Awaiting claims from local receivers</span>
          </div>
        ) : item.availabilityStatus === "pending" || pendingRequestsCount > 0 ? (
          <div className="flex items-center gap-2 text-xs text-orange-600 bg-orange-50 p-2 rounded-lg border border-orange-100 font-medium">
            <AlertCircle className="h-3 w-3" />
            <span>{pendingRequestsCount} pending claim(s) to review</span>
          </div>
        ) : approvedRequest ? (
          <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 p-2 rounded-lg border border-emerald-100 font-medium">
            <CheckCircle2 className="h-3 w-3 text-emerald-600" />
            <span className="truncate">Claimed by {approvedRequest.receiverId?.fullName || "Verified Recipient"}</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs text-primary bg-primary/5 p-2 rounded-lg border border-primary/10">
            <CheckCircle2 className="h-3 w-3" />
            <span>Claim finalized successfully</span>
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <Link href="/contributor/messages" className="flex-1">
            <Button variant="outline" className="w-full rounded-lg h-9 text-xs bg-transparent">
              <MessageSquare className="mr-2 h-3 w-3" />
              Messages
            </Button>
          </Link>
          <Link href="/contributor/dashboard" className="flex-1">
            <Button className="w-full rounded-lg h-9 text-xs">Manage Claims</Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}

function EmptyListings() {
  return (
    <div className="text-center py-20 border-2 border-dashed rounded-[2rem] bg-muted/20">
      <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
      <h3 className="text-xl font-bold mb-2">No listings found</h3>
      <p className="text-muted-foreground mb-6">You haven't posted any items in this category yet.</p>
      <Link href="/contributor/post-item">
        <Button className="rounded-full">Post Your First Item</Button>
      </Link>
    </div>
  )
}

