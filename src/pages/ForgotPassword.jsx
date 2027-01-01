import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronLeft, Loader2, Mail, MailCheck } from "lucide-react";
import { toast } from "sonner";
import { useAuth, getFriendlyFirebaseError } from "@/lib/auth-context";
import {
  GhostButton,
  PansCircleIconButton,
  PansTextField,
  PrimaryButton,
} from "@/components/shared/PansMartComponents";

export function ForgotPassword() {
  const navigate = useNavigate();
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!email.trim() || isSending) return;

    setFormError("");
    setIsSending(true);
    try {
      await resetPassword(email.trim());
      setSent(true);
      toast.success("Reset link sent if an account matches that email.");
    } catch (error) {
      if (error?.code === "auth/user-not-found") {
        setSent(true);
        toast.success("Reset link sent if an account matches that email.");
      } else {
        const friendly = getFriendlyFirebaseError(
          error,
          "Could not send the reset link."
        );
        setFormError(friendly);
        toast.error(friendly);
      }
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#2A0F19]">
      <div className="mx-auto flex min-h-screen w-full max-w-[430px] flex-col px-6 pt-5 pb-8">
        {/* 1. Top bar: back button + centred logo mark */}
        <header className="flex items-center justify-between">
          <PansCircleIconButton
            icon={ChevronLeft}
            label="Go back"
            onClick={() => navigate("/login")}
          />
          <img
            src="/assets/brand/logo-burgundy.png"
            alt="Pans Mart"
            className="h-[38px] w-auto object-contain select-none"
          />
          <div className="h-[44px] w-[44px]" aria-hidden="true" />
        </header>

        {/* 2. Illustration (forgot-lock.jpg) */}
        <div className="mt-6 flex justify-center">
          <img
            src="/assets/illustrations/forgot-lock.jpg"
            alt="Reset your password"
            className="h-[240px] w-auto object-contain select-none"
          />
        </div>

        {/* 3. Title + subtitle */}
        <div className="mt-6 text-center">
          <h1 className="font-sans text-[28px] leading-tight font-extrabold tracking-tight text-[#2A0F19]">
            {sent ? "Check your email" : "Forgot your password?"}
          </h1>
          <p className="mt-2 font-sans text-[16px] leading-relaxed font-normal text-[#5E4A52]">
            {sent ? (
              <>
                If an account exists for{" "}
                <strong className="font-semibold text-[#2A0F19]">{email}</strong>,
                we sent a password reset link.
              </>
            ) : (
              "Enter the email you signed up with and we will send you a link to reset it."
            )}
          </p>
        </div>

        {/* 4. Form or confirmation */}
        {sent ? (
          <div className="mt-8 space-y-3">
            <div className="flex items-center gap-3 rounded-[16px] border border-[#EFE3E7] bg-[#FDFBF5] p-4">
              <MailCheck className="h-5 w-5 shrink-0 text-[#660D2E]" />
              <p className="font-sans text-[14px] text-[#5E4A52]">
                Open the link in the email, or paste your reset token on the next
                screen.
              </p>
            </div>
            <PrimaryButton onClick={() => navigate("/reset-password")}>
              Enter reset token
            </PrimaryButton>
            <GhostButton
              onClick={() => {
                setSent(false);
              }}
            >
              Use a different email
            </GhostButton>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <PansTextField
              id="fp-email"
              label="Email"
              type="email"
              autoComplete="email"
              icon={Mail}
              defaultFocused
              autoFocus
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (formError) setFormError("");
              }}
              placeholder="name@email.com"
              required
            />

            <div>
              <PrimaryButton type="submit" disabled={isSending || !email.trim()}>
                {isSending ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <span>Send reset link</span>
                )}
              </PrimaryButton>
              {formError && (
                <p
                  role="alert"
                  className="mt-2.5 rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 font-sans text-[13px] font-medium text-[#B91C1C]"
                >
                  {formError}
                </p>
              )}
            </div>
          </form>
        )}

        {/* 5. Footer link */}
        <p className="mt-auto pt-10 text-center font-sans text-[16px] font-normal text-[#5E4A52]">
          Remembered it?{" "}
          <Link to="/login" className="font-bold text-[#660D2E] hover:underline">
            Back to Log In
          </Link>
        </p>
      </div>
    </div>
  );
}

export default ForgotPassword;
