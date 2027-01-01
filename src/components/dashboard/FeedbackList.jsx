import React from "react";
import { MessageSquareQuote, Star } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function FeedbackList({
  reviews = [],
  title = "Buyer Feedback",
  description = "Recent ratings and comments from student buyers",
}) {
  return (
    <Card className="border-border">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {reviews.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 px-4 py-10 text-center">
            <MessageSquareQuote className="h-7 w-7 text-primary/60" />
            <p className="mt-2 text-sm font-medium text-foreground">No buyer reviews yet</p>
            <p className="mt-1 max-w-xs text-xs text-muted-foreground">
              Once buyers complete a handover and leave feedback, their ratings will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-xl border border-border bg-background/60 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-heading text-sm font-semibold text-foreground">
                      {rev.buyer_name || "Student Buyer"}
                    </span>
                    {rev.product_name && (
                      <span className="text-xs text-muted-foreground">
                        · {rev.product_name}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-3.5 w-3.5 ${
                            star <= (rev.rating || 5)
                              ? "fill-warning text-warning"
                              : "text-muted-foreground/30"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(rev.created_date)}
                    </span>
                  </div>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {rev.comment}
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default FeedbackList;
