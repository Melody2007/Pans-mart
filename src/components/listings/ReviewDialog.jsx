import React, { useState } from "react";
import { Loader2, Star } from "lucide-react";
import { toast } from "sonner";
import { pansMart } from "@/api/pansMartClient";
import { useAuth } from "@/lib/auth-context";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function ReviewDialog({
  open,
  onOpenChange,
  sellerId,
  sellerName,
  productId = "",
  productName = "",
  inquiryId = "",
  onReviewSubmitted,
}) {
  const { user } = useAuth();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!comment.trim()) {
      toast.error("Please share a short note about your experience with the seller.");
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await pansMart.entities.Review.create({
        seller_id: sellerId || "student-seller",
        seller_name: sellerName || "Student Seller",
        buyer_name: user?.full_name || user?.email?.split("@")[0] || "Student Buyer",
        product_id: productId,
        product_name: productName,
        rating,
        comment: comment.trim(),
      });

      if (inquiryId) {
        await pansMart.entities.Inquiry.update(inquiryId, {
          reviewed: true,
          status: "purchased",
        }).catch(() => null);
      }

      toast.success("Thank you — your review has been published.");
      setComment("");
      setRating(5);
      if (onReviewSubmitted) onReviewSubmitted(created);
      onOpenChange(false);
    } catch (error) {
      toast.error(error?.message || "Could not submit review.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Leave a Buyer Review</DialogTitle>
          <DialogDescription>
            Share honest feedback for {sellerName || "this seller"}
            {productName ? ` regarding "${productName}"` : ""}.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Rating</Label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="rounded-lg p-1.5 transition-colors hover:bg-secondary"
                  aria-label={`Rate ${star} out of 5 stars`}
                >
                  <Star
                    className={cn(
                      "h-6 w-6 transition-colors",
                      star <= rating
                        ? "fill-warning text-warning"
                        : "text-muted-foreground/40"
                    )}
                  />
                </button>
              ))}
              <span className="ml-2 text-xs font-medium text-muted-foreground">
                {rating} / 5 stars
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="review-comment">Your Review</Label>
            <Textarea
              id="review-comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Was the item in the described condition? Was pickup smooth and punctual?"
              required
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" variant="cta" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Publishing…</span>
                </>
              ) : (
                <span>Publish Review</span>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default ReviewDialog;
