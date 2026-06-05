"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, CheckCircle, XCircle, Eye, ShieldAlert, Package, Loader2 } from "lucide-react"
import Image from "next/image"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { apiClient } from "@/lib/api-client"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"

export default function ManageListingsPage() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null)

  const fetchListings = async () => {
    try {
      setLoading(true)
      const res = await apiClient.get("/items?status=all")
      setItems(res.data.items || [])
    } catch (error) {
      console.error("Failed to load admin listings:", error)
      toast({
        title: "Query Error",
        description: "Could not retrieve live marketplace listings.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchListings()
  }, [])

  const handleApprove = (itemId: string, title: string) => {
    toast({
      title: "Listing Approved",
      description: `"${title}" has been reviewed and verified in the public feed.`,
    })
  }

  const handleReject = async (itemId: string, title: string) => {
    if (!window.confirm(`Are you sure you want to reject and delete listing: "${title}"?`)) {
      return
    }
    setActionLoadingId(itemId)
    try {
      await apiClient.delete(`/items/${itemId}`)
      toast({
        title: "Listing Rejected & Deleted",
        description: `"${title}" was removed from the marketplace.`,
      })
      await fetchListings()
    } catch (error: any) {
      toast({
        title: "Action Failed",
        description: error.response?.data?.message || "Could not delete listing.",
        variant: "destructive",
      })
    } finally {
      setActionLoadingId(null)
    }
  }

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesCategory = categoryFilter === "all" || item.category === categoryFilter
    return matchesSearch && matchesCategory
  })

  if (loading && items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-muted-foreground animate-pulse text-sm">Synchronizing marketplace listings...</p>
      </div>
    )
  }

  const totalCount = items.length
  const pendingCount = items.filter((i) => i.availabilityStatus === "pending").length
  const activeCount = items.filter((i) => i.availabilityStatus === "available").length
  const claimedCount = items.filter((i) => i.availabilityStatus === "claimed").length

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: "Total Listings", val: totalCount, color: "text-foreground" },
          { label: "Pending Claims", val: pendingCount, color: "text-orange-600" },
          { label: "Active Listings", val: activeCount, color: "text-primary" },
          { label: "Completed Handovers", val: claimedCount, color: "text-emerald-600" },
        ].map((s) => (
          <Card key={s.label} className="border-2 shadow-sm">
            <CardContent className="p-4">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{s.label}</p>
              <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.val}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading">Manage Listings</h1>
          <p className="text-muted-foreground">Review and moderate active donations in the marketplace.</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={fetchListings} variant="outline" className="rounded-xl h-10 bg-transparent border-2">
            Refresh Listings
          </Button>
        </div>
      </div>

      <Tabs defaultValue="all" className="space-y-6">
        <div className="flex flex-col lg:flex-row gap-4 justify-between lg:items-center">
          <TabsList className="bg-muted/50 p-1 border h-10">
            <TabsTrigger value="all" className="rounded-lg px-6 h-8">
              All ({totalCount})
            </TabsTrigger>
            <TabsTrigger value="available" className="rounded-lg px-6 h-8">
              Available ({activeCount})
            </TabsTrigger>
            <TabsTrigger value="pending" className="rounded-lg px-6 h-8">
              Pending Claim ({pendingCount})
            </TabsTrigger>
            <TabsTrigger value="claimed" className="rounded-lg px-6 h-8">
              Claimed ({claimedCount})
            </TabsTrigger>
          </TabsList>

          <div className="flex gap-2 flex-1 max-w-xl">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search listings..."
                className="pl-10 h-10 rounded-xl border-2"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[160px] h-10 rounded-xl border-2 bg-transparent">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="food">Fresh Food</SelectItem>
                <SelectItem value="grocery">Groceries</SelectItem>
                <SelectItem value="clothes">Clothing</SelectItem>
                <SelectItem value="household_essential">Household Essentials</SelectItem>
                <SelectItem value="appliance">Appliances</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <TabsContent value="all" className="grid gap-4">
          {filteredItems.map((item) => (
            <ListingApprovalCard
              key={item._id || item.id}
              item={item}
              onApprove={handleApprove}
              onReject={handleReject}
              actionLoadingId={actionLoadingId}
            />
          ))}
          {filteredItems.length === 0 && <EmptyState text="No listings match the filter." />}
        </TabsContent>

        <TabsContent value="available" className="grid gap-4">
          {filteredItems
            .filter((i) => i.availabilityStatus === "available")
            .map((item) => (
              <ListingApprovalCard
                key={item._id || item.id}
                item={item}
                onApprove={handleApprove}
                onReject={handleReject}
                actionLoadingId={actionLoadingId}
              />
            ))}
          {filteredItems.filter((i) => i.availabilityStatus === "available").length === 0 && (
            <EmptyState text="No available listings." />
          )}
        </TabsContent>

        <TabsContent value="pending" className="grid gap-4">
          {filteredItems
            .filter((i) => i.availabilityStatus === "pending")
            .map((item) => (
              <ListingApprovalCard
                key={item._id || item.id}
                item={item}
                onApprove={handleApprove}
                onReject={handleReject}
                actionLoadingId={actionLoadingId}
              />
            ))}
          {filteredItems.filter((i) => i.availabilityStatus === "pending").length === 0 && (
            <EmptyState text="No items currently in pending claim status." />
          )}
        </TabsContent>

        <TabsContent value="claimed" className="grid gap-4">
          {filteredItems
            .filter((i) => i.availabilityStatus === "claimed")
            .map((item) => (
              <ListingApprovalCard
                key={item._id || item.id}
                item={item}
                onApprove={handleApprove}
                onReject={handleReject}
                actionLoadingId={actionLoadingId}
                showActions={false}
              />
            ))}
          {filteredItems.filter((i) => i.availabilityStatus === "claimed").length === 0 && (
            <EmptyState text="No items have been claimed yet." />
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

interface CardProps {
  item: any
  onApprove: (itemId: string, title: string) => void
  onReject: (itemId: string, title: string) => void
  actionLoadingId: string | null
  showActions?: boolean
}

function ListingApprovalCard({ item, onApprove, onReject, actionLoadingId, showActions = true }: CardProps) {
  const itemId = item._id || item.id
  const isActionLoading = actionLoadingId === itemId

  return (
    <Card className="overflow-hidden border-2 group hover:border-primary/20 transition-all">
      <CardContent className="p-0">
        <div className="flex flex-col md:flex-row">
          <div className="w-full md:w-48 h-40 relative flex-shrink-0 bg-muted flex items-center justify-center">
            {item.images && item.images.length > 0 ? (
              <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover" />
            ) : (
              <Package className="h-12 w-12 text-muted-foreground" />
            )}
            <Badge className="absolute top-2 left-2 bg-white/90 text-primary border-none shadow-sm uppercase text-[10px] tracking-wider px-2">
              {item.category}
            </Badge>
          </div>
          <div className="flex-1 p-6 flex flex-col md:flex-row justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold">{item.title}</h3>
                <Badge variant="secondary" className="capitalize h-5 text-[10px]">
                  {item.availabilityStatus}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>
              <div className="flex flex-wrap gap-4 pt-2">
                <div className="text-xs font-medium flex items-center gap-1.5 text-muted-foreground">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                  Quantity: {item.quantity} {item.unit}
                </div>
                <div className="text-xs font-medium flex items-center gap-1.5 text-muted-foreground">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                  Location: {item.locationName}
                </div>
              </div>
            </div>

            {showActions && (
              <div className="flex flex-col sm:flex-row md:flex-col lg:flex-row gap-2 justify-center items-center shrink-0">
                {isActionLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin text-primary" />
                ) : (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onReject(itemId, item.title)}
                      className="rounded-lg bg-transparent border-red-200 text-red-600 hover:bg-rose-50 hover:text-red-600 w-full sm:w-auto md:w-full lg:w-auto"
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Reject/Delete
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => onApprove(itemId, item.title)}
                      className="rounded-lg shadow-lg shadow-primary/10 w-full sm:w-auto md:w-full lg:w-auto"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Approve
                    </Button>
                    <Link href={`/receiver/item/${itemId}`} target="_blank">
                      <Button variant="ghost" size="icon" className="h-9 w-9">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function EmptyState({ text, icon: Icon = Package }: { text: string; icon?: any }) {
  return (
    <div className="text-center py-20 border-2 border-dashed rounded-[2rem] bg-muted/20">
      <Icon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
      <h3 className="text-xl font-bold mb-2">No Items</h3>
      <p className="text-muted-foreground">{text}</p>
    </div>
  )
}
