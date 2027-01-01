import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  MailCheck,
} from "lucide-react";
import { toast } from "sonner";
import { getFriendlyFirebaseError, useAuth } from "@/lib/auth-context";
import {
  PansCircleIconButton,
  PansTextField,
  PrimaryButton,
} from "@/components/shared/PansMartComponents";

export function Login() {
  const {
    login,
    verifyOtp,
    resendOtp,
    resendVerification,
    loginWithGoogle,
    savePendingEmail,
  } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = location.state?.returnTo || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [needsOtpInline, setNeedsOtpInline] = useState(false);
  const [needsEmailVerification, setNeedsEmailVerification] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [formError, setFormError] = useState("");

  const handleLoginSubmit = async (event) => {
    event.preventDefault();
    if (!email.trim() || !password) return;

    setFormError("");
    setNeedsEmailVerification(false);
    setIsSubmitting(true);
    try {
      const loggedInUser = await login(email.trim(), password);
      if (loggedInUser && loggedInUser.is_verified === false) {
        savePendingEmail(email.trim());
        setNeedsEmailVerification(true);
        setFormError("Verify your email before logging in.");
        toast.info("Please verify your email before logging in.");
        return;
      }

      toast.success("Welcome back to Pans Mart.");
      navigate(returnTo, { replace: true });
    } catch (error) {
      const code = error?.code;
      const msg = (error?.message || "").toLowerCase();

      if (code === "auth/email-not-verified") {
        setNeedsEmailVerification(true);
        setFormError("Verify your email before logging in.");
        toast.error("Verify your email before logging in.");
      } else if (code === "EMAIL_NOT_VERIFIED" || msg.includes("verif") || msg.includes("otp")) {
        savePendingEmail(email.trim());
        setNeedsOtpInline(true);
        toast.info(
          "Your email is not yet confirmed. Enter your 6-digit verification code below (123456)."
        );
      } else {
        const friendly = getFriendlyFirebaseError(error, "Invalid email or password.");
        setFormError(friendly);
        toast.error(friendly);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendVerificationEmail = async () => {
    if (!email.trim() || isResending) return;
    setIsResending(true);
    try {
      await resendVerification(email.trim(), password);
      toast.success("Verification email resent. Please check your inbox.");
    } catch (error) {
      const friendly = getFriendlyFirebaseError(
        error,
        "Could not resend verification email."
      );
      setFormError(friendly);
      toast.error(friendly);
    } finally {
      setIsResending(false);
    }
  };

  const handleInlineOtpVerify = async (event) => {
    event.preventDefault();
    if (!otpCode.trim()) return;

    setIsSubmitting(true);
    try {
      await verifyOtp({
        email: email.trim(),
        otpCode: otpCode.trim(),
      });

      const loggedInUser = await login(email.trim(), password);
      savePendingEmail("");
      toast.success("Email verified! Welcome to Pans Mart.");

      if (loggedInUser && !loggedInUser.welcome_email_sent) {
        navigate("/welcome", { replace: true });
      } else {
        navigate(returnTo, { replace: true });
      }
    } catch (error) {
      toast.error(error?.message || "Invalid or expired verification code.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendCode = async () => {
    if (!email.trim() || isResending) return;
    setIsResending(true);
    try {
      await resendOtp(email.trim());
      toast.success("A fresh 6-digit verification code (123456) has been generated.");
    } catch (error) {
      toast.error(error?.message || "Could not resend verification code.");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#2A0F19]">
      <div className="mx-auto flex min-h-screen w-full max-w-[430px] flex-col justify-between px-6 pt-5 pb-8">
        <div>
          {/* 1. Top Bar: Back Button + Centered Burgundy Logo Mark */}
          <header className="flex items-center justify-between">
            <PansCircleIconButton
              icon={ChevronLeft}
              label="Go back"
              onClick={() => {
                if (needsOtpInline) {
                  setNeedsOtpInline(false);
                } else {
                  navigate("/welcome");
                }
              }}
            />
            <img
              src="/assets/brand/logo-burgundy.png"
              alt="Pans Mart"
              className="h-[38px] w-auto object-contain select-none"
            />
            <div className="h-[44px] w-[44px]" aria-hidden="true" />
          </header>

          {/* 2. Illustration (/assets/illustrations/login-pair.jpg) */}
          <div className="mt-4 flex justify-center">
            <img
              src="/assets/illustrations/login-pair.jpg"
              alt="Welcome back"
              className="h-[190px] w-auto object-contain select-none"
            />
          </div>

          {/* 3. Title & Subtitle */}
          <div className="mt-3 text-center">
            <h1 className="font-sans text-[28px] leading-tight font-extrabold tracking-tight text-[#2A0F19]">
              {needsOtpInline ? "Verify your email" : "Welcome back"}
            </h1>
            <p className="mt-1.5 font-sans text-[15px] font-normal text-[#5E4A52]">
              {needsOtpInline
                ? `Enter the 6-digit code sent to ${email}`
                : "Enter your details to access your account."}
            </p>
          </div>

          {/* 4. Login Form / Inline OTP Form */}
          {!needsOtpInline ? (
            <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
              <PansTextField
                id="login-email"
                label="Email"
                type="email"
                autoComplete="email"
                icon={Mail}
                defaultFocused={true}
                autoFocus
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (formError) setFormError("");
                }}
                placeholder="name@email.com"
                required
              />

              <PansTextField
                id="login-password"
                label="Password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                icon={Lock}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (formError) setFormError("");
                }}
                placeholder="Enter your password"
                required
                trailing={
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="flex h-8 w-8 items-center justify-center text-[#5E4A52] transition-colors hover:text-[#2A0F19]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" strokeWidth={2} />
                    ) : (
                      <Eye className="h-5 w-5" strokeWidth={2} />
                    )}
                  </button>
                }
              />

              <div className="flex justify-end pt-0.5">
                <Link
                  to="/forgot-password"
                  className="font-sans text-[15px] font-bold text-[#660D2E] transition-opacity hover:opacity-85"
                >
                  Forgot password?
                </Link>
              </div>

              <div className="pt-1">
                <PrimaryButton type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      <span>Logging in...</span>
                    </>
                  ) : (
                    <span>Log In</span>
                  )}
                </PrimaryButton>
                {formError && (
                  <div
                    role="alert"
                    className="mt-2.5 rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 font-sans text-[13px] font-medium text-[#B91C1C]"
                  >
                    <p>{formError}</p>
                    {needsEmailVerification && (
                      <button
                        type="button"
                        onClick={handleResendVerificationEmail}
                        disabled={isResending}
                        className="mt-1.5 font-bold text-[#660D2E] underline underline-offset-2 hover:opacity-85 disabled:opacity-60"
                      >
                        {isResending
                          ? "Resending verification email..."
                          : "Resend verification email"}
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* OR Divider */}
              <div className="flex items-center gap-4 py-2">
                <div className="h-px flex-1 bg-[#E4D6DB]" />
                <span className="font-sans text-[13px] font-bold tracking-wide text-[#5E4A52] uppercase">
                  OR
                </span>
                <div className="h-px flex-1 bg-[#E4D6DB]" />
              </div>

              {/* Continue with Google (with official 4-colour Google mark) */}
              <button
                type="button"
                onClick={() => loginWithGoogle(returnTo)}
                className="inline-flex h-[56px] w-full items-center justify-center gap-3 rounded-[16px] border border-[#D9C9CF] bg-white px-6 font-sans text-[16px] font-bold text-[#2A0F19] transition-colors hover:border-[#660D2E]/50 active:scale-[0.99]"
              >
                <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.13-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96Z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleInlineOtpVerify} className="mt-6 space-y-4">
              <div className="rounded-[16px] border border-[#EFE3E7] bg-[#FDFBF5] p-4 font-sans text-[13px] text-[#5E4A52]">
                <div className="flex items-center gap-2 font-bold text-[#2A0F19]">
                  <MailCheck className="h-4 w-4 text-[#660D2E]" />
                  <span>Enter 6-Digit Code</span>
                </div>
                <p className="mt-1">
                  Enter the verification code sent to{" "}
                  <strong className="text-[#2A0F19]">{email}</strong> (demo code:{" "}
                  <code className="font-mono font-bold text-[#660D2E]">123456</code>).
                </p>
              </div>

              <PansTextField
                id="inline-otp"
                label="Verification Code"
                icon={KeyRound}
                inputMode="numeric"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                placeholder="123456"
                required
              />

              <PrimaryButton
                type="submit"
                disabled={isSubmitting || otpCode.length < 6}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <span>Confirm & Log In</span>
                )}
              </PrimaryButton>

              <div className="flex items-center justify-between pt-1 font-sans text-[14px]">
                <button
                  type="button"
                  onClick={() => setNeedsOtpInline(false)}
                  className="font-bold text-[#5E4A52] hover:text-[#2A0F19]"
                >
                  Back to Login
                </button>
                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={isResending}
                  className="font-bold text-[#660D2E] hover:underline"
                >
                  {isResending ? "Sending..." : "Resend code"}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* 5. Bottom Sign Up Prompt */}
        <p className="pt-8 text-center font-sans text-[15px] font-normal text-[#5E4A52]">
          New to Pans Mart?{" "}
          <Link
            to="/register"
            className="font-bold text-[#660D2E] hover:underline"
          >
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
