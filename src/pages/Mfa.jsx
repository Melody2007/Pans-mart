import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, ShieldCheck, Stethoscope } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function Mfa() {
  const { user, verifyOtp, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!code.trim()) return;

    setIsVerifying(true);
    try {
      if (user?.email) {
        await verifyOtp({ email: user.email, otpCode: code.trim() });
      }
      await refreshUser();
      toast.success("Multi-factor authentication confirmed.");
      navigate("/", { replace: true });
    } catch (error) {
      toast.error(error?.message || "Invalid authentication code.");
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
      <div className="mb-6 flex flex-col items-center gap-2 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-logo-tile shadow-xs">
          <Stethoscope className="h-6 w-6 text-primary" />
        </div>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-primary">
          Two-Step Verification
        </h1>
      </div>

      <Card className="w-full max-w-md border-border">
        <CardHeader>
          <CardTitle>Platform MFA Check</CardTitle>
          <CardDescription>
            Enter the 6-digit security code from your authenticator or email to continue.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="mfa-code">Security Code</Label>
              <Input
                id="mfa-code"
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                placeholder="123456"
                className="text-center font-mono text-lg tracking-widest"
                required
              />
            </div>

            <Button
              type="submit"
              variant="cta"
              className="w-full"
              disabled={isVerifying || code.length < 6}
            >
              {isVerifying ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Verifying…</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  <span>Verify & Continue</span>
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default Mfa;
