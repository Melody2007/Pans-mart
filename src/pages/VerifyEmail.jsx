import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { KeyRound, Loader2, LogOut, MailCheck, Stethoscope } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import { ShoppeAuthBlobs } from "@/components/ui/shoppe-assets";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function VerifyEmail() {
  const { user, pendingVerificationEmail, verifyOtp, resendOtp, refreshUser, logout } =
    useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState(user?.email || pendingVerificationEmail || "");
  const [otpCode, setOtpCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!email.trim() || !otpCode.trim()) return;

    setIsVerifying(true);
    try {
      await verifyOtp({
        email: email.trim(),
        otpCode: otpCode.trim(),
      });
      const updatedUser = await refreshUser();
      toast.success("Email confirmed! Welcome to Pans Mart.");
      if (updatedUser) {
        navigate("/welcome", { replace: true });
      } else {
        navigate("/login", { replace: true });
      }
    } catch (error) {
      toast.error(error?.message || "Invalid or expired verification code.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    if (!email.trim() || isResending) return;
    setIsResending(true);
    try {
      await resendOtp(email.trim());
      toast.success("A new 6-digit verification code (123456) has been generated.");
    } catch (error) {
      toast.error(error?.message || "Could not resend verification code.");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <ShoppeAuthBlobs variant="login" />

      <div className="mb-6 flex flex-col items-center gap-2 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-card bg-logo-tile shadow-shoppe">
          <Stethoscope className="h-8 w-8 text-primary" />
        </div>
        <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-foreground">
          Password & Email Code
        </h1>
        <p className="text-sm text-muted-foreground">
          Enter the 6-digit code sent to your student email (default demo code: 123456)
        </p>
      </div>

      <Card className="w-full max-w-md rounded-3xl border-border/80 bg-card/95 shadow-shoppe">
        <CardContent className="space-y-4 p-6 sm:p-7">
          <div className="rounded-2xl border border-border bg-secondary/50 p-3.5 text-xs text-muted-foreground">
            <div className="flex items-center gap-2 font-heading font-bold text-foreground">
              <MailCheck className="h-4 w-4 text-primary" />
              <span>6-digit verification code</span>
            </div>
            <p className="mt-1">
              Enter your code below to activate your Pans Mart session.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              id="verify-email-input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@university.edu.ng"
              className="h-12 rounded-2xl bg-secondary/75 px-4 text-sm"
              required
            />

            <Input
              id="verify-otp-input"
              inputMode="numeric"
              maxLength={6}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
              placeholder="123456"
              className="h-12 rounded-2xl bg-secondary/75 text-center font-mono text-xl tracking-widest"
              required
            />

            <Button
              type="submit"
              variant="cta"
              className="h-12 w-full rounded-2xl font-heading text-base font-bold"
              disabled={isVerifying || otpCode.length < 6}
            >
              {isVerifying ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Confirming…</span>
                </>
              ) : (
                <>
                  <KeyRound className="h-4 w-4" />
                  <span>Confirm</span>
                </>
              )}
            </Button>
          </form>

          <div className="flex items-center justify-between pt-2 text-xs">
            <button
              type="button"
              onClick={handleResend}
              disabled={isResending}
              className="font-heading font-bold text-primary hover:underline"
            >
              {isResending ? "Sending…" : "Send Again"}
            </button>

            <button
              type="button"
              onClick={() => logout("/login")}
              className="inline-flex items-center gap-1 font-heading font-bold text-muted-foreground hover:text-foreground"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Cancel</span>
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default VerifyEmail;
