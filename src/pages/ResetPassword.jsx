import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, KeyRound, Loader2, Stethoscope } from "lucide-react";
import { toast } from "sonner";
import { pansMart } from "@/api/pansMartClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [resetToken, setResetToken] = useState(
    searchParams.get("token") || searchParams.get("resetToken") || ""
  );
  const [newPassword, setNewPassword] = useState("");
  const [isResetting, setIsResetting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters long.");
      return;
    }

    setIsResetting(true);
    try {
      await pansMart.auth.resetPassword({
        token: resetToken.trim(),
        newPassword,
      });
      toast.success("Password updated! You can now sign in with your new password.");
      navigate("/login", { replace: true });
    } catch (error) {
      toast.error(error?.message || "Invalid or expired reset token.");
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
      <div className="mb-6 flex flex-col items-center gap-2 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-logo-tile shadow-xs">
          <Stethoscope className="h-6 w-6 text-primary" />
        </div>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-primary">
          Set New Password
        </h1>
      </div>

      <Card className="w-full max-w-md border-border">
        <CardHeader>
          <CardTitle>Reset Password</CardTitle>
          <CardDescription>
            Enter the reset token from your email and choose a new password.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="rp-token">Reset Token</Label>
              <Input
                id="rp-token"
                value={resetToken}
                onChange={(e) => setResetToken(e.target.value)}
                placeholder="Paste reset token from your email"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="rp-password">New Password (minimum 8 characters)</Label>
              <Input
                id="rp-password"
                type="password"
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>

            <Button type="submit" variant="cta" className="w-full" disabled={isResetting}>
              {isResetting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Updating Password…</span>
                </>
              ) : (
                <>
                  <KeyRound className="h-4 w-4" />
                  <span>Save New Password</span>
                </>
              )}
            </Button>
          </form>

          <div className="pt-2 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Return to Sign In</span>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default ResetPassword;
