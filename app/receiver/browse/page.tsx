"use client"

import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, MapPin, Clock, Heart, SlidersHorizontal, MapIcon, LayoutGrid, Loader2 } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { apiClient } from "@/lib/api-client"
import { GoogleMapUI } from "@/components/google-map-ui"

export default function BrowseItemsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [category, setCategory] = useState("all")
  const [viewMode, setViewMode] = useState<"grid" | "map">("grid")
  
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const fetchItems = async () => {
    setLoading(true)
    try {
      let queryPath = `/items?status=available`
      if (category && category !== "all") {
        queryPath += `&category=${category}`
      }
      if (searchTerm) {
        queryPath += `&search=${encodeURIComponent(searchTerm)}`
      }
      const response = await apiClient.get(queryPath)
      if (response.success && response.data.items) {
        setItems(response.data.items)
      }
    } catch (error) {
      console.error("Failed to load listings:", error)
    } finally {
      setLoading(false)
    }
  }

  // Trigger query reloads
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchItems()
    }, 300)

    return () => clearTimeout(delayDebounceFn)
  }, [category, searchTerm])

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold font-heading">Browse Items</h1>
          <p className="text-muted-foreground text-sm">Find surplus food and items available for donation near you.</p>
        </div>
        <div className="bg-muted/50 p-1 rounded-xl border flex gap-1">
          <Button
            variant={viewMode === "grid" ? "secondary" : "ghost"}
            size="sm"
            className="rounded-lg h-9 px-4"
            onClick={() => setViewMode("grid")}
          >
            <LayoutGrid className="h-4 w-4 mr-2" />
            Grid
          </Button>
          <Button
            variant={viewMode === "map" ? "secondary" : "ghost"}
            size="sm"
            className="rounded-lg h-9 px-4"
            onClick={() => setViewMode("map")}
          >
            <MapIcon className="h-4 w-4 mr-2" />
            Map View
          </Button>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search for items, contributors, or locations..."
            className="pl-10 h-11 rounded-xl"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-[180px] h-11 rounded-xl">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="food">Fresh Food</SelectItem>
              <SelectItem value="grocery">Groceries</SelectItem>
              <SelectItem value="clothes">Clothing</SelectItem>
              <SelectItem value="appliance">Appliances</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" className="h-11 rounded-xl px-4 bg-background" onClick={fetchItems}>
            <SlidersHorizontal className="h-4 w-4 mr-2" />
            Refreshes
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col justify-center items-center py-24 space-y-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-muted-foreground text-sm font-medium">Fetching active cloud listings...</p>
        </div>
      ) : viewMode === "map" ? (
        <div className="h-[600px] w-full rounded-[2.5rem] overflow-hidden border-2 shadow-xl bg-muted/20 p-2">
          <GoogleMapUI
            markers={items.map((i) => ({
              id: i._id,
              lat: i.location?.coordinates?.[1] || 0,
              lng: i.location?.coordinates?.[0] || 0,
              label: i.title,
            }))}
          />
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {items.map((item) => (
            <Card key={item._id} className="overflow-hidden border-2 hover:shadow-lg transition-all group rounded-2xl">
              <div className="relative aspect-[4/3]">
                <Image
                  src={item.images?.[0] || "/placeholder.svg"}
                  alt={item.title}
                  fill
                  className="object-cover transition-transform group-hover:scale-105"
                />
                <div className="absolute top-3 left-3 flex flex-col gap-2">
                  <Badge className="bg-white/90 text-primary hover:bg-white backdrop-blur-sm border-none shadow-sm uppercase text-[10px] tracking-wider px-2 py-0.5">
                    {item.category}
                  </Badge>
                  {item.expiryDate && (
                    <Badge
                      variant="destructive"
                      className="bg-red-500/90 text-white border-none text-[10px] px-2 py-0.5"
                    >
                      Exp. {new Date(item.expiryDate).toLocaleDateString()}
                    </Badge>
                  )}
                </div>
                <button className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-muted-foreground hover:text-red-500 transition-colors shadow-sm">
                  <Heart className="h-4 w-4" />
                </button>
              </div>
              <CardContent className="p-4 space-y-4">
                <div className="space-y-1">
                  <h3 className="font-bold text-lg leading-tight group-hover:text-primary transition-colors truncate">
                    {item.title}
                  </h3>
                  <p className="text-xs text-muted-foreground font-medium">
                    {item.contributorId?.fullName || "Contributor"}
                  </p>
                </div>

                <div className="space-y-2 text-[11px] text-muted-foreground">
                  <div className="flex items-center">
                    <MapPin className="h-3 w-3 mr-2 text-primary/70" />
                    {item.locationName}
                  </div>
                  <div className="flex items-center">
                    <Clock className="h-3 w-3 mr-2 text-primary/70" />
                    Quantity: {item.quantity} {item.unit}
                  </div>
                </div>

                <div className="pt-2">
                  <Link href={`/receiver/item/${item._id}`}>
                    <Button className="w-full rounded-lg font-bold group-hover:shadow-md transition-shadow">
                      View Details
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!loading && items.length === 0 && (
        <div className="text-center py-24 bg-muted/20 border-2 border-dashed rounded-[2rem]">
          <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-bold mb-2">No items found</h3>
          <p className="text-muted-foreground">Try adjusting your search terms or filters to see more results.</p>
        </div>
      )}
    </div>
  )
}
