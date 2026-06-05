"use client"

import React, { useState, useEffect, useRef, Suspense } from "react"
import Link from "next/link"
import { useSearchParams, useRouter } from "next/navigation"
import { Outfit } from "next/font/google"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Heart, ArrowLeft, Loader2, Mail, CheckCircle2, AlertCircle } from "lucide-react"
import { useAuth } from "@/context/AuthContext"

const outfit = Outfit({ subsets: ["latin"] })

function VerifyEmailForm() {
  const router = useRouter()
  const { verifyEmail, resendVerification } = useAuth()
  const searchParams = useSearchParams()
  const email = searchParams.get("email") || ""

  const [code, setCode] = useState<string[]>(Array(6).fill(""))
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [error, setError] = useState("")
  const [successMsg, setSuccessMsg] = useState("")
  const [countdown, setCountdown] = useState(60)
  const [canResend, setCanResend] = useState(false)

  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  // Countdown timer logic
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
      return () => clearTimeout(timer)
    } else {
      setCanResend(true)
    }
  }, [countdown])

  // Automatically submit code when all 6 digits are filled
  useEffect(() => {
    const fullCode = code.join("")
    if (fullCode.length === 6) {
      handleSubmit(fullCode)
    }
  }, [code])

  const handleChange = (element: HTMLInputElement, index: number) => {
    const value = element.value.replace(/[^0-9]/g, "")
    if (!value) {
      const newCode = [...code]
      newCode[index] = ""
      setCode(newCode)
      return
    }

    const newCode = [...code]
    if (value.length > 1) {
      const parsed = value.substring(0, 6).split("")
      for (let i = 0; i < 6; i++) {
        if (index + i < 6) {
          newCode[index + i] = parsed[i] || ""
        }
      }
      setCode(newCode)
      const targetFocus = Math.min(index + value.length - 1, 5)
      inputRefs.current[targetFocus]?.focus()
      return
    }

    newCode[index] = value
    setCode(newCode)

    if (index < 5) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === "Backspace") {
      if (!code[index] && index > 0) {
        const newCode = [...code]
        newCode[index - 1] = ""
        setCode(newCode)
        inputRefs.current[index - 1]?.focus()
      } else {
        const newCode = [...code]
        newCode[index] = ""
        setCode(newCode)
      }
    }
  }

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const pastedData = e.clipboardData.getData("text").replace(/[^0-9]/g, "").substring(0, 6)
    if (pastedData) {
      const newCode = [...code]
      for (let i = 0; i < 6; i++) {
        newCode[i] = pastedData[i] || ""
      }
      setCode(newCode)
      const focusIndex = Math.min(pastedData.length - 1, 5)
      inputRefs.current[focusIndex]?.focus()
    }
  }

  const handleSubmit = async (codeString?: string) => {
    const finalCode = codeString || code.join("")
    if (finalCode.length !== 6) {
      setError("Please enter all 6 digits.")
      return
    }

    setLoading(true)
    setError("")
    setSuccessMsg("")

    try {
      await verifyEmail(email, finalCode)
      // Successful verification automatically logs in and redirects in AuthContext
    } catch (err: any) {
      setError(err.message || "Invalid or expired verification code.")
      setLoading(false)
    }
  }

  const handleResend = async () => {
    if (!canResend) return

    setResending(true)
    setError("")
    setSuccessMsg("")

    try {
      await resendVerification(email)
      setSuccessMsg("Verification code successfully resent!")
      setCountdown(60)
      setCanResend(false)
      // Reset inputs
      setCode(Array(6).fill(""))
      inputRefs.current[0]?.focus()
    } catch (err: any) {
      setError(err.message || "Failed to resend code. Please try again.")
    } finally {
      setResending(false)
    }
  }

  return (
    <div className={`relative min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-emerald-50/50 via-neutral-50 to-emerald-100/30 dark:from-zinc-950 dark:via-zinc-900 dark:to-emerald-950/20 overflow-hidden ${outfit.className}`}>
      {/* Decorative Aura Blobs */}
      <div className="absolute top-10 left-10 w-72 h-72 bg-primary/10 rounded-full filter blur-3xl opacity-70 animate-pulse pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-accent/20 rounded-full filter blur-3xl opacity-70 animate-pulse pointer-events-none" />
      
      <div className="w-full max-w-md z-10">
        <Link
          href="/login"
          className="inline-flex items-center text-sm font-semibold text-muted-foreground hover:text-primary mb-6 transition-all duration-300 transform hover:-translate-x-1"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Login
        </Link>

        <Card className="w-full border border-white/40 dark:border-zinc-800/40 shadow-2xl rounded-3xl overflow-hidden bg-white/70 dark:bg-zinc-900/70 backdrop-blur-xl transition-all duration-300">
          <div className="bg-gradient-to-r from-primary to-accent h-2 w-full" />
          
          <CardHeader className="space-y-4 text-center pb-6 pt-8">
            <div className="flex justify-center">
              <div className="w-14 h-14 bg-primary/10 dark:bg-primary/20 rounded-2xl flex items-center justify-center shadow-inner">
                <Mail className="h-7 w-7 text-primary" />
              </div>
            </div>
            <div className="space-y-2">
              <CardTitle className="text-3xl font-extrabold tracking-tight">Verify Your Email</CardTitle>
              <CardDescription className="text-base text-muted-foreground">
                We've sent a 6-digit verification code to
                <span className="block font-semibold text-foreground mt-1 break-all">{email || "your email"}</span>
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {error && (
              <div className="flex items-center gap-2 bg-destructive/10 text-destructive text-sm p-4 rounded-xl font-medium border border-destructive/20 animate-in fade-in slide-in-from-top-1 duration-200">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            {successMsg && (
              <div className="flex items-center gap-2 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-sm p-4 rounded-xl font-medium border border-emerald-500/20 animate-in fade-in slide-in-from-top-1 duration-200">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <p>{successMsg}</p>
              </div>
            )}

            <div className="space-y-4">
              <label className="text-sm font-semibold text-center block text-muted-foreground uppercase tracking-wider">
                Enter 6-Digit Code
              </label>
              
              <div className="flex justify-between gap-2 md:gap-3" onPaste={handlePaste}>
                {code.map((num, idx) => (
                  <input
                    key={idx}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={1}
                    value={num}
                    onChange={(e) => handleChange(e.target, idx)}
                    onKeyDown={(e) => handleKeyDown(e, idx)}
                    ref={(el) => {
                      inputRefs.current[idx] = el
                    }}
                    disabled={loading}
                    className="w-12 h-14 md:w-14 md:h-16 text-center text-2xl font-bold rounded-xl border border-input bg-background/50 focus:bg-background focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all duration-200 disabled:opacity-50"
                  />
                ))}
              </div>
            </div>

            <Button
              onClick={() => handleSubmit()}
              className="w-full h-12 text-base font-bold rounded-xl bg-gradient-to-r from-primary to-accent hover:opacity-95 shadow-lg shadow-primary/20 transition-all duration-300 disabled:opacity-50"
              disabled={loading || code.some(digit => digit === "")}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Verifying code...
                </>
              ) : (
                "Verify Account"
              )}
            </Button>
          </CardContent>

          <CardFooter className="flex flex-col items-center pb-8 pt-2">
            <div className="text-sm text-muted-foreground flex flex-col items-center gap-2">
              <span>Didn't receive the code?</span>
              {canResend ? (
                <button
                  onClick={handleResend}
                  disabled={resending}
                  className="text-primary font-bold hover:underline inline-flex items-center gap-1.5 focus:outline-none transition-all disabled:opacity-50"
                >
                  {resending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    "Resend Verification Code"
                  )}
                </button>
              ) : (
                <span className="font-semibold text-primary/80">
                  Resend code in <span className="font-bold tabular-nums">{countdown}s</span>
                </span>
              )}
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-teal-50 to-beige-50 dark:from-zinc-950 dark:to-zinc-900">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      }
    >
      <VerifyEmailForm />
    </Suspense>
  )
}
