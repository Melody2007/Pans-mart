import React, { useState } from "react";
import { Check, Clock, Loader2, ShieldCheck, X } from "lucide-react";
import { toast } from "sonner";
import { pansMart } from "@/api/pansMartClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function VerificationQueue({ sellers = [], onReviewed }) {
  const [processingId, setProcessingId] = useState("");

  const handleDecision = async (seller, decision) => {
    if (!seller?.id || processingId) return;
    setProcessingId(`${seller.id}:${decision}`);

    try {
      await pansMart.functions.invoke("reviewSellerVerification", {
        userId: seller.id,
        decision,
      });

      toast.success(
        decision === "approve"
          ? `Approved ${seller.full_name || seller.email} as a Verified Seller.`
          : `Returned ${seller.full_name || seller.email}'s request to unverified.`
      );
      if (onReviewed) onReviewed();
    } catch (error) {
      toast.error(error?.message || "Could not process verification decision.");
    } finally {
      setProcessingId("");
    }
  };

  return (
    <Card className="border-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Seller Verification Queue</CardTitle>
            <CardDescription>
              Review members requesting the Verified Seller badge
            </CardDescription>
          </div>
          <Badge variant="warning">
            <Clock className="h-3 w-3" />
            <span>{sellers.length} pending</span>
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {sellers.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 px-4 py-10 text-center">
            <ShieldCheck className="h-7 w-7 text-verified" />
            <p className="mt-2 text-sm font-medium text-foreground">
              Verification queue is clear
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              New seller verification requests from students will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {sellers.map((seller) => {
              const isApproving = processingId === `${seller.id}:approve`;
              const isRejecting = processingId === `${seller.id}:reject`;

              return (
                <div
                  key={seller.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-background/60 p-4 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-heading text-sm font-semibold text-foreground">
                        {seller.full_name || "Student Member"}
                      </span>
                      <Badge variant="warning">Pending Review</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{seller.email}</p>
                    <div className="flex flex-wrap gap-3 pt-1 text-xs text-muted-foreground">
                      {seller.faculty_department && (
                        <span>Department: {seller.faculty_department}</span>
                      )}
                      {seller.academic_level && <span>Level: {seller.academic_level}</span>}
                      {seller.whatsapp && <span>WhatsApp: {seller.whatsapp}</span>}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDecision(seller, "reject")}
                      disabled={Boolean(processingId)}
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      {isRejecting ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <X className="h-3.5 w-3.5" />
                      )}
                      <span>Decline</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="cta"
                      onClick={() => handleDecision(seller, "approve")}
                      disabled={Boolean(processingId)}
                    >
                      {isApproving ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Check className="h-3.5 w-3.5" />
                      )}
                      <span>Approve Badge</span>
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default VerificationQueue;
