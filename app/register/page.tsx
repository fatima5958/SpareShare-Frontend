"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Heart, ArrowLeft, Loader2, Package, Search, Building2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuth } from "@/context/AuthContext"

export default function RegisterPage() {
  const router = useRouter()
  const { register } = useAuth()
  const searchParams = useSearchParams()
  const initialRole = searchParams.get("role") as "contributor" | "receiver" | null

  const [step, setStep] = useState(initialRole ? 2 : 1)
  const [role, setRole] = useState<"contributor" | "receiver" | null>(initialRole)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // Form states
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [email, setEmail] = useState("")
  const [org, setOrg] = useState("")
  const [locationName, setLocationName] = useState("")
  const [password, setPassword] = useState("")

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const res = await register({
        fullName: `${firstName} ${lastName}`,
        email,
        phone: "+92 300 1234567", // Default phone for university FYP sandbox
        password,
        role: role!,
        address: locationName,
        city: locationName.split(",")[0].trim(),
      })
      if (res && res.success && res.data?.verificationRequired) {
        router.push(`/verify-email?email=${encodeURIComponent(email)}`)
      }
    } catch (err: any) {
      setError(err.message || "Registration failed. Please try again.")
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-muted/30">
      <div className="container mx-auto px-4 py-8">
        <button
          onClick={step === 2 && !initialRole ? () => setStep(1) : () => router.push("/")}
          className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary mb-8 transition-colors bg-transparent border-none cursor-pointer"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          {step === 1 ? "Back to Home" : "Back to Role Selection"}
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 pb-20">
        <Card className="w-full max-w-xl border-2 shadow-xl rounded-2xl overflow-hidden">
          <div className="bg-primary h-2" />
          <CardHeader className="space-y-4 text-center pb-8 pt-8">
            <div className="flex justify-center">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                <Heart className="h-6 w-6 text-primary" fill="currentColor" />
              </div>
            </div>
            <div className="space-y-2">
              <CardTitle className="text-3xl font-bold font-heading">
                {step === 1 ? "Choose Your Role" : `Register as a ${role}`}
              </CardTitle>
              <CardDescription className="text-base">
                {step === 1
                  ? "Select how you would like to use the SpareShare platform."
                  : "Fill in your details to create your impact account."}
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent className="px-8 pb-8">
            {error && (
              <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg text-center font-medium mb-6 border border-red-200">
                {error}
              </div>
            )}

            {step === 1 ? (
              <div className="grid md:grid-cols-2 gap-6">
                <button
                  onClick={() => {
                    setRole("contributor")
                    setStep(2)
                  }}
                  className={cn(
                    "flex flex-col items-center text-center p-8 rounded-2xl border-2 transition-all group hover:border-primary hover:bg-primary/5",
                    role === "contributor" ? "border-primary bg-primary/5" : "border-muted",
                  )}
                >
                  <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110">
                    <Package className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">Contributor</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    I have surplus food or items that I want to donate to the community.
                  </p>
                </button>

                <button
                  onClick={() => {
                    setRole("receiver")
                    setStep(2)
                  }}
                  className={cn(
                    "flex flex-col items-center text-center p-8 rounded-2xl border-2 transition-all group hover:border-accent hover:bg-accent/5",
                    role === "receiver" ? "border-accent bg-accent/5" : "border-muted",
                  )}
                >
                  <div className="w-16 h-16 bg-accent/20 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110">
                    <Search className="h-8 w-8 text-accent-foreground" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">Receiver</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    I am an NGO or individual looking for surplus items for myself or others.
                  </p>
                </button>
              </div>
            ) : (
              <form onSubmit={handleRegister} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      id="firstName"
                      placeholder="John"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="rounded-lg h-11"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      placeholder="Doe"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="rounded-lg h-11"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="name@example.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="rounded-lg h-11"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="org">Organization (Optional)</Label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="org"
                      placeholder="NGO or Business Name"
                      value={org}
                      onChange={(e) => setOrg(e.target.value)}
                      className="pl-10 rounded-lg h-11"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">General Location / City</Label>
                  <Input
                    id="location"
                    placeholder="e.g. Sandton, Johannesburg"
                    required
                    value={locationName}
                    onChange={(e) => setLocationName(e.target.value)}
                    className="rounded-lg h-11"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Create Password</Label>
                  <Input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="rounded-lg h-11"
                  />
                </div>

                <div className="flex items-start space-x-2 pt-2">
                  <input
                    type="checkbox"
                    id="terms"
                    required
                    className="mt-1 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                  />
                  <Label htmlFor="terms" className="text-sm text-muted-foreground leading-snug">
                    I agree to the{" "}
                    <Link href="#" className="text-primary font-medium hover:underline">
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link href="#" className="text-primary font-medium hover:underline">
                      Privacy Policy
                    </Link>
                    .
                  </Label>
                </div>

                <Button
                  type="submit"
                  className="w-full h-12 text-base font-bold rounded-lg shadow-lg shadow-primary/10"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating account...
                    </>
                  ) : (
                    "Complete Registration"
                  )}
                </Button>
              </form>
            )}
          </CardContent>

          <CardFooter className="bg-muted/50 border-t flex justify-center py-6 px-8">
            <p className="text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link href="/login" className="text-primary font-bold hover:underline">
                Log in here
              </Link>
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}
