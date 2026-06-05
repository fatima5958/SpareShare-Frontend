"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Users, Package, Flag, TrendingUp, ShieldCheck, AlertTriangle, ArrowUpRight, Loader2 } from "lucide-react"
import Link from "next/link"
import { AdminAnalyticsUI } from "@/components/admin-analytics-ui"
import { apiClient } from "@/lib/api-client"

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<any>(null)
  const [recentUsers, setRecentUsers] = useState<any[]>([])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      // 1. Fetch Admin Dashboard stats
      const statsRes = await apiClient.get("/admin/dashboard")
      setStats(statsRes.data.data || null)

      // 2. Fetch Users to display the most recent
      const usersRes = await apiClient.get("/users")
      const allUsers = usersRes.data.users || []
      // Sort by creation date descending and take top 5
      const sortedUsers = [...allUsers]
        .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5)
      setRecentUsers(sortedUsers)
    } catch (error) {
      console.error("Failed to load admin overview metrics:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-muted-foreground animate-pulse text-sm">Aggregating platform diagnostics...</p>
      </div>
    )
  }

  const totalUsers = stats?.totalUsers || 0
  const pendingApprovals = stats?.pendingRequests || 0
  const activeListings = stats?.activeListings || 0
  const reportedItems = stats?.reports || 0

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-bold font-heading">Admin Overview</h1>
        <p className="text-muted-foreground">Monitor platform activity and manage system approvals.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-2 border-primary/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Users</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUsers}</div>
            <p className="text-xs text-green-600 flex items-center mt-1">
              <TrendingUp className="h-3 w-3 mr-1" />
              +12% this month
            </p>
          </CardContent>
        </Card>
        <Card className="border-2 border-orange-200 bg-orange-50/30">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending Claims</CardTitle>
            <ShieldCheck className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingApprovals}</div>
            <p className="text-xs text-muted-foreground mt-1">In progress requests</p>
          </CardContent>
        </Card>
        <Card className="border-2 border-primary/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Listings</CardTitle>
            <Package className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeListings}</div>
            <p className="text-xs text-muted-foreground mt-1">Live in marketplace</p>
          </CardContent>
        </Card>
        <Card className="border-2 border-red-200 bg-red-50/30">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">New Reports</CardTitle>
            <Flag className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{reportedItems}</div>
            <p className="text-xs text-red-600 flex items-center mt-1">
              <AlertTriangle className="h-3 w-3 mr-1" />
              High priority
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Advanced Analytics UI Section */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold font-heading">Advanced Platform Analytics</h2>
        <AdminAnalyticsUI />
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* User Activity */}
        <Card className="lg:col-span-2 border-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Users</CardTitle>
              <CardDescription>New contributors and receivers joining SpareShare.</CardDescription>
            </div>
            <Link href="/admin/users" className="text-sm text-primary font-bold flex items-center hover:underline">
              View All <ArrowUpRight className="h-4 w-4 ml-1" />
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {recentUsers.map((u) => (
                <div
                  key={u._id || u.id}
                  className="flex items-center justify-between p-3 rounded-xl border border-muted-foreground/10"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-bold text-muted-foreground">
                      {u.fullName.charAt(0)}
                    </div>
                    <div>
                      <div className="font-bold text-sm">{u.fullName}</div>
                      <div className="text-xs text-muted-foreground">{u.email}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className="capitalize text-[10px]">
                      {u.role}
                    </Badge>
                    <Badge
                      className={
                        u.status === "active" 
                          ? "bg-green-100 text-green-700" 
                          : u.status === "blocked" 
                            ? "bg-red-100 text-red-700" 
                            : "bg-yellow-100 text-yellow-700"
                      }
                    >
                      {u.status}
                    </Badge>
                  </div>
                </div>
              ))}

              {recentUsers.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">No users found.</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Platform Health */}
        <Card className="border-2">
          <CardHeader>
            <CardTitle>Platform Health</CardTitle>
            <CardDescription>System status and moderation.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm mb-1">
                <span className="font-medium text-muted-foreground">NGO Verification Rate</span>
                <span className="font-bold">100%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div className="bg-primary h-2 rounded-full" style={{ width: "100%" }} />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm mb-1">
                <span className="font-medium text-muted-foreground">Moderation Queue</span>
                <span className="font-bold text-orange-600">{reportedItems} Items</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div className="bg-orange-500 h-2 rounded-full" style={{ width: `${Math.min(100, reportedItems * 20)}%` }} />
              </div>
            </div>
            <div className="pt-4 border-t space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center">
                  <ShieldCheck className="h-4 w-4 text-green-600" />
                </div>
                <div className="text-xs">
                  <p className="font-bold">Verification System Live</p>
                  <p className="text-muted-foreground">All systems operational</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                  <Users className="h-4 w-4 text-blue-600" />
                </div>
                <div className="text-xs">
                  <p className="font-bold">Auto-moderation Active</p>
                  <p className="text-muted-foreground">AI scans running on listings</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
