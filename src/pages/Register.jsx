import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Check,
  ChevronLeft,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  MailCheck,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { getFriendlyFirebaseError, useAuth } from "@/lib/auth-context";
import {
  PansCircleIconButton,
  PansTextField,
  PrimaryButton,
} from "@/components/shared/PansMartComponents";

const LEVEL_OPTIONS = [
  { value: "", label: "Select" },
  { value: "100L", label: "100 Level" },
  { value: "200L", label: "200 Level" },
  { value: "300L", label: "300 Level" },
  { value: "400L", label: "400 Level" },
  { value: "500L", label: "500 Level" },
  { value: "500L Pharm.D", label: "500L Pharm.D" },
  { value: "600L Pharm.D", label: "600L Pharm.D" },
  { value: "Lecturer", label: "Lecturer" },
];

export function Register() {
  const {
    register,
    verifyOtp,
    resendOtp,
    resendVerification,
    login,
    loginWithGoogle,
    updateProfile,
  } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [faculty, setFaculty] = useState("Pharmacy");
  const [level, setLevel] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreedTerms, setAgreedTerms] = useState(false);

  const [otpCode, setOtpCode] = useState("");
  const [step, setStep] = useState("register"); // "register" | "otp" | "check-email"
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const handleRegisterSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    if (!fullName.trim() || !email.trim()) {
      const msg = "Please enter your full name and email.";
      setFormError(msg);
      toast.error(msg);
      return;
    }
    if (password.length < 8) {
      const msg = "Password must be at least 8 characters.";
      setFormError(msg);
      toast.error(msg);
      return;
    }
    if (!agreedTerms) {
      const msg = "Please agree to the Terms of Service and Privacy Policy.";
      setFormError(msg);
      toast.error(msg);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await register({
        email: email.trim(),
        password,
        full_name: fullName.trim(),
        faculty_department: faculty.trim() || "Faculty of Pharmacy",
        academic_level: level,
      });

      if (result?.firebaseVerificationPending) {
        setStep("check-email");
        toast.success("Account created! Check your email to verify your account.");
        return;
      }

      setStep("otp");
      toast.success(
        "Account created! Enter your 6-digit verification code (123456 in local mode)."
      );
    } catch (error) {
      const friendly = getFriendlyFirebaseError(
        error,
        "Registration failed. Please check your details."
      );
      setFormError(friendly);
      toast.error(friendly);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (event) => {
    event.preventDefault();
    if (!otpCode.trim()) return;

    setIsSubmitting(true);
    try {
      await verifyOtp({
        email: email.trim(),
        otpCode: otpCode.trim(),
      });

      await login(email.trim(), password);
      await updateProfile({
        full_name: fullName.trim(),
        faculty_department: faculty.trim() || "Faculty of Pharmacy",
        academic_level: level,
      }).catch(() => null);

      toast.success("Email confirmed! Welcome to Pans Mart.");
      navigate("/", { replace: true });
    } catch (error) {
      toast.error(error?.message || "Invalid or expired 6-digit code.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!email.trim() || isResending) return;
    setIsResending(true);
    try {
      await resendOtp(email.trim());
      toast.success(
        "A new 6-digit verification code (123456) has been generated."
      );
    } catch (error) {
      toast.error(error?.message || "Could not resend verification code.");
    } finally {
      setIsResending(false);
    }
  };

  const handleResendFirebaseVerification = async () => {
    if (!email.trim() || isResending) return;
    setIsResending(true);
    try {
      await resendVerification(email.trim(), password);
      toast.success("Verification email resent. Please check your inbox.");
    } catch (error) {
      toast.error(
        getFriendlyFirebaseError(error, "Could not resend verification email.")
      );
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#2A0F19]">
      <div className="mx-auto flex min-h-screen w-full max-w-[430px] flex-col justify-between px-6 pt-5 pb-8">
        <div>
          {/* 1. Top Bar: Back Button + Centered Logo Mark */}
          <header className="flex items-center justify-between">
            <PansCircleIconButton
              icon={ChevronLeft}
              label="Go back"
              onClick={() => {
                if (step === "otp" || step === "check-email") {
                  setStep("register");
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

          {/* 2. Illustration (/assets/illustrations/dashboard-highfive.jpg) */}
          <div className="mt-3 flex justify-center">
            <img
              src="/assets/illustrations/dashboard-highfive.jpg"
              alt="Create your account"
              className="h-[116px] w-auto object-contain select-none"
            />
          </div>

          {/* 3. Title & Subtitle */}
          <div className="mt-2 text-center">
            <h1 className="font-sans text-[28px] leading-tight font-extrabold tracking-tight text-[#2A0F19]">
              {step === "check-email"
                ? "Check your email"
                : step === "otp"
                  ? "Verify your email"
                  : "Create your account"}
            </h1>
            <p className="mt-1 font-sans text-[15px] font-normal text-[#5E4A52]">
              {step === "check-email"
                ? `We sent a verification link to ${email}.`
                : step === "otp"
                  ? `Enter the 6-digit code sent to ${email}`
                  : "Join your faculty's marketplace."}
            </p>
          </div>

          {/* 4. Sign Up Form / Inline OTP Form */}
          {step === "register" ? (
            <form onSubmit={handleRegisterSubmit} className="mt-5 space-y-3.5">
              <PansTextField
                id="reg-name"
                label="Full name"
                type="text"
                autoComplete="name"
                icon={User}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                required
              />

              <PansTextField
                id="reg-email"
                label="Email"
                type="email"
                autoComplete="email"
                icon={Mail}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@email.com"
                required
              />

              {/* Faculty & Level */}
              <div className="grid grid-cols-12 gap-3">
                <div className="col-span-7">
                  <label
                    htmlFor="reg-faculty"
                    className="block font-sans text-[15px] font-bold text-[#2A0F19]"
                  >
                    Faculty
                  </label>
                  <input
                    id="reg-faculty"
                    type="text"
                    value={faculty}
                    onChange={(e) => setFaculty(e.target.value)}
                    placeholder="Pharmacy"
                    className="mt-2 h-[52px] w-full rounded-[15px] border border-[#EFE3E7] bg-[#F4ECEF] px-4 font-sans text-[15px] text-[#5E4A52] focus:border-[2px] focus:border-[#660D2E] focus:bg-white focus:text-[#2A0F19] focus:outline-none"
                  />
                </div>

                <div className="col-span-5">
                  <label
                    htmlFor="reg-level"
                    className="block font-sans text-[15px] font-bold text-[#2A0F19]"
                  >
                    Level
                  </label>
                  <select
                    id="reg-level"
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    className="mt-2 h-[52px] w-full rounded-[15px] border-[1.5px] border-[#B9A5AD] bg-white px-3 font-sans text-[15px] text-[#2A0F19] focus:border-[2px] focus:border-[#660D2E] focus:outline-none"
                  >
                    {LEVEL_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <PansTextField
                  id="reg-password"
                  label="Password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  icon={Lock}
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a password"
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
                <p className="mt-1.5 font-sans text-[12px] text-[#6B5A60]">
                  Use at least 8 characters.
                </p>
              </div>

              {/* Terms Checkbox */}
              <label className="flex cursor-pointer items-start gap-3 pt-0.5">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={agreedTerms}
                  onClick={() => setAgreedTerms((prev) => !prev)}
                  className={`mt-0.5 flex h-[20px] w-[20px] shrink-0 items-center justify-center rounded-[5px] border-[1.5px] transition-colors ${
                    agreedTerms
                      ? "border-[#660D2E] bg-[#660D2E] text-white"
                      : "border-[#8C7A82] bg-white"
                  }`}
                >
                  {agreedTerms && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                </button>
                <span className="font-sans text-[14px] leading-snug text-[#2A0F19]">
                  I agree to the{" "}
                  <button
                    type="button"
                    onClick={() => navigate("/terms")}
                    className="font-medium text-[#660D2E] underline underline-offset-2"
                  >
                    Terms of Service
                  </button>{" "}
                  and{" "}
                  <button
                    type="button"
                    onClick={() => navigate("/privacy")}
                    className="font-medium text-[#660D2E] underline underline-offset-2"
                  >
                    Privacy Policy
                  </button>
                  .
                </span>
              </label>

              <div className="pt-1">
                <PrimaryButton type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      <span>Creating account...</span>
                    </>
                  ) : (
                    <span>Create account</span>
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

              {/* OR Divider */}
              <div className="flex items-center gap-4 py-1.5">
                <div className="h-px flex-1 bg-[#E4D6DB]" />
                <span className="font-sans text-[13px] font-bold tracking-wide text-[#5E4A52] uppercase">
                  OR
                </span>
                <div className="h-px flex-1 bg-[#E4D6DB]" />
              </div>

              {/* Continue with Google */}
              <button
                type="button"
                onClick={() => loginWithGoogle("/")}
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
          ) : step === "check-email" ? (
            <div className="mt-6 space-y-4">
              <div className="rounded-[16px] border border-[#EFE3E7] bg-[#FDFBF5] p-4 font-sans text-[14px] text-[#5E4A52]">
                <div className="flex items-center gap-2 font-bold text-[#2A0F19]">
                  <MailCheck className="h-5 w-5 text-[#660D2E]" />
                  <span>Check your email</span>
                </div>
                <p className="mt-1.5 leading-relaxed">
                  Open the verification link we sent to{" "}
                  <strong className="text-[#2A0F19]">{email}</strong>, then come
                  back here to log in.
                </p>
              </div>

              <PrimaryButton type="button" onClick={() => navigate("/login")}>
                <span>Go to Log In</span>
              </PrimaryButton>

              <div className="flex items-center justify-between pt-1 font-sans text-[14px]">
                <button
                  type="button"
                  onClick={() => setStep("register")}
                  className="font-bold text-[#5E4A52] hover:text-[#2A0F19]"
                >
                  Change Details
                </button>
                <button
                  type="button"
                  onClick={handleResendFirebaseVerification}
                  disabled={isResending}
                  className="font-bold text-[#660D2E] hover:underline disabled:opacity-60"
                >
                  {isResending ? "Sending..." : "Resend verification email"}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleVerifyOtp} className="mt-6 space-y-4">
              <div className="rounded-[16px] border border-[#EFE3E7] bg-[#FDFBF5] p-4 font-sans text-[13px] text-[#5E4A52]">
                <div className="flex items-center gap-2 font-bold text-[#2A0F19]">
                  <MailCheck className="h-4 w-4 text-[#660D2E]" />
                  <span>Enter 6-Digit Code</span>
                </div>
                <p className="mt-1">
                  Enter the verification code sent to{" "}
                  <strong className="text-[#2A0F19]">{email}</strong> (demo code:{" "}
                  <code className="font-mono font-bold text-[#660D2E]">
                    123456
                  </code>
                  ).
                </p>
              </div>

              <PansTextField
                id="reg-otp"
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
                  <span>Verify & Continue</span>
                )}
              </PrimaryButton>

              <div className="flex items-center justify-between pt-1 font-sans text-[14px]">
                <button
                  type="button"
                  onClick={() => setStep("register")}
                  className="font-bold text-[#5E4A52] hover:text-[#2A0F19]"
                >
                  Change Details
                </button>
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={isResending}
                  className="font-bold text-[#660D2E] hover:underline"
                >
                  {isResending ? "Sending..." : "Resend code"}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* 5. Bottom Log In Prompt */}
        <p className="pt-6 text-center font-sans text-[15px] font-normal text-[#5E4A52]">
          Already have an account?{" "}
          <Link to="/login" className="font-bold text-[#660D2E] hover:underline">
            Log In
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
