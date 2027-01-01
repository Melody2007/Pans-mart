import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Compass, Store } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="container flex min-h-[70vh] items-center justify-center py-12">
      <Card className="w-full max-w-md border-border">
        <CardContent className="flex flex-col items-center p-8 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-primary">
            <Compass className="h-6 w-6" />
          </div>
          <p className="mt-4 font-mono text-xs font-semibold uppercase tracking-widest text-primary">
            Error 404
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold text-foreground">
            Page Not Found
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            The page or listing you are looking for in the students online marketplace may have
            been moved or removed.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button variant="outline" onClick={() => navigate("/")}>
              <ArrowLeft className="h-4 w-4 text-primary" />
              <span>Home</span>
            </Button>
            <Button variant="cta" onClick={() => navigate("/Marketplace")}>
              <Store className="h-4 w-4" />
              <span>Go to Marketplace</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default NotFound;
