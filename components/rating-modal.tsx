"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Star, Loader2, Sparkles } from "lucide-react"
import { apiClient } from "@/lib/api-client"
import { useToast } from "@/hooks/use-toast"

interface RatingModalProps {
  isOpen: boolean
  onClose: () => void
  requestId: string
  targetUserId: string
  targetUserName: string
  targetRole: "contributor" | "receiver"
  onSubmitSuccess?: () => void
}

export function RatingModal({
  isOpen,
  onClose,
  requestId,
  targetUserId,
  targetUserName,
  targetRole,
  onSubmitSuccess,
}: RatingModalProps) {
  const [stars, setStars] = useState<number>(5)
  const [hoveredStars, setHoveredStars] = useState<number | null>(null)
  const [review, setReview] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async () => {
    if (stars < 1 || stars > 5) {
      toast({
        title: "Validation Error",
        description: "Please select a rating between 1 and 5 stars.",
        variant: "destructive",
      })
      return
    }

    setSubmitting(true)
    try {
      const payload: any = {
        requestId,
        stars,
        review,
      }

      if (targetRole === "contributor") {
        payload.contributorId = targetUserId
      } else {
        payload.receiverId = targetUserId
      }

      await apiClient.post("/ratings", payload)

      toast({
        title: "Feedback Submitted!",
        description: `Thank you for rating ${targetUserName}. Your feedback builds trust in our community!`,
      })
      
      if (onSubmitSuccess) {
        onSubmitSuccess()
      }
      onClose()
    } catch (error: any) {
      console.error("Failed to submit rating:", error)
      toast({
        title: "Submission Failed",
        description: error.response?.data?.message || "Could not submit rating feedback.",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md rounded-2xl border-2 shadow-2xl p-6 bg-background/95 backdrop-blur-md">
        <DialogHeader className="space-y-3 text-center">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center border border-amber-200">
            <Sparkles className="h-6 w-6 text-amber-500 fill-amber-100" />
          </div>
          <DialogTitle className="text-2xl font-bold font-heading">
            Rate your Experience
          </DialogTitle>
          <DialogDescription className="text-muted-foreground text-sm">
            How was your transaction handover with <span className="font-bold text-foreground">{targetUserName}</span>?
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center justify-center my-6 space-y-4">
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((star) => {
              const active = hoveredStars !== null ? star <= hoveredStars : star <= stars
              return (
                <button
                  key={star}
                  type="button"
                  onClick={() => setStars(star)}
                  onMouseEnter={() => setHoveredStars(star)}
                  onMouseLeave={() => setHoveredStars(null)}
                  className="p-1 transition-transform active:scale-90 duration-150 focus:outline-none"
                >
                  <Star
                    className={`h-9 w-9 stroke-2 transition-colors duration-200 ${
                      active
                        ? "text-amber-400 fill-amber-400 drop-shadow-[0_2px_8px_rgba(251,191,36,0.3)]"
                        : "text-muted-foreground/30 hover:text-amber-200"
                    }`}
                  />
                </button>
              )
            })}
          </div>
          <span className="text-sm font-semibold uppercase tracking-wider text-amber-600 bg-amber-50 px-3 py-1 rounded-full">
            {stars === 5 ? "Excellent!" : stars === 4 ? "Very Good" : stars === 3 ? "Good" : stars === 2 ? "Fair" : "Poor"}
          </span>
        </div>

        <div className="space-y-2">
          <label htmlFor="review" className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
            Review Comments (Optional)
          </label>
          <Textarea
            id="review"
            placeholder="Share details of your experience to help other members..."
            value={review}
            onChange={(e) => setReview(e.target.value)}
            className="min-h-[100px] rounded-xl border-2 resize-none focus-visible:ring-primary"
          />
        </div>

        <DialogFooter className="mt-6 flex flex-row gap-2 sm:justify-between w-full">
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            disabled={submitting}
            className="flex-1 rounded-xl"
          >
            Skip
          </Button>
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="flex-1 rounded-xl shadow-lg shadow-primary/20"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Submitting...
              </>
            ) : (
              "Submit Review"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
