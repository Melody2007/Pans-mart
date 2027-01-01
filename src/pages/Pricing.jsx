import React from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, PlusCircle, ShieldCheck, Store } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function Pricing() {
  const navigate = useNavigate();

  const includedFeatures = [
    "Unlimited textbook, lab coat, clinical equipment, and hostel listings",
    "Direct buyer-to-seller WhatsApp connections with zero commission",
    "Verified Seller badge upon admin review",
    "Seller Dashboard with monthly WhatsApp lead analytics and buyer reviews",
    "Private image storage with short-lived signed URLs",
  ];

  return (
    <div className="container max-w-3xl space-y-8 py-10">
      <div className="space-y-2 text-center">
        <Badge variant="verified">Zero-Fee Policy · Students Online Marketplace</Badge>
        <h1 className="font-heading text-3xl font-bold text-foreground">
          Free for Every Student and Lecturer
        </h1>
        <p className="mx-auto max-w-xl text-sm leading-relaxed text-muted-foreground">
          Pans Mart is a students online marketplace for the health faculty. We charge zero
          listing fees and take zero cut from your handovers.
        </p>
      </div>

      <Card className="border-border">
        <CardHeader className="border-b border-border pb-6">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <CardTitle className="text-xl">Student & Lecturer Access</CardTitle>
              <CardDescription>
                Included for all verified students and staff
              </CardDescription>
            </div>
            <div className="text-right">
              <span className="font-heading text-3xl font-bold text-foreground">₦0</span>
              <span className="ml-1 text-xs text-muted-foreground">/ forever</span>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 pt-6">
          <ul className="space-y-3 text-sm text-foreground">
            {includedFeatures.map((feat, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background/60 p-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-verified" />
              <span>Transactions happen directly between people on WhatsApp.</span>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" onClick={() => navigate("/Marketplace")}>
                <Store className="h-3.5 w-3.5 text-primary" />
                <span>Browse</span>
              </Button>
              <Button size="sm" variant="cta" onClick={() => navigate("/Sell")}>
                <PlusCircle className="h-3.5 w-3.5" />
                <span>List an Item</span>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default Pricing;
