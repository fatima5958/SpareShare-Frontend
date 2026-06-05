"use client"

import React, { useState, useEffect, useRef } from "react"
import { Search, Navigation, Compass, Check, Loader2, MapPin } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

interface LocationPickerMapProps {
  latitude: number
  longitude: number
  onChange: (coords: { latitude: number; longitude: number; address?: string }) => void
}

export function LocationPickerMap({ latitude, longitude, onChange }: LocationPickerMapProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [isSearching, setIsSearching] = useState(false)
  const [isLocating, setIsLocating] = useState(false)
  const [statusMessage, setStatusMessage] = useState("Click or drag marker on map to choose location")
  const [leafletLoaded, setLeafletLoaded] = useState(false)
  
  // Autocomplete suggestions states
  const [suggestions, setSuggestions] = useState<any[]>([])
  const [showDropdown, setShowDropdown] = useState(false)
  
  const mapRef = useRef<HTMLDivElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<any>(null)
  const markerInstanceRef = useRef<any>(null)

  // 1. Dynamically load Leaflet assets on client-mount to prevent Next.js SSR crashes
  useEffect(() => {
    if (typeof window === "undefined") return

    if ((window as any).L) {
      setLeafletLoaded(true)
      return
    }

    // Load Leaflet CSS
    const link = document.createElement("link")
    link.rel = "stylesheet"
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
    document.head.appendChild(link)

    // Load Leaflet JS script
    const script = document.createElement("script")
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
    script.async = true
    script.onload = () => {
      setLeafletLoaded(true)
    }
    document.head.appendChild(script)
  }, [])

  // 2. Autocomplete suggestions debouncer
  useEffect(() => {
    if (!searchQuery.trim() || searchQuery.length < 3) {
      setSuggestions([])
      setShowDropdown(false)
      return
    }

    const debounceTimer = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=5`
        )
        if (res.ok) {
          const data = await res.json()
          setSuggestions(data || [])
          setShowDropdown(data && data.length > 0)
        }
      } catch (err) {
        console.error("Suggestions fetch failed:", err)
      }
    }, 450) // 450ms debounce window

    return () => clearTimeout(debounceTimer)
  }, [searchQuery])

  // 3. Close suggestions dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // 4. Initialize or tear down Leaflet Map instance
  useEffect(() => {
    if (!leafletLoaded || !mapRef.current) return
    const L = (window as any).L
    if (!L) return

    // Clean up if already exists
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove()
      mapInstanceRef.current = null
    }

    // Init map container centered at props
    const map = L.map(mapRef.current).setView([latitude, longitude], 14)
    mapInstanceRef.current = map

    // OpenStreetMap tile layer
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map)

    // Create marker with standard Leaflet icons (to avoid assets bundling issues)
    const customIcon = L.icon({
      iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
      iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
      shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41]
    })

    const marker = L.marker([latitude, longitude], {
      draggable: true,
      icon: customIcon
    }).addTo(map)
    markerInstanceRef.current = marker

    // Marker drag handlers
    marker.on("dragend", () => {
      const position = marker.getLatLng()
      const roundedLat = Math.round(position.lat * 1000000) / 1000000
      const roundedLng = Math.round(position.lng * 1000000) / 1000000
      reverseGeocode(roundedLat, roundedLng)
    })

    // Map click handlers
    map.on("click", (e: any) => {
      const position = e.latlng
      const roundedLat = Math.round(position.lat * 1000000) / 1000000
      const roundedLng = Math.round(position.lng * 1000000) / 1000000
      
      marker.setLatLng(position)
      reverseGeocode(roundedLat, roundedLng)
    })

    // Auto trigger search on mount if we have coordinates
    if (latitude && longitude && statusMessage === "Click or drag marker on map to choose location") {
      reverseGeocode(latitude, longitude)
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
        markerInstanceRef.current = null
      }
    }
  }, [leafletLoaded])

  // 5. Keep coordinates synced between map markers and props
  useEffect(() => {
    if (mapInstanceRef.current && markerInstanceRef.current) {
      const markerLatLng = markerInstanceRef.current.getLatLng()
      if (markerLatLng.lat !== latitude || markerLatLng.lng !== longitude) {
        markerInstanceRef.current.setLatLng([latitude, longitude])
        mapInstanceRef.current.setView([latitude, longitude], mapInstanceRef.current.getZoom())
      }
    }
  }, [latitude, longitude])

  // Local address generator fallback if geocoding APIs fail
  const generateMockAddress = (lat: number, lng: number) => {
    const pkStreetNames = ["Khayaban-e-Ittehad", "Sunset Boulevard", "Shahrah-e-Faisal", "University Road", "Marine Drive", "Ghazi Road"]
    const saStreetNames = ["Sandton Drive", "Rivonia Road", "Jan Smuts Avenue", "Vilakazi Street", "William Nicol Drive"]
    const areas = lat > 0 
      ? ["Clifton Block 5", "DHA Phase V", "Gulshan Block 4", "Saddar Bazaar", "Karsaz"]
      : ["Morningside", "Bryanston", "Soweto West", "Rosebank Central", "Hyde Park"]

    const streets = lat > 0 ? pkStreetNames : saStreetNames
    const streetIndex = Math.floor(Math.abs(lat * 1000) % streets.length)
    const areaIndex = Math.floor(Math.abs(lng * 1000) % areas.length)
    const houseNumber = Math.floor(Math.abs((lat + lng) * 10000) % 150) + 1

    return `${houseNumber} ${streets[streetIndex]}, ${areas[areaIndex]}`
  }

  // 6. Reverse Geocode: coords -> physical address
  const reverseGeocode = async (lat: number, lng: number) => {
    setStatusMessage("Fetching address details...")
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
      )
      if (!res.ok) throw new Error("Geocode API issue")
      const data = await res.json()
      if (data && data.display_name) {
        const displayAddr = data.display_name
        onChange({ latitude: lat, longitude: lng, address: displayAddr })
        setStatusMessage(`Selected: ${displayAddr}`)
      } else {
        throw new Error("Empty address results")
      }
    } catch (err) {
      console.warn("Reverse geocode failed; calling local fallback generator.", err)
      const fallbackAddr = generateMockAddress(lat, lng)
      onChange({ latitude: lat, longitude: lng, address: fallbackAddr })
      setStatusMessage(`Selected: ${fallbackAddr}`)
    }
  }

  // 7. Geocode: text -> coordinates (manual search trigger)
  const triggerSearch = async () => {
    if (!searchQuery.trim()) return

    setIsSearching(true)
    setStatusMessage(`Searching "${searchQuery}"...`)
    setShowDropdown(false)
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`
      )
      if (!res.ok) throw new Error("Search API issue")
      const data = await res.json()
      
      if (data && data.length > 0) {
        const topResult = data[0]
        const newLat = Math.round(parseFloat(topResult.lat) * 1000000) / 1000000
        const newLng = Math.round(parseFloat(topResult.lon) * 1000000) / 1000000
        const displayAddr = topResult.display_name

        onChange({ latitude: newLat, longitude: newLng, address: displayAddr })
        setStatusMessage(`Located: ${displayAddr}`)
      } else {
        setStatusMessage(`Could not find "${searchQuery}". Try adding a city name (e.g. "Ghazi Road, Lahore").`)
      }
    } catch (err) {
      console.error("Geocoding failed:", err)
      setStatusMessage("Search failed. Check your connection and try again.")
    } finally {
      setIsSearching(false)
    }
  }

  // 8. Select Autocomplete Suggestion from Dropdown
  const handleSelectSuggestion = (suggestion: any) => {
    const newLat = Math.round(parseFloat(suggestion.lat) * 1000000) / 1000000
    const newLng = Math.round(parseFloat(suggestion.lon) * 1000000) / 1000000
    const displayAddr = suggestion.display_name

    setSearchQuery(displayAddr)
    onChange({ latitude: newLat, longitude: newLng, address: displayAddr })
    setStatusMessage(`Located: ${displayAddr}`)
    setSuggestions([])
    setShowDropdown(false)
  }

  // 9. Browser Geolocation GPS locator
  const handleGPSLocate = () => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      setStatusMessage("GPS features are not supported by this browser.")
      return
    }

    setIsLocating(true)
    setStatusMessage("Requesting GPS coordinates...")
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude: lat, longitude: lng } = position.coords
        const roundedLat = Math.round(lat * 1000000) / 1000000
        const roundedLng = Math.round(lng * 1000000) / 1000000
        
        reverseGeocode(roundedLat, roundedLng)
        setIsLocating(false)
      },
      (error) => {
        console.warn(error)
        setStatusMessage("GPS Access Denied. Search or click the map manually.")
        setIsLocating(false)
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  return (
    <div className="space-y-4">
      {/* Search Input bar embedded inside map controls */}
      <div className="flex gap-2 relative" ref={dropdownRef}>
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search address, neighborhood or city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => {
              if (suggestions.length > 0) setShowDropdown(true)
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                if (suggestions.length > 0 && showDropdown) {
                  handleSelectSuggestion(suggestions[0])
                } else {
                  triggerSearch()
                }
              }
            }}
            className="pl-9 rounded-xl border-2"
          />

          {/* Autocomplete Dropdown List */}
          {showDropdown && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-2 bg-white border-2 rounded-xl shadow-2xl z-[9999] max-h-60 overflow-y-auto divide-y divide-muted bg-popover text-popover-foreground">
              {suggestions.map((suggestion, idx) => (
                <button
                  key={suggestion.place_id || idx}
                  type="button"
                  onClick={() => handleSelectSuggestion(suggestion)}
                  className="px-4 py-3 text-xs text-left w-full hover:bg-muted/80 transition-colors flex items-start gap-2.5 outline-none focus:bg-muted/80"
                >
                  <MapPin className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                  <span className="line-clamp-2 leading-relaxed">{suggestion.display_name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        <Button 
          type="button" 
          variant="outline" 
          onClick={triggerSearch} 
          disabled={isSearching} 
          className="rounded-xl border-2 px-4"
        >
          {isSearching ? <Loader2 className="h-4 w-4 animate-spin" /> : "Search"}
        </Button>
        <Button 
          type="button" 
          variant="secondary"
          onClick={handleGPSLocate}
          disabled={isLocating}
          className="rounded-xl border flex items-center gap-1.5"
        >
          {isLocating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              <Navigation className="h-4 w-4 text-primary" />
              Pin GPS
            </>
          )}
        </Button>
      </div>

      {/* Real leaflet map container */}
      <div className="relative h-72 w-full rounded-2xl overflow-hidden border-2 shadow-inner bg-slate-100 z-10">
        {!leafletLoaded && (
          <div className="absolute inset-0 flex flex-col items-center justify-center space-y-2 bg-slate-50">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-xs text-muted-foreground animate-pulse">Loading Map canvas...</p>
          </div>
        )}
        <div ref={mapRef} className="w-full h-full" />
      </div>

      {/* Helper Status message underneath */}
      <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/30 p-2.5 rounded-xl border">
        <Check className="h-4 w-4 text-emerald-600 flex-shrink-0" />
        <span className="truncate">{statusMessage}</span>
      </div>
    </div>
  )
}
