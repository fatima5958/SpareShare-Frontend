"use client"

import { MapPin, Navigation, MapIcon, Layers } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface GoogleMapUIProps {
  center?: { lat: number; lng: number }
  zoom?: number
  markers?: Array<{ id: string; lat: number; lng: number; label?: string }>
  className?: string
  showUserLocation?: boolean
}

export function GoogleMapUI({ className, markers = [], showUserLocation = true }: GoogleMapUIProps) {
  return (
    <div className={cn("relative w-full h-full bg-slate-100 rounded-2xl overflow-hidden border-2", className)}>
      {/* Mock Map Background - Using a stylized representation for FYP UI */}
      <div className="absolute inset-0 bg-[#e5e7eb] overflow-hidden">
        {/* Simplified Map Grid/Paths for Visualization */}
        <svg width="100%" height="100%" className="opacity-30">
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="gray" strokeWidth="0.5" />
          </pattern>
          <rect width="100%" height="100%" fill="url(#grid)" />
          {/* Main Roads */}
          <path d="M0,100 L1000,150" stroke="#fff" strokeWidth="8" fill="none" />
          <path d="M200,0 L250,1000" stroke="#fff" strokeWidth="12" fill="none" />
          <path d="M0,400 L1000,380" stroke="#fff" strokeWidth="10" fill="none" />
        </svg>

        {/* User Marker */}
        {showUserLocation && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 group">
            <div className="relative">
              <div className="absolute inset-0 bg-blue-500/20 rounded-full animate-ping scale-150" />
              <div className="relative w-4 h-4 bg-blue-600 rounded-full border-2 border-white shadow-lg shadow-blue-500/50" />
            </div>
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
              <Badge variant="secondary" className="bg-white/90 shadow-sm text-[10px] px-2">
                You are here
              </Badge>
            </div>
          </div>
        )}

        {/* Item Markers */}
        {markers.map((m, i) => (
          <div
            key={m.id}
            className="absolute"
            style={{
              top: `${30 + i * 20}%`,
              left: `${20 + i * 35}%`,
            }}
          >
            <div className="relative group cursor-pointer">
              <MapPin className="h-8 w-8 text-primary drop-shadow-md fill-primary/20" />
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Badge className="bg-primary text-white shadow-lg whitespace-nowrap text-[10px]">
                  {m.label || "Available Item"}
                </Badge>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Map Controls UI */}
      <div className="absolute top-4 right-4 flex flex-col gap-2">
        <button className="p-2 bg-white rounded-xl shadow-lg hover:bg-muted transition-colors border">
          <Layers className="h-4 w-4 text-muted-foreground" />
        </button>
        <button className="p-2 bg-white rounded-xl shadow-lg hover:bg-muted transition-colors border">
          <MapIcon className="h-4 w-4 text-muted-foreground" />
        </button>
      </div>

      <div className="absolute bottom-4 right-4 flex flex-col gap-2">
        <div className="flex flex-col bg-white rounded-xl shadow-lg border overflow-hidden">
          <button className="p-2.5 hover:bg-muted border-b text-lg font-medium">+</button>
          <button className="p-2.5 hover:bg-muted text-lg font-medium">-</button>
        </div>
        <button className="p-2.5 bg-primary text-white rounded-xl shadow-lg hover:bg-primary/90 transition-colors shadow-primary/20">
          <Navigation className="h-5 w-5" />
        </button>
      </div>

      {/* Distance Badge Overlay */}
      <div className="absolute bottom-4 left-4">
        <Badge className="bg-white/95 text-primary border-2 border-primary/20 shadow-xl px-3 py-1.5 rounded-xl flex items-center gap-2">
          <MapPin className="h-3.5 w-3.5" />
          <span className="font-bold text-xs uppercase tracking-wider">Nearby: 3.2 km</span>
        </Badge>
      </div>

      <div className="absolute top-4 left-4">
        <p className="text-[9px] font-bold text-muted-foreground bg-white/50 backdrop-blur-sm px-2 py-0.5 rounded-full border uppercase tracking-widest">
          Development Preview UI
        </p>
      </div>
    </div>
  )
}
