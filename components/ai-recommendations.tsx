"use client"

import { Sparkles, Info, ArrowRight, Package } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import Image from "next/image"
import Link from "next/link"

interface AIRecommendationsProps {
  items: any[]
}

export function AIRecommendations({ items }: AIRecommendationsProps) {
  const recommendedItems = items.slice(0, 3)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
            <Sparkles className="h-5 w-5" />
          </div>
          <h2 className="text-xl font-bold font-heading">Recommended for You</h2>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Info className="h-4 w-4 text-muted-foreground cursor-help" />
              </TooltipTrigger>
              <TooltipContent className="max-w-xs p-3">
                <p className="text-xs">
                  Our AI analyzes your location, past requests, and organization type to suggest the most relevant
                  items.
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <Link href="/receiver/browse" className="text-sm font-bold text-primary flex items-center hover:underline">
          Browse All <ArrowRight className="h-4 w-4 ml-1" />
        </Link>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {recommendedItems.map((item) => (
          <Card
            key={item._id}
            className="overflow-hidden border-2 group hover:border-primary/30 transition-all rounded-2xl relative"
          >
            <div className="absolute top-3 left-3 z-10">
              <Badge className="bg-primary/90 text-white border-none shadow-lg text-[10px] uppercase tracking-widest px-2 py-1 flex items-center gap-1">
                <Sparkles className="h-3 w-3" />
                AI Suggested
              </Badge>
            </div>
            <div className="relative aspect-[16/10] bg-muted flex items-center justify-center">
              {item.images && item.images.length > 0 ? (
                <Image src={item.images[0]} alt={item.title} fill className="object-cover" />
              ) : (
                <Package className="h-12 w-12 text-muted-foreground/30" />
              )}
            </div>
            <CardContent className="p-4 space-y-3">
              <div>
                <h3 className="font-bold leading-tight group-hover:text-primary transition-colors truncate">{item.title}</h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Available • {item.locationName || "Local Pickup"}
                </p>
              </div>
              <Link href={`/receiver/item/${item._id}`} className="block w-full">
                <Button
                  size="sm"
                  className="w-full rounded-xl bg-muted text-foreground hover:bg-primary hover:text-white border-none"
                >
                  Quick View
                </Button>
              </Link>
            </CardContent>
          </Card>
        ))}

        {recommendedItems.length === 0 && (
          <div className="sm:col-span-2 lg:col-span-3 text-center py-10 border border-dashed rounded-2xl bg-muted/20">
            <Sparkles className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">No recommended items available in your area right now.</p>
          </div>
        )}
      </div>
    </div>
  )
}
