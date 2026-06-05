"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Search, Heart, MessageSquare, ClipboardList, MapPin, Clock, Loader2 } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/context/AuthContext"
import { apiClient } from "@/lib/api-client"
import { AIRecommendations } from "@/components/ai-recommendations"

export default function ReceiverDashboard() {
  const { user } = useAuth()
  
  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState<any[]>([])
  const [requests, setRequests] = useState<any[]>([])
  const [unreadNotifications, setUnreadNotifications] = useState<number>(0)
  const [coords, setCoords] = useState<{ latitude: number; longitude: number }>({
    latitude: -26.107567, // Sandton default
    longitude: 28.056702,
  })

  // Fetch coordinates on mount for dynamic proximity matching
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

  const fetchDashboardData = async () => {
    if (!user) return
    try {
      // 1. Fetch items (pass coords for local radius filtering)
      const itemsRes = await apiClient.get(
        `/items?status=available&latitude=${coords.latitude}&longitude=${coords.longitude}&radius=15`
      )
      setItems(itemsRes.data.items || [])

      // 2. Fetch requests (automatically filtered by backend based on user's role)
      const requestsRes = await apiClient.get("/requests")
      setRequests(requestsRes.data.requests || [])

      // 3. Fetch notifications
      const notifsRes = await apiClient.get("/notifications")
      const notifs = notifsRes.data.notifications || []
      setUnreadNotifications(notifs.filter((n: any) => !n.isRead).length)
    } catch (error) {
      console.error("Failed to fetch receiver dashboard statistics:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
  }, [user, coords])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-muted-foreground animate-pulse text-sm">Aligning your claims tracker feed...</p>
      </div>
    )
  }

  const availableNearby = items.length
  const activeRequests = requests.filter((req) => req.status === "pending").length
  const completedDonations = requests.filter((req) => req.status === "completed").length

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading">Receiver Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {user?.fullName || "Sarah"}. Here's what's available nearby.</p>
        </div>
        <Link href="/receiver/browse">
          <Button className="rounded-full shadow-lg shadow-primary/20">
            <Search className="mr-2 h-4 w-4" />
            Browse New Items
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-2 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available Nearby</CardTitle>
            <MapPin className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{availableNearby}</div>
            <p className="text-xs text-muted-foreground">Within 15km of your location</p>
          </CardContent>
        </Card>
        <Card className="border-2 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Claims</CardTitle>
            <ClipboardList className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeRequests}</div>
            <p className="text-xs text-muted-foreground">Pending contributor approval</p>
          </CardContent>
        </Card>
        <Card className="border-2 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Impact Made</CardTitle>
            <Heart className="h-4 w-4 text-destructive" fill="currentColor" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedDonations}</div>
            <p className="text-xs text-muted-foreground">Items successfully received</p>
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

      <div className="space-y-6">
        <AIRecommendations items={items} />
      </div>

      <div className="grid lg:grid-cols-7 gap-8 pt-4">
        {/* Recent Requests Status */}
        <Card className="lg:col-span-4 border-2 shadow-sm h-fit">
          <CardHeader>
            <CardTitle>My Claims Tracker</CardTitle>
            <CardDescription>Track the live status of donation items you have claimed.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {requests.slice(0, 5).map((request) => {
                const item = request.itemId || {}
                const status = request.status

                return (
                  <div key={request._id || request.id} className="flex items-center justify-between gap-3 p-3 rounded-xl border bg-muted/20">
                    <div className="flex-1 space-y-1 min-w-0">
                      <p className="text-sm font-bold truncate">{item.title || "Donation Listing"}</p>
                      <div className="flex items-center text-[10px] text-muted-foreground">
                        <Clock className="h-3 w-3 mr-1" />
                        Requested {new Date(request.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Badge
                        variant={
                          status === "approved" || status === "completed"
                            ? "default"
                            : status === "pending"
                              ? "secondary"
                              : "destructive"
                        }
                        className="text-[10px] h-5 capitalize rounded-full px-2"
                      >
                        {status}
                      </Badge>
                      {(status === "approved" || status === "completed") && (
                        <Link href="/receiver/messages">
                          <Button size="icon" variant="ghost" className="h-8 w-8 hover:bg-primary/10">
                            <MessageSquare className="h-4 w-4 text-primary" />
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                )
              })}

              {requests.length === 0 && (
                <div className="text-center py-6">
                  <ClipboardList className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground">You haven't claimed any listings yet.</p>
                </div>
              )}
            </div>
            {requests.length > 0 && (
              <Button variant="ghost" className="w-full mt-4 text-xs" asChild>
                <Link href="/receiver/my-requests">View All Requests</Link>
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

