"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, CheckCircle } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { upload } from "@vercel/blob/client"

const southAfricanProvinces = [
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

const businessCategories = [
  "Technology & Software",
  "E-commerce & Retail",
  "Marketing & Advertising",
  "Financial Services",
  "Healthcare & Medical",
  "Education & Training",
  "Manufacturing",
  "Construction & Real Estate",
  "Food & Beverage",
  "Tourism & Hospitality",
  "Professional Services",
  "Other",
]

export default function SignUpPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    // Personal Information
    firstName: "",
    lastName: "",
    email: "",
    phone: "",

    // Business Information
    businessName: "",
    businessType: "",
    businessCategory: "",
    businessDescription: "",
    website: "",

    // Location Information
    province: "",
    city: "",
    address: "",

    // Partnership Preferences
    lookingFor: [] as string[],
    partnershipGoals: "",

    // Plan Selection
    selectedPlan: "starter",

    // Terms
    agreeToTerms: false,
    agreeToMarketing: false,

    // File uploads
    businessLogo: null as File | null,
    businessDocuments: [] as File[],
    profileImage: null as File | null,
  })

  const [uploadedFiles, setUploadedFiles] = useState({
    businessLogo: "",
    businessDocuments: [] as string[],
    profileImage: "",
  })

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleFileUpload = async (file: File, type: string) => {
    try {
      const blob = await upload(file.name, file, {
        access: "public",
        handleUploadUrl: "/api/upload",
      })

      setUploadedFiles((prev) => ({
        ...prev,
        [type]: type === "businessDocuments" ? [...prev.businessDocuments, blob.url] : blob.url,
      }))

      return blob.url
    } catch (error) {
      console.error("Upload failed:", error)
      throw error
    }
  }

  const handleSubmit = async () => {
    setLoading(true)

    try {
      const submissionData = {
        ...formData,
        uploadedFiles,
      }

      const response = await fetch("/api/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(submissionData),
      })

      if (response.ok) {
        // Redirect to success page or dashboard
        router.push("/signup/success")
      } else {
        throw new Error("Failed to submit form")
      }
    } catch (error) {
      console.error("Error submitting form:", error)
      alert("There was an error submitting your form. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const nextStep = () => {
    if (step < 4) setStep(step + 1)
  }

  const prevStep = () => {
    if (step > 1) setStep(step - 1)
  }

  const isStepValid = () => {
    switch (step) {
      case 1:
        return formData.firstName && formData.lastName && formData.email && formData.phone
      case 2:
        return formData.businessName && formData.businessType && formData.businessCategory
      case 3:
        return formData.province && formData.city
      case 4:
        return formData.agreeToTerms
      default:
        return false
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50">
      {/* Header */}
      <header className="px-4 lg:px-6 h-16 flex items-center border-b bg-white/95 backdrop-blur">
        <div className="container mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <ArrowLeft className="h-5 w-5" />
            <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">T</span>
            </div>
            <span className="font-bold text-xl">Truch Affiliate</span>
          </Link>
          <Badge variant="outline">Step {step} of 4</Badge>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Progress</span>
              <span className="text-sm text-muted-foreground">{step}/4</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-orange-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${(step / 4) * 100}%` }}
              />
            </div>
          </div>

          <Card className="shadow-xl">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">
                {step === 1 && "Personal Information"}
                {step === 2 && "Business Details"}
                {step === 3 && "Location & Preferences"}
                {step === 4 && "Plan Selection & Terms"}
              </CardTitle>
              <CardDescription>
                {step === 1 && "Let's start with your basic information"}
                {step === 2 && "Tell us about your business"}
                {step === 3 && "Where are you located and what are you looking for?"}
                {step === 4 && "Choose your plan and review terms"}
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Step 1: Personal Information */}
              {step === 1 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">First Name *</Label>
                      <Input
                        id="firstName"
                        value={formData.firstName}
                        onChange={(e) => handleInputChange("firstName", e.target.value)}
                        placeholder="Enter your first name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Last Name *</Label>
                      <Input
                        id="lastName"
                        value={formData.lastName}
                        onChange={(e) => handleInputChange("lastName", e.target.value)}
                        placeholder="Enter your last name"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange("email", e.target.value)}
                      placeholder="your.email@example.com"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number *</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => handleInputChange("phone", e.target.value)}
                      placeholder="+27 XX XXX XXXX"
                    />
                  </div>
                </div>
              )}

              {/* Step 2: Business Information */}
              {step === 2 && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="businessName">Business Name *</Label>
                    <Input
                      id="businessName"
                      value={formData.businessName}
                      onChange={(e) => handleInputChange("businessName", e.target.value)}
                      placeholder="Your Business Name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="businessType">Business Type *</Label>
                    <Select
                      value={formData.businessType}
                      onValueChange={(value) => handleInputChange("businessType", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select business type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sole-proprietorship">Sole Proprietorship</SelectItem>
                        <SelectItem value="partnership">Partnership</SelectItem>
                        <SelectItem value="pty-ltd">Private Company (Pty Ltd)</SelectItem>
                        <SelectItem value="public-company">Public Company</SelectItem>
                        <SelectItem value="npc">Non-Profit Company (NPC)</SelectItem>
                        <SelectItem value="trust">Trust</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="businessCategory">Business Category *</Label>
                    <Select
                      value={formData.businessCategory}
                      onValueChange={(value) => handleInputChange("businessCategory", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select your industry" />
                      </SelectTrigger>
                      <SelectContent>
                        {businessCategories.map((category) => (
                          <SelectItem key={category} value={category.toLowerCase().replace(/\s+/g, "-")}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="businessDescription">Business Description</Label>
                    <Textarea
                      id="businessDescription"
                      value={formData.businessDescription}
                      onChange={(e) => handleInputChange("businessDescription", e.target.value)}
                      placeholder="Briefly describe what your business does..."
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="website">Website (Optional)</Label>
                    <Input
                      id="website"
                      type="url"
                      value={formData.website}
                      onChange={(e) => handleInputChange("website", e.target.value)}
                      placeholder="https://www.yourbusiness.co.za"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="businessLogo">Business Logo (Optional)</Label>
                    <Input
                      id="businessLogo"
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0]
                        if (file) {
                          handleInputChange("businessLogo", file)
                          try {
                            await handleFileUpload(file, "businessLogo")
                          } catch (error) {
                            alert("Failed to upload logo")
                          }
                        }
                      }}
                    />
                    {uploadedFiles.businessLogo && (
                      <div className="mt-2">
                        <img
                          src={uploadedFiles.businessLogo || "/placeholder.svg"}
                          alt="Business Logo"
                          className="w-16 h-16 object-cover rounded-lg"
                        />
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="businessDocuments">Business Documents (Optional)</Label>
                    <Input
                      id="businessDocuments"
                      type="file"
                      multiple
                      accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                      onChange={async (e) => {
                        const files = Array.from(e.target.files || [])
                        if (files.length > 0) {
                          handleInputChange("businessDocuments", files)
                          try {
                            for (const file of files) {
                              await handleFileUpload(file, "businessDocuments")
                            }
                          } catch (error) {
                            alert("Failed to upload documents")
                          }
                        }
                      }}
                    />
                    {uploadedFiles.businessDocuments.length > 0 && (
                      <div className="mt-2">
                        <p className="text-sm text-muted-foreground">
                          {uploadedFiles.businessDocuments.length} document(s) uploaded
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Step 3: Location & Preferences */}
              {step === 3 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="province">Province *</Label>
                      <Select value={formData.province} onValueChange={(value) => handleInputChange("province", value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select province" />
                        </SelectTrigger>
                        <SelectContent>
                          {southAfricanProvinces.map((province) => (
                            <SelectItem key={province} value={province.toLowerCase().replace(/\s+/g, "-")}>
                              {province}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="city">City *</Label>
                      <Input
                        id="city"
                        value={formData.city}
                        onChange={(e) => handleInputChange("city", e.target.value)}
                        placeholder="Your city"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address">Business Address (Optional)</Label>
                    <Input
                      id="address"
                      value={formData.address}
                      onChange={(e) => handleInputChange("address", e.target.value)}
                      placeholder="Street address"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>What are you looking for? (Select all that apply)</Label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        "Affiliate Partners",
                        "Business Partnerships",
                        "Suppliers",
                        "Distributors",
                        "Joint Ventures",
                        "Networking",
                      ].map((option) => (
                        <div key={option} className="flex items-center space-x-2">
                          <Checkbox
                            id={option}
                            checked={formData.lookingFor.includes(option)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                handleInputChange("lookingFor", [...formData.lookingFor, option])
                              } else {
                                handleInputChange(
                                  "lookingFor",
                                  formData.lookingFor.filter((item) => item !== option),
                                )
                              }
                            }}
                          />
                          <Label htmlFor={option} className="text-sm">
                            {option}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="partnershipGoals">Partnership Goals</Label>
                    <Textarea
                      id="partnershipGoals"
                      value={formData.partnershipGoals}
                      onChange={(e) => handleInputChange("partnershipGoals", e.target.value)}
                      placeholder="What do you hope to achieve through partnerships?"
                      rows={3}
                    />
                  </div>
                </div>
              )}

              {/* Step 4: Plan Selection & Terms */}
              {step === 4 && (
                <div className="space-y-6">
                  <div className="space-y-4">
                    <Label>Choose Your Plan</Label>
                    <div className="grid gap-4">
                      {[
                        {
                          id: "starter",
                          name: "Starter",
                          price: "Free",
                          description: "Perfect for getting started",
                          features: ["Up to 5 connections", "Basic profile", "Email support"],
                        },
                        {
                          id: "professional",
                          name: "Professional",
                          price: "R899/month",
                          description: "For growing businesses",
                          features: ["Up to 50 connections", "Enhanced profile", "Priority support"],
                          popular: true,
                        },
                        {
                          id: "enterprise",
                          name: "Enterprise",
                          price: "R2,999/month",
                          description: "For large organizations",
                          features: ["Unlimited connections", "Premium features", "Dedicated support"],
                        },
                      ].map((plan) => (
                        <Card
                          key={plan.id}
                          className={`cursor-pointer transition-all ${
                            formData.selectedPlan === plan.id
                              ? "border-orange-600 bg-orange-50"
                              : "border-gray-200 hover:border-gray-300"
                          } ${plan.popular ? "border-orange-600" : ""}`}
                          onClick={() => handleInputChange("selectedPlan", plan.id)}
                        >
                          <CardHeader className="pb-2">
                            <div className="flex items-center justify-between">
                              <div>
                                <CardTitle className="text-lg">{plan.name}</CardTitle>
                                <CardDescription>{plan.description}</CardDescription>
                              </div>
                              <div className="text-right">
                                <div className="font-bold text-lg">{plan.price}</div>
                                {plan.popular && <Badge className="bg-orange-600">Popular</Badge>}
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <ul className="text-sm space-y-1">
                              {plan.features.map((feature, index) => (
                                <li key={index} className="flex items-center space-x-2">
                                  <CheckCircle className="h-4 w-4 text-green-600" />
                                  <span>{feature}</span>
                                </li>
                              ))}
                            </ul>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="terms"
                        checked={formData.agreeToTerms}
                        onCheckedChange={(checked) => handleInputChange("agreeToTerms", checked)}
                      />
                      <Label htmlFor="terms" className="text-sm">
                        I agree to the{" "}
                        <Link href="#" className="text-orange-600 hover:underline">
                          Terms of Service
                        </Link>{" "}
                        and{" "}
                        <Link href="#" className="text-orange-600 hover:underline">
                          Privacy Policy
                        </Link>{" "}
                        *
                      </Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="marketing"
                        checked={formData.agreeToMarketing}
                        onCheckedChange={(checked) => handleInputChange("agreeToMarketing", checked)}
                      />
                      <Label htmlFor="marketing" className="text-sm">
                        I agree to receive marketing communications and updates
                      </Label>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between pt-6">
                <Button variant="outline" onClick={prevStep} disabled={step === 1}>
                  Previous
                </Button>

                {step < 4 ? (
                  <Button onClick={nextStep} disabled={!isStepValid()} className="bg-orange-600 hover:bg-orange-700">
                    Next
                  </Button>
                ) : (
                  <Button
                    onClick={handleSubmit}
                    disabled={!isStepValid() || loading}
                    className="bg-orange-600 hover:bg-orange-700"
                  >
                    {loading ? "Creating Account..." : "Create Account"}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
