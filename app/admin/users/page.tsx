"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, MoreHorizontal, ShieldAlert, Download, Users, Loader2, Ban, ShieldCheck, Trash2, Unlock } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { apiClient } from "@/lib/api-client"
import { useToast } from "@/hooks/use-toast"

export default function ManageUsersPage() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [users, setUsers] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [roleFilter, setRoleFilter] = useState("all")
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null)

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const res = await apiClient.get("/users")
      setUsers(res.data.users || [])
    } catch (error) {
      console.error("Failed to load users roster:", error)
      toast({
        title: "Query Failed",
        description: "Could not fetch platform users list.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const handleVerify = async (userId: string) => {
    setActionLoadingId(userId)
    try {
      await apiClient.patch(`/users/verify/${userId}`, {})
      toast({
        title: "User Verified",
        description: "The user has been successfully verified as a trusted community member.",
      })
      await fetchUsers()
    } catch (error: any) {
      toast({
        title: "Action Failed",
        description: error.response?.data?.message || "Could not verify user status.",
        variant: "destructive",
      })
    } finally {
      setActionLoadingId(null)
    }
  }

  const handleBlock = async (userId: string) => {
    setActionLoadingId(userId)
    try {
      await apiClient.patch(`/users/block/${userId}`, {})
      toast({
        title: "User Blocked",
        description: "The user account status has been set to blocked.",
      })
      await fetchUsers()
    } catch (error: any) {
      toast({
        title: "Action Failed",
        description: error.response?.data?.message || "Could not block user account.",
        variant: "destructive",
      })
    } finally {
      setActionLoadingId(null)
    }
  }

  const handleUnblock = async (userId: string) => {
    setActionLoadingId(userId)
    try {
      await apiClient.patch(`/users/unblock/${userId}`, {})
      toast({
        title: "User Unblocked",
        description: "The user account status has been restored to active.",
      })
      await fetchUsers()
    } catch (error: any) {
      toast({
        title: "Action Failed",
        description: error.response?.data?.message || "Could not unblock user account.",
        variant: "destructive",
      })
    } finally {
      setActionLoadingId(null)
    }
  }

  const handleDelete = async (userId: string) => {
    if (!window.confirm("Are you sure you want to permanently delete this user account? This cannot be undone.")) {
      return
    }
    setActionLoadingId(userId)
    try {
      await apiClient.delete(`/users/${userId}`)
      toast({
        title: "User Deleted",
        description: "The user account has been permanently removed from the system.",
      })
      await fetchUsers()
    } catch (error: any) {
      toast({
        title: "Action Failed",
        description: error.response?.data?.message || "Could not delete user record.",
        variant: "destructive",
      })
    } finally {
      setActionLoadingId(null)
    }
  }

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.phone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.city?.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === "all" || user.status === statusFilter
    const matchesRole = roleFilter === "all" || user.role === roleFilter
    return matchesSearch && matchesStatus && matchesRole
  })

  if (loading && users.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-muted-foreground animate-pulse text-sm">Retrieving users roster list...</p>
      </div>
    )
  }

  const totalMembers = users.length
  const pendingVerifications = users.filter((u) => !u.isVerified).length
  const activeMembers = users.filter((u) => u.status === "active").length

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-2 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">Total Members</p>
              <Users className="h-4 w-4 text-primary" />
            </div>
            <div className="mt-2">
              <div className="text-3xl font-bold">{totalMembers}</div>
              <p className="text-xs text-muted-foreground">Registered users in database</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-2 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">Unverified Accounts</p>
              <ShieldAlert className="h-4 w-4 text-orange-500" />
            </div>
            <div className="mt-2">
              <div className="text-3xl font-bold">{pendingVerifications}</div>
              <p className="text-xs text-muted-foreground">Accounts awaiting review</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-2 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">Active Status</p>
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            </div>
            <div className="mt-2">
              <div className="text-3xl font-bold">{activeMembers}</div>
              <p className="text-xs text-muted-foreground">Accounts currently in good standing</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading">Manage Users</h1>
          <p className="text-muted-foreground">Monitor and moderate SpareShare community members.</p>
        </div>
      </div>

      <Card className="border-2 shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row gap-4 justify-between md:items-center">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, email, city or phone..."
                className="pl-10 h-10 rounded-xl border-2"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="w-[140px] h-10 rounded-xl border-2 bg-transparent">
                  <SelectValue placeholder="Role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="contributor">Contributor</SelectItem>
                  <SelectItem value="receiver">Receiver</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px] h-10 rounded-xl border-2 bg-transparent">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                  <SelectItem value="blocked">Blocked</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={fetchUsers} variant="outline" size="sm" className="rounded-lg h-10 bg-transparent border-2">
                Refresh
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl border-2 overflow-hidden">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="font-bold">Name & Contact</TableHead>
                  <TableHead className="font-bold">Location</TableHead>
                  <TableHead className="font-bold">Role</TableHead>
                  <TableHead className="font-bold">NGO Verification</TableHead>
                  <TableHead className="font-bold">Trust Rating</TableHead>
                  <TableHead className="font-bold">Status</TableHead>
                  <TableHead className="text-right font-bold">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((userItem) => {
                  const userId = userItem._id || userItem.id
                  const isActionLoading = actionLoadingId === userId
                  
                  return (
                    <TableRow key={userId} className="hover:bg-muted/30">
                      <TableCell>
                        <div>
                          <div className="font-bold">{userItem.fullName}</div>
                          <div className="text-xs text-muted-foreground">{userItem.email}</div>
                          <div className="text-[10px] text-muted-foreground">{userItem.phone}</div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">
                        {userItem.city || userItem.address || "Not Specified"}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="capitalize text-[10px] tracking-wider px-2">
                          {userItem.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={userItem.isVerified ? "default" : "outline"}
                          className={`text-[10px] ${
                            userItem.isVerified
                              ? "bg-green-100 text-green-700 hover:bg-green-100 border-none"
                              : "text-amber-600 border-amber-300"
                          }`}
                        >
                          {userItem.isVerified ? "Verified Member" : "Unverified"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">
                        {userItem.rating > 0 ? (
                          <span className="flex items-center gap-1 font-bold text-amber-500">
                            ★ {userItem.rating}
                            <span className="text-xs font-normal text-muted-foreground">({userItem.totalRatingsCount})</span>
                          </span>
                        ) : (
                          <span className="text-muted-foreground text-xs italic">No ratings</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={
                            userItem.status === "active"
                              ? "bg-green-100 text-green-700 hover:bg-green-100 border-none"
                              : userItem.status === "blocked"
                                ? "bg-red-100 text-red-700 hover:bg-red-100 border-none"
                                : "bg-yellow-100 text-yellow-700 hover:bg-yellow-100 border-none"
                          }
                        >
                          {userItem.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {isActionLoading ? (
                          <Loader2 className="h-4 w-4 animate-spin inline-block mr-2" />
                        ) : (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="rounded-xl border-2 min-w-[160px]">
                              <DropdownMenuLabel>Moderation Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              
                              {!userItem.isVerified && (
                                <DropdownMenuItem onClick={() => handleVerify(userId)} className="cursor-pointer">
                                  <ShieldCheck className="h-4 w-4 mr-2 text-emerald-600" />
                                  Verify User
                                </DropdownMenuItem>
                              )}

                              {userItem.status !== "blocked" ? (
                                <DropdownMenuItem onClick={() => handleBlock(userId)} className="cursor-pointer text-red-600 hover:text-red-700 hover:bg-red-50">
                                  <Ban className="h-4 w-4 mr-2" />
                                  Block User
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem onClick={() => handleUnblock(userId)} className="cursor-pointer text-green-600 hover:text-green-700 hover:bg-green-50">
                                  <Unlock className="h-4 w-4 mr-2" />
                                  Unblock User
                                </DropdownMenuItem>
                              )}

                              {userItem.role !== "admin" && (
                                <>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={() => handleDelete(userId)} className="cursor-pointer text-destructive hover:bg-destructive/10">
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    Delete Account
                                  </DropdownMenuItem>
                                </>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}

                {filteredUsers.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground text-sm">
                      No members match your search criteria.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
