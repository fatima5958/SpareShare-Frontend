"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MapPin, Building2, Users, Search, Filter, ExternalLink, Mail } from "lucide-react"
import Image from "next/image"

const mockBusinesses = [
  {
    id: 1,
    name: "TechStart Solutions",
    description: "Leading software development company specializing in fintech solutions",
    category: "Technology & Software",
    province: "Gauteng",
    city: "Johannesburg",
    employees: "50-100",
    established: "2019",
    website: "www.techstart.co.za",
    email: "info@techstart.co.za",
    phone: "+27 11 123 4567",
    verified: true,
    partnerships: 23,
    rating: 4.8,
    logo: "/images/logos/techstart-solutions.png",
  },
  {
    id: 2,
    name: "Cape Digital Marketing",
    description: "Full-service digital marketing agency helping businesses grow online",
    category: "Marketing & Advertising",
    province: "Western Cape",
    city: "Cape Town",
    employees: "20-50",
    established: "2020",
    website: "www.capedigital.co.za",
    email: "hello@capedigital.co.za",
    phone: "+27 21 987 6543",
    verified: true,
    partnerships: 45,
    rating: 4.9,
    logo: "/images/logos/cape-digital.png",
  },
  {
    id: 3,
    name: "KZN Logistics Hub",
    description: "Comprehensive logistics and supply chain management services",
    category: "Professional Services",
    province: "KwaZulu-Natal",
    city: "Durban",
    employees: "100-200",
    established: "2018",
    website: "www.kznlogistics.co.za",
    email: "contact@kznlogistics.co.za",
    phone: "+27 31 555 7890",
    verified: true,
    partnerships: 67,
    rating: 4.7,
    logo: "/images/logos/kzn-logistics.png",
  },
  {
    id: 4,
    name: "Eastern Cape Manufacturing",
    description: "Sustainable manufacturing solutions for automotive industry",
    category: "Manufacturing",
    province: "Eastern Cape",
    city: "Port Elizabeth",
    employees: "200+",
    established: "2015",
    website: "www.ecmanufacturing.co.za",
    email: "info@ecmanufacturing.co.za",
    phone: "+27 41 234 5678",
    verified: true,
    partnerships: 34,
    rating: 4.6,
    logo: "/images/logos/ec-manufacturing.png",
  },
  {
    id: 5,
    name: "Free State Agriculture Co-op",
    description: "Agricultural cooperative supporting local farmers and food production",
    category: "Food & Beverage",
    province: "Free State",
    city: "Bloemfontein",
    employees: "50-100",
    established: "2017",
    website: "www.fsagricoop.co.za",
    email: "admin@fsagricoop.co.za",
    phone: "+27 51 345 6789",
    verified: true,
    partnerships: 28,
    rating: 4.5,
    logo: "/images/logos/fs-agriculture.png",
  },
  {
    id: 6,
    name: "Mpumalanga Tourism Services",
    description: "Tourism and hospitality services showcasing the beauty of Mpumalanga",
    category: "Tourism & Hospitality",
    province: "Mpumalanga",
    city: "Nelspruit",
    employees: "20-50",
    established: "2021",
    website: "www.mptourism.co.za",
    email: "bookings@mptourism.co.za",
    phone: "+27 13 456 7890",
    verified: true,
    partnerships: 19,
    rating: 4.8,
    logo: "/images/logos/mp-tourism.png",
  },
]

const provinces = [
  "All Provinces",
  "Eastern Cape",
  "Free State",
  "Gauteng",
  "KwaZulu-Natal",
  "Limpopo",
  "Mpumalanga",
  "Northern Cape",
  "North West",
  "Western Cape",
]

const categories = [
  "All Categories",
  "Technology & Software",
  "Marketing & Advertising",
  "Professional Services",
  "Manufacturing",
  "Food & Beverage",
  "Tourism & Hospitality",
  "Financial Services",
  "Healthcare & Medical",
  "Education & Training",
  "Construction & Real Estate",
]

export function BusinessDirectory() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedProvince, setSelectedProvince] = useState("All Provinces")
  const [selectedCategory, setSelectedCategory] = useState("All Categories")
  const [showFilters, setShowFilters] = useState(false)

  const filteredBusinesses = mockBusinesses.filter((business) => {
    const matchesSearch =
      business.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      business.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      business.city.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesProvince = selectedProvince === "All Provinces" || business.province === selectedProvince
    const matchesCategory = selectedCategory === "All Categories" || business.category === selectedCategory

    return matchesSearch && matchesProvince && matchesCategory
  })

  const totalBusinesses = mockBusinesses.length
  const totalPartnerships = mockBusinesses.reduce((sum, business) => sum + business.partnerships, 0)

  return (
    <section id="business-directory" className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center space-y-4 mb-12">
          <Badge className="bg-orange-100 text-orange-800">Business Network</Badge>
          <h2 className="text-3xl lg:text-5xl font-bold">Pakistani Business Directory</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Connect with verified businesses across all 9 provinces. Find partners, suppliers, and collaborators in your
            industry.
          </p>

          {/* Stats */}
          <div className="flex justify-center items-center space-x-8 pt-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{totalBusinesses}+</div>
              <div className="text-sm text-muted-foreground">Verified Businesses</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{totalPartnerships}+</div>
              <div className="text-sm text-muted-foreground">Active Partnerships</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">9</div>
              <div className="text-sm text-muted-foreground">Provinces Covered</div>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search businesses, cities, or services..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <Button variant="outline" onClick={() => setShowFilters(!showFilters)} className="lg:w-auto">
                  <Filter className="h-4 w-4 mr-2" />
                  Filters
                </Button>
              </div>

              {showFilters && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
                  <div>
                    <Select value={selectedProvince} onValueChange={setSelectedProvince}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select Province" />
                      </SelectTrigger>
                      <SelectContent>
                        {provinces.map((province) => (
                          <SelectItem key={province} value={province}>
                            {province}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select Category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Business Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBusinesses.map((business) => (
            <Card key={business.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 rounded-lg overflow-hidden bg-white border">
                      <Image
                        src={business.logo || "/placeholder.svg"}
                        alt={`${business.name} logo`}
                        width={48}
                        height={48}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{business.name}</CardTitle>
                      <div className="flex items-center space-x-2">
                        <MapPin className="h-3 w-3 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">
                          {business.city}, {business.province}
                        </span>
                      </div>
                    </div>
                  </div>
                  {business.verified && <Badge className="bg-green-100 text-green-800">Verified</Badge>}
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground line-clamp-2">{business.description}</p>

                <div className="flex items-center justify-between text-sm">
                  <Badge variant="outline">{business.category}</Badge>
                  <div className="flex items-center space-x-1">
                    <Users className="h-3 w-3" />
                    <span>{business.employees}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>Est. {business.established}</span>
                  <span>{business.partnerships} partnerships</span>
                </div>

                <div className="flex items-center space-x-2 pt-2">
                  <Button size="sm" className="flex-1 bg-orange-600 hover:bg-orange-700">
                    Connect
                  </Button>
                  <Button size="sm" variant="outline">
                    <Mail className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="outline">
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredBusinesses.length === 0 && (
          <div className="text-center py-12">
            <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No businesses found</h3>
            <p className="text-muted-foreground">Try adjusting your search criteria or filters.</p>
          </div>
        )}

        {filteredBusinesses.length > 0 && (
          <div className="text-center mt-8">
            <Button variant="outline" size="lg">
              Load More Businesses
            </Button>
          </div>
        )}
      </div>
    </section>
  )
}
