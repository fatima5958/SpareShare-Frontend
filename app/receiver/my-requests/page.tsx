"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MessageSquare, Clock, ChevronRight, Package, MapPin, ClipboardList, Loader2 } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/context/AuthContext"
import { apiClient } from "@/lib/api-client"
import { useToast } from "@/hooks/use-toast"
import { RatingModal } from "@/components/rating-modal"

export default function MyRequestsPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState("all")
  const [loading, setLoading] = useState(true)
  const [requests, setRequests] = useState<any[]>([])
  const [completingId, setCompletingId] = useState<string | null>(null)
  
  // Rating Modal State
  const [ratingModalOpen, setRatingModalOpen] = useState(false)
  const [ratingParams, setRatingParams] = useState({
    requestId: "",
    targetUserId: "",
    targetUserName: "",
  })

  const fetchRequests = async () => {
    if (!user) return
    try {
      setLoading(true)
      const res = await apiClient.get("/requests")
      setRequests(res.data.requests || [])
    } catch (error) {
      console.error("Failed to load requests list:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRequests()
  }, [user])

  const handleComplete = async (requestId: string, contributor: any) => {
    setCompletingId(requestId)
    try {
      await apiClient.patch(`/requests/${requestId}/complete`, {})
      
      toast({
        title: "Pickup Completed!",
        description: "Listing marked completed. Please share your feedback for the donor!",
      })

      // Set rating params and open the modal
      setRatingParams({
        requestId,
        targetUserId: contributor._id || contributor.id,
        targetUserName: contributor.fullName || "Verified Donor",
      })
      setRatingModalOpen(true)
      
      await fetchRequests()
    } catch (error: any) {
      console.error("Failed to complete request:", error)
      toast({
        title: "Action Failed",
        description: error.response?.data?.message || "Could not complete pickup request.",
        variant: "destructive",
      })
    } finally {
      setCompletingId(null)
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-muted-foreground animate-pulse text-sm">Retrieving your requests history...</p>
      </div>
    )
  }

  const pendingRequests = requests.filter((req) => req.status === "pending")
  const completedRequests = requests.filter((req) => req.status === "approved" || req.status === "completed")

  const displayedRequests = 
    activeTab === "all" 
      ? requests 
      : activeTab === "pending" 
        ? pendingRequests 
        : completedRequests

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading">My Requests</h1>
          <p className="text-muted-foreground">Track and manage the items you've requested.</p>
        </div>
        <Link href="/receiver/browse">
          <Button className="rounded-full">Browse More Items</Button>
        </Link>
      </div>

      <Tabs defaultValue="all" className="space-y-6" onValueChange={setActiveTab}>
        <TabsList className="bg-muted/50 p-1 border">
          <TabsTrigger value="all" className="rounded-lg px-6">
            All ({requests.length})
          </TabsTrigger>
          <TabsTrigger value="pending" className="rounded-lg px-6">
            Pending ({pendingRequests.length})
          </TabsTrigger>
          <TabsTrigger value="completed" className="rounded-lg px-6">
            Completed ({completedRequests.length})
          </TabsTrigger>
        </TabsList>

        <div className="grid gap-4">
          {displayedRequests.map((req) => (
            <RequestListItem 
              key={req._id || req.id} 
              request={req} 
              onComplete={handleComplete}
              completingId={completingId}
            />
          ))}

          {displayedRequests.length === 0 && (
            <div className="text-center py-20 border-2 border-dashed rounded-[2rem] bg-muted/20">
              <ClipboardList className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">No requests found</h3>
              <p className="text-muted-foreground mb-6">You haven't made any requests in this category yet.</p>
              <Link href="/receiver/browse">
                <Button className="rounded-full">Browse Items</Button>
              </Link>
            </div>
          )}
        </div>
      </Tabs>

      <RatingModal
        isOpen={ratingModalOpen}
        onClose={() => setRatingModalOpen(false)}
        requestId={ratingParams.requestId}
        targetUserId={ratingParams.targetUserId}
        targetUserName={ratingParams.targetUserName}
        targetRole="contributor"
        onSubmitSuccess={fetchRequests}
      />
    </div>
  )
}

interface RequestListItemProps {
  request: any
  onComplete: (requestId: string, contributor: any) => void
  completingId: string | null
}

function RequestListItem({ request, onComplete, completingId }: RequestListItemProps) {
  const item = request.itemId || {}
  const contributor = request.contributorId || {}

  return (
    <Card className="overflow-hidden border-2 hover:border-primary/30 transition-all group">
      <CardContent className="p-0">
        <div className="flex flex-col md:flex-row md:items-center p-6 gap-6">
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center flex-shrink-0">
            <Package className="h-8 w-8 text-primary" />
          </div>

          <div className="flex-1 space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-xl font-bold group-hover:text-primary transition-colors truncate">{item.title || "Donation Listing"}</h3>
              <Badge
                variant={
                  request.status === "approved" || request.status === "completed"
                    ? "default"
                    : request.status === "pending"
                      ? "secondary"
                      : "destructive"
                }
                className="capitalize text-[10px] tracking-wider px-2"
              >
                {request.status}
              </Badge>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span className="flex items-center">
                <Clock className="h-3 w-3 mr-1.5" />
                Requested {new Date(request.createdAt).toLocaleDateString()}
              </span>
              <span className="flex items-center truncate">
                <MapPin className="h-3 w-3 mr-1.5 text-primary/70" />
                Contributor: {contributor.fullName || "Verified Donor"}
              </span>
            </div>
            {request.requestMessage && (
              <p className="text-xs text-muted-foreground bg-muted/50 p-2 rounded-lg mt-2 italic border">
                "{request.requestMessage}"
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap flex-shrink-0 self-end md:self-center">
            {request.status === "approved" && (
              <Button
                onClick={() => onComplete(request._id || request.id, contributor)}
                disabled={completingId === (request._id || request.id)}
                size="sm"
                className="rounded-lg h-9 bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                {completingId === (request._id || request.id) ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : null}
                Complete Pickup
              </Button>
            )}
            
            <Link href={`/receiver/messages?recipientId=${contributor._id || contributor.id}`}>
              <Button variant="outline" size="sm" className="rounded-lg h-9 bg-transparent">
                <MessageSquare className="h-4 w-4 mr-2" />
                Chat
              </Button>
            </Link>
            <Link href={`/receiver/item/${item._id}`}>
              <Button size="sm" className="rounded-lg h-9">
                Details
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
