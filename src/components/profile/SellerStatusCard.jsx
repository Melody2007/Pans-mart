import React, { useState } from "react";
import { CheckCircle2, Clock, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { pansMart } from "@/api/pansMartClient";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function SellerStatusCard() {
  const { user, refreshUser } = useAuth();
  const [isRequesting, setIsRequesting] = useState(false);

  const status = user?.seller_status || "unverified";

  const handleRequestVerification = async () => {
    if (isRequesting) return;
    setIsRequesting(true);

    try {
      await pansMart.functions.invoke("requestSellerVerification", {
        faculty_department: user?.faculty_department || "",
        academic_level: user?.academic_level || "",
        whatsapp: user?.whatsapp || "",
      });
      await refreshUser();
      toast.success("Verification request submitted. An admin will review your profile shortly.");
    } catch (error) {
      toast.error(
        error?.response?.data?.error ||
          error?.message ||
          "Could not submit verification request."
      );
    } finally {
      setIsRequesting(false);
    }
  };

  return (
    <Card className="border-border">
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <div>
            <CardTitle>Seller Verification Badge</CardTitle>
            <CardDescription>
              Build trust with fellow students and lecturers across the faculty
            </CardDescription>
          </div>
          {status === "verified" ? (
            <Badge variant="verified">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Verified</span>
            </Badge>
          ) : status === "pending" ? (
            <Badge variant="warning">
              <Clock className="h-3.5 w-3.5" />
              <span>Pending</span>
            </Badge>
          ) : (
            <Badge variant="secondary">Unverified</Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {status === "verified" ? (
          <div className="flex items-start gap-3 rounded-xl border border-verified/25 bg-verified/10 p-4 text-sm text-foreground">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-verified" />
            <div className="space-y-1">
              <p className="font-medium text-verified">
                Your student seller identity is verified
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Every listing you publish automatically displays the teal Verified Seller badge
                in the marketplace.
              </p>
            </div>
          </div>
        ) : status === "pending" ? (
          <div className="flex items-start gap-3 rounded-xl border border-warning/25 bg-warning/10 p-4 text-sm text-foreground">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
            <div className="space-y-1">
              <p className="font-medium text-warning">Verification under admin review</p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Your request is in the faculty admin queue. You can still create listings while
                your badge is being reviewed.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm leading-relaxed text-muted-foreground">
              Verified sellers carry a teal trust badge on all of their listings and profile. Make
              sure your full name, department, and WhatsApp number are filled in before applying.
            </p>
            <Button
              variant="cta"
              onClick={handleRequestVerification}
              disabled={isRequesting}
            >
              {isRequesting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Submitting Request…</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  <span>Request Seller Verification</span>
                </>
              )}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default SellerStatusCard;
