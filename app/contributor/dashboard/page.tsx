"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Package, Heart, MessageSquare, Clock, ArrowUpRight, ListPlus, ShieldCheck, Zap, Loader2, Check, X } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/context/AuthContext"
import { apiClient } from "@/lib/api-client"
import { useToast } from "@/hooks/use-toast"
import { RatingModal } from "@/components/rating-modal"

export default function ContributorDashboard() {
  const { user } = useAuth()
  const { toast } = useToast()
  
  const [loading, setLoading] = useState(true)
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null)
  const [items, setItems] = useState<any[]>([])
  const [requests, setRequests] = useState<any[]>([])
  const [unreadNotifications, setUnreadNotifications] = useState<number>(0)

  // Rating Modal State
  const [ratingModalOpen, setRatingModalOpen] = useState(false)
  const [ratingParams, setRatingParams] = useState({
    requestId: "",
    targetUserId: "",
    targetUserName: "",
  })

  const fetchDashboardData = async () => {
    if (!user) return
    try {
      // 1. Fetch Listings
      const itemsRes = await apiClient.get(`/items?contributorId=${user.id || user._id}&status=all`)
      setItems(itemsRes.data.items || [])

      // 2. Fetch Requests
      const requestsRes = await apiClient.get("/requests")
      setRequests(requestsRes.data.requests || [])

      // 3. Fetch Notifications
      const notifsRes = await apiClient.get("/notifications")
      const notifs = notifsRes.data.notifications || []
      setUnreadNotifications(notifs.filter((n: any) => !n.isRead).length)
    } catch (error) {
      console.error("Failed to load contributor dashboard metrics:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
  }, [user])

  const handleApprove = async (requestId: string) => {
    setActionLoadingId(requestId)
    try {
      await apiClient.patch(`/requests/${requestId}/approve`, {})
      toast({
        title: "Request Approved!",
        description: "The claim is approved and a chat channel has been opened.",
      })
      await fetchDashboardData()
    } catch (error: any) {
      toast({
        title: "Approval Failed",
        description: error.response?.data?.message || "Could not approve this claim request.",
        variant: "destructive",
      })
    } finally {
      setActionLoadingId(null)
    }
  }

  const handleReject = async (requestId: string) => {
    setActionLoadingId(requestId)
    try {
      await apiClient.patch(`/requests/${requestId}/reject`, {
        rejectedReason: "Item no longer available or recipient requirements not met.",
      })
      toast({
        title: "Request Declined",
        description: "The claim request has been rejected and the item is available again.",
      })
      await fetchDashboardData()
    } catch (error: any) {
      toast({
        title: "Action Failed",
        description: error.response?.data?.message || "Could not decline this claim request.",
        variant: "destructive",
      })
    } finally {
      setActionLoadingId(null)
    }
  }

  const handleComplete = async (requestId: string, receiver: any) => {
    setActionLoadingId(requestId)
    try {
      await apiClient.patch(`/requests/${requestId}/complete`, {})
      toast({
        title: "Handover Completed!",
        description: "You have marked the handover as complete. Please rate the receiver!",
      })
      setRatingParams({
        requestId,
        targetUserId: receiver._id || receiver.id,
        targetUserName: receiver.fullName || "NGO Member",
      })
      setRatingModalOpen(true)
      await fetchDashboardData()
    } catch (error: any) {
      toast({
        title: "Action Failed",
        description: error.response?.data?.message || "Could not complete handover.",
        variant: "destructive",
      })
    } finally {
      setActionLoadingId(null)
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-muted-foreground animate-pulse text-sm">Synchronizing your dashboard status...</p>
      </div>
    )
  }

  const activeListings = items.filter((item) => item.availabilityStatus === "available").length
  const pendingRequests = requests.filter((req) => req.status === "pending").length
  const totalImpact = items.filter((item) => item.availabilityStatus === "claimed" || item.availabilityStatus === "pending").length

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {user?.fullName || "Contributor"}.</p>
        </div>
        <Link href="/contributor/post-item">
          <Button className="rounded-full shadow-lg shadow-primary/20">
            <ListPlus className="mr-2 h-4 w-4" />
            Post New Item
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-2 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Listings</CardTitle>
            <Package className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeListings}</div>
            <p className="text-xs text-muted-foreground">Currently available for claim</p>
          </CardContent>
        </Card>
        <Card className="border-2 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
            <Clock className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingRequests}</div>
            <p className="text-xs text-muted-foreground">Requires your attention</p>
          </CardContent>
        </Card>
        <Card className="border-2 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Impact</CardTitle>
            <Heart className="h-4 w-4 text-destructive" fill="currentColor" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalImpact}</div>
            <p className="text-xs text-muted-foreground">Items shared to date</p>
          </CardContent>
        </Card>
        <Card className="border-2 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">New Messages</CardTitle>
            <MessageSquare className="h-4 w-4 text-accent-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{unreadNotifications}</div>
            <p className="text-xs text-muted-foreground">Unread notifications</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-7 gap-8">
        {/* Recent Activity */}
        <Card className="lg:col-span-4 border-2 shadow-sm">
          <CardHeader className="flex flex-row items-center">
            <div className="grid gap-1">
              <CardTitle>Recent Claims Feed</CardTitle>
              <CardDescription>Items claimed by verified NGOs and local community members.</CardDescription>
            </div>
            <Button asChild size="sm" className="ml-auto gap-1">
              <Link href="/contributor/my-listings">
                View All
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {requests.slice(0, 5).map((request) => {
                const item = request.itemId || {}
                const receiver = request.receiverId || {}
                const isPending = request.status === "pending"
                const reqId = request._id || request.id
                const isActionLoading = actionLoadingId === reqId

                return (
                  <div
                    key={reqId}
                    className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl hover:bg-muted/30 transition-colors border"
                  >
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Heart className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium leading-tight">
                        <span className="font-semibold text-foreground">{receiver.fullName || "A local NGO"}</span> requested{" "}
                        <span className="text-primary font-medium">"{item.title || "Donation Listing"}"</span>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(request.createdAt).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                      {request.requestMessage && (
                        <p className="text-xs italic text-muted-foreground bg-muted/40 p-2 rounded-lg mt-1">
                          "{request.requestMessage}"
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 flex-wrap flex-shrink-0 self-end sm:self-center">
                      {isPending ? (
                        <>
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => handleApprove(reqId)}
                            disabled={isActionLoading}
                            className="h-8 rounded-full text-xs gap-1 px-3 bg-emerald-600 hover:bg-emerald-700 text-white"
                          >
                            {isActionLoading ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Check className="h-3 w-3" />
                            )}
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleReject(reqId)}
                            disabled={isActionLoading}
                            className="h-8 rounded-full text-xs gap-1 px-3 border-rose-200 text-rose-600 hover:bg-rose-50"
                          >
                            <X className="h-3 w-3" />
                            Decline
                          </Button>
                        </>
                      ) : request.status === "approved" ? (
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleComplete(reqId, receiver)}
                            disabled={isActionLoading}
                            className="h-8 rounded-full text-xs gap-1 px-3 bg-emerald-600 hover:bg-emerald-700 text-white"
                          >
                            {isActionLoading ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Check className="h-3 w-3" />
                            )}
                            Complete Handover
                          </Button>
                          <Badge
                            className="capitalize rounded-full font-medium"
                            variant="secondary"
                          >
                            Approved
                          </Badge>
                        </div>
                      ) : (
                        <Badge
                          className="capitalize rounded-full font-medium"
                          variant={request.status === "completed" ? "default" : "destructive"}
                        >
                          {request.status}
                        </Badge>
                      )}
                    </div>
                  </div>
                )
              })}

              {requests.length === 0 && (
                <div className="text-center py-8">
                  <Heart className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No claim requests received yet.</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Quick Tips */}
        <Card className="lg:col-span-3 border-2 shadow-sm">
          <CardHeader>
            <CardTitle>Impact Tips</CardTitle>
            <CardDescription>How to make your donations more effective.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 rounded-xl bg-primary/5 border border-primary/10 space-y-2">
              <h4 className="font-bold text-sm flex items-center gap-2 text-primary">
                <Zap className="h-4 w-4" />
                Fast Posting
              </h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Items posted before 10 AM have a 40% higher chance of being claimed on the same day.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-accent/5 border border-accent/10 space-y-2">
              <h4 className="font-bold text-sm flex items-center gap-2 text-accent-foreground">
                <ShieldCheck className="h-4 w-4" />
                Safety First
              </h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Always ensure food items have clear expiry dates and are stored in safe conditions until pickup.
              </p>
            </div>
            <Link href="/contributor/post-item" className="block">
              <Button variant="outline" className="w-full rounded-full border-2 bg-transparent">
                Post Another Item
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <RatingModal
        isOpen={ratingModalOpen}
        onClose={() => setRatingModalOpen(false)}
        requestId={ratingParams.requestId}
        targetUserId={ratingParams.targetUserId}
        targetUserName={ratingParams.targetUserName}
        targetRole="receiver"
        onSubmitSuccess={fetchDashboardData}
      />
    </div>
  )
}
