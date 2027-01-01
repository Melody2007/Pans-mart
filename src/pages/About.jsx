import React from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  CheckCircle2,
  MessageCircle,
  PlusCircle,
  ShieldCheck,
  Store,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function About() {
  const navigate = useNavigate();

  return (
    <div className="container max-w-4xl space-y-10 py-10">
      <div className="space-y-3">
        <h1 className="font-heading text-3xl font-bold text-foreground">
          About Pans Mart
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          Pans Mart is a calm, clinical students online marketplace created for health-faculty
          students and lecturers. Each semester, essential textbooks, lab coats, dissecting kits,
          and clinical equipment sit unused on shelves after exams. Pans Mart makes it effortless
          to pass those items on to colleagues who need them next.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="border-border">
          <CardHeader>
            <BookOpen className="h-5 w-5 text-primary" />
            <CardTitle className="pt-2 text-base">Discovery Without Noise</CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-relaxed text-muted-foreground">
            Every listing is organised by faculty category and physical condition, and checked by
            an admin before appearing in the marketplace.
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader>
            <ShieldCheck className="h-5 w-5 text-verified" />
            <CardTitle className="pt-2 text-base">Student Identity & Trust</CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-relaxed text-muted-foreground">
            Every member signs in with a confirmed email, and sellers can apply for a Verified
            Seller badge backed by real buyer reviews.
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader>
            <MessageCircle className="h-5 w-5 text-primary" />
            <CardTitle className="pt-2 text-base">Direct WhatsApp Handover</CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-relaxed text-muted-foreground">
            There is no cart or checkout fee. One tap connects buyer and seller on WhatsApp to
            arrange inspection and pickup.
          </CardContent>
        </Card>
      </div>

      <Card className="border-border">
        <CardHeader>
          <CardTitle>Handover Safety Checklist</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
            <p>
              Meet in well-lit, familiar faculty locations such as the pharmacy library entrance,
              departmental foyers, or lecture halls during daytime hours.
            </p>
          </div>
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
            <p>
              Inspect textbooks, lab coats, and clinical instruments in person before completing
              payment with the seller.
            </p>
          </div>
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
            <p>
              After a handover, mark the inquiry as purchased in your Order History and leave an
              honest rating to help fellow students.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <Button variant="cta" onClick={() => navigate("/Marketplace")}>
          <Store className="h-4 w-4" />
          <span>Browse Marketplace</span>
        </Button>
        <Button variant="outline" onClick={() => navigate("/Sell")}>
          <PlusCircle className="h-4 w-4 text-primary" />
          <span>List an Item</span>
        </Button>
      </div>
    </div>
  );
}

export default About;
