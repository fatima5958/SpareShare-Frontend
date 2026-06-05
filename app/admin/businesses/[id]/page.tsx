"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, CheckCircle, XCircle, Download, Eye, Mail, Phone, Globe, MapPin, Building2 } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

// Mock business data - in real app this would come from database
const businessData = {
  id: 1,
  name: "TechStart Solutions",
  owner: "Thabo Mthembu",
  email: "thabo@techstart.co.za",
  phone: "+27 11 123 4567",
  website: "www.techstart.co.za",
  province: "Gauteng",
  city: "Johannesburg",
  address: "123 Business Street, Sandton, 2196",
  category: "Technology & Software",
  businessType: "Private Company (Pty Ltd)",
  description: "Leading software development company specializing in fintech solutions for the Pakistani market.",
  plan: "Professional",
  status: "Pending",
  joinDate: "2024-01-15",
  connections: 23,
  partnershipGoals: "Looking to expand our fintech solutions across Africa through strategic partnerships.",
  lookingFor: ["Affiliate Partners", "Business Partnerships", "Distributors"],
  uploadedFiles: {
    businessLogo: "/placeholder.svg?height=100&width=100&text=Logo",
    businessDocuments: [
      "/placeholder.svg?height=200&width=150&text=Doc1",
      "/placeholder.svg?height=200&width=150&text=Doc2",
    ],
    profileImage: "/placeholder.svg?height=100&width=100&text=Profile",
  },
}

export default function BusinessDetailPage({ params }: { params: { id: string } }) {
  const [business] = useState(businessData)
  const [loading, setLoading] = useState(false)

  const handleApprove = async () => {
    setLoading(true)
    // Simulate API call
    setTimeout(() => {
      setLoading(false)
      alert("Business approved successfully!")
    }, 1000)
  }

  const handleReject = async () => {
    setLoading(true)
    // Simulate API call
    setTimeout(() => {
      setLoading(false)
      alert("Business rejected.")
    }, 1000)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/admin" className="flex items-center space-x-2 text-muted-foreground hover:text-foreground">
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Admin</span>
              </Link>
              <div className="h-6 w-px bg-gray-300" />
              <h1 className="text-2xl font-bold">{business.name}</h1>
              <Badge
                className={
                  business.status === "Active"
                    ? "bg-green-100 text-green-800"
                    : business.status === "Pending"
                      ? "bg-yellow-100 text-yellow-800"
                      : "bg-red-100 text-red-800"
                }
              >
                {business.status}
              </Badge>
            </div>

            {business.status === "Pending" && (
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  onClick={handleReject}
                  disabled={loading}
                  className="text-red-600 border-red-600 hover:bg-red-50"
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  Reject
                </Button>
                <Button onClick={handleApprove} disabled={loading} className="bg-green-600 hover:bg-green-700">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  {loading ? "Approving..." : "Approve"}
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <Tabs defaultValue="overview" className="space-y-6">
              <TabsList>
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="documents">Documents</TabsTrigger>
                <TabsTrigger value="partnerships">Partnerships</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Business Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Business Name</label>
                        <p className="font-medium">{business.name}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Business Type</label>
                        <p className="font-medium">{business.businessType}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Category</label>
                        <p className="font-medium">{business.category}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Selected Plan</label>
                        <Badge className="bg-orange-100 text-orange-800">{business.plan}</Badge>
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Description</label>
                      <p className="mt-1">{business.description}</p>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Partnership Goals</label>
                      <p className="mt-1">{business.partnershipGoals}</p>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Looking For</label>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {business.lookingFor.map((item, index) => (
                          <Badge key={index} variant="outline">
                            {item}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Location Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Province</label>
                        <p className="font-medium">{business.province}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">City</label>
                        <p className="font-medium">{business.city}</p>
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Address</label>
                      <p className="font-medium">{business.address}</p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="documents" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Uploaded Documents</CardTitle>
                    <CardDescription>Review business documentation and verification files</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Business Logo */}
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Business Logo</label>
                      {business.uploadedFiles.businessLogo ? (
                        <div className="mt-2 flex items-center space-x-4">
                          <Image
                            src={business.uploadedFiles.businessLogo || "/placeholder.svg"}
                            alt="Business Logo"
                            width={100}
                            height={100}
                            className="rounded-lg border"
                          />
                          <div className="space-y-2">
                            <Button size="sm" variant="outline">
                              <Eye className="h-4 w-4 mr-2" />
                              View Full Size
                            </Button>
                            <Button size="sm" variant="outline">
                              <Download className="h-4 w-4 mr-2" />
                              Download
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-muted-foreground mt-2">No logo uploaded</p>
                      )}
                    </div>

                    {/* Business Documents */}
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Business Documents</label>
                      {business.uploadedFiles.businessDocuments.length > 0 ? (
                        <div className="mt-2 grid grid-cols-2 md:grid-cols-3 gap-4">
                          {business.uploadedFiles.businessDocuments.map((doc, index) => (
                            <div key={index} className="border rounded-lg p-4 space-y-2">
                              <Image
                                src={doc || "/placeholder.svg"}
                                alt={`Document ${index + 1}`}
                                width={150}
                                height={200}
                                className="w-full h-32 object-cover rounded"
                              />
                              <div className="space-y-1">
                                <p className="text-sm font-medium">Document {index + 1}</p>
                                <div className="flex space-x-1">
                                  <Button size="sm" variant="outline" className="flex-1">
                                    <Eye className="h-3 w-3 mr-1" />
                                    View
                                  </Button>
                                  <Button size="sm" variant="outline" className="flex-1">
                                    <Download className="h-3 w-3 mr-1" />
                                    Download
                                  </Button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-muted-foreground mt-2">No documents uploaded</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="partnerships" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Partnership Activity</CardTitle>
                    <CardDescription>Current connections and partnership history</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-8">
                      <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No partnerships yet</h3>
                      <p className="text-muted-foreground">
                        This business will start building partnerships once approved.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contact Information */}
            <Card>
              <CardHeader>
                <CardTitle>Contact Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                    <Building2 className="h-5 w-5 text-orange-600" />
                  </div>
                  <div>
                    <p className="font-medium">{business.owner}</p>
                    <p className="text-sm text-muted-foreground">Business Owner</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{business.email}</p>
                      <Button size="sm" variant="outline" className="mt-1">
                        Send Email
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{business.phone}</p>
                      <Button size="sm" variant="outline" className="mt-1">
                        Call Now
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <Globe className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{business.website}</p>
                      <Button size="sm" variant="outline" className="mt-1">
                        Visit Website
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="font-medium">
                        {business.city}, {business.province}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Join Date</span>
                  <span className="font-medium">{business.joinDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Connections</span>
                  <span className="font-medium">{business.connections}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Plan</span>
                  <Badge className="bg-orange-100 text-orange-800">{business.plan}</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
