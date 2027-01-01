import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronLeft,
  Eye,
  EyeOff,
  Loader2,
  Lock,
} from "lucide-react";
import { toast } from "sonner";
import { getFriendlyFirebaseError, useAuth } from "@/lib/auth-context";
import {
  PansCircleIconButton,
  PansTextField,
  PrimaryButton,
} from "@/components/shared/PansMartComponents";

export function ChangePassword() {
  const navigate = useNavigate();
  const { user, changePassword, resetPassword } = useAuth();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSendingReset, setIsSendingReset] = useState(false);
  const [formError, setFormError] = useState("");
  const [done, setDone] = useState(false);

  const checks = useMemo(() => {
    const hasMinLength = newPassword.length >= 8;
    const hasLetterAndNumber =
      /[a-zA-Z]/.test(newPassword) && /\d/.test(newPassword);
    const isDifferent =
      Boolean(newPassword) &&
      (!currentPassword || newPassword !== currentPassword);
    return { hasMinLength, hasLetterAndNumber, isDifferent };
  }, [currentPassword, newPassword]);

  const strength = useMemo(() => {
    if (!newPassword) return { score: 0, label: "" };
    let score = 0;
    if (checks.hasMinLength) score += 1;
    if (checks.hasLetterAndNumber) score += 1;
    if (newPassword.length >= 12 || /[^a-zA-Z0-9]/.test(newPassword)) {
      score += 1;
    }
    const label =
      score <= 1 ? "Weak" : score === 2 ? "Good" : "Strong";
    return { score, label };
  }, [newPassword, checks]);

  const passwordsMismatch =
    Boolean(confirmPassword) && confirmPassword !== newPassword;

  const handleForgotCurrent = async () => {
    if (!user?.email) {
      navigate("/forgot-password");
      return;
    }
    if (isSendingReset) return;
    setIsSendingReset(true);
    try {
      await resetPassword(user.email);
      toast.success(`Password reset link sent to ${user.email}.`);
    } catch (error) {
      toast.error(
        getFriendlyFirebaseError(error, "Could not send password reset link.")
      );
    } finally {
      setIsSendingReset(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    if (!currentPassword) {
      setFormError("Please enter your current password.");
      return;
    }
    if (!checks.hasMinLength) {
      setFormError("New password must be at least 8 characters.");
      return;
    }
    if (!checks.hasLetterAndNumber) {
      setFormError("New password must include a letter and a number.");
      return;
    }
    if (newPassword === currentPassword) {
      setFormError("New password must be different from your current password.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setFormError("Passwords do not match.");
      return;
    }

    setIsSaving(true);
    try {
      await changePassword(currentPassword, newPassword);
      setDone(true);
      toast.success("Password updated.");
    } catch (error) {
      const code = error?.code || "";
      const friendly =
        code === "auth/invalid-credential" || code === "auth/wrong-password"
          ? "Current password is incorrect."
          : getFriendlyFirebaseError(error, "Could not update your password.");
      setFormError(friendly);
      toast.error(friendly);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#2A0F19]">
      <div className="mx-auto flex min-h-screen w-full max-w-[430px] flex-col px-6 pt-5 pb-8">
        {/* 1. Top Bar */}
        <header className="flex items-center gap-3.5">
          <PansCircleIconButton
            icon={ChevronLeft}
            label="Go back"
            onClick={() => navigate("/settings")}
          />
          <h1 className="font-sans text-[24px] leading-tight font-extrabold tracking-tight text-[#2A0F19]">
            Change password
          </h1>
        </header>

        {/* 2. Illustration */}
        <div className="mt-4 flex justify-center">
          <img
            src="/assets/illustrations/forgot-lock.jpg"
            alt="Change your password"
            className="h-[136px] w-auto object-contain select-none"
          />
        </div>

        {done ? (
          <div className="mt-6 rounded-[20px] border border-[#EFE3E7] bg-[#FDFBF5] p-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#DDF1E3] text-[#1B5E20]">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h2 className="mt-4 font-sans text-[20px] font-extrabold text-[#2A0F19]">
              Password updated
            </h2>
            <p className="mt-1.5 font-sans text-[14px] text-[#5E4A52]">
              Your account password has been changed successfully.
            </p>
            <div className="mt-6">
              <PrimaryButton onClick={() => navigate("/settings", { replace: true })}>
                <span>Back to Settings</span>
              </PrimaryButton>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-3 flex flex-1 flex-col">
            <p className="text-center font-sans text-[15px] leading-snug text-[#5E4A52]">
              Enter your current password to confirm it is you, then choose a new
              one.
            </p>

            <div className="mt-5 space-y-4">
              {/* Current password */}
              <div>
                <PansTextField
                  id="cp-current"
                  label="Current password"
                  type={showCurrent ? "text" : "password"}
                  autoComplete="current-password"
                  icon={Lock}
                  value={currentPassword}
                  onChange={(e) => {
                    setCurrentPassword(e.target.value);
                    if (formError) setFormError("");
                  }}
                  placeholder="Enter current password"
                  required
                  trailing={
                    <button
                      type="button"
                      aria-label={showCurrent ? "Hide password" : "Show password"}
                      onClick={() => setShowCurrent((prev) => !prev)}
                      className="flex h-8 w-8 items-center justify-center text-[#5E4A52] transition-colors hover:text-[#2A0F19]"
                    >
                      {showCurrent ? (
                        <EyeOff className="h-5 w-5" strokeWidth={2} />
                      ) : (
                        <Eye className="h-5 w-5" strokeWidth={2} />
                      )}
                    </button>
                  }
                />
                <button
                  type="button"
                  onClick={handleForgotCurrent}
                  disabled={isSendingReset}
                  className="mt-2 font-sans text-[14px] font-bold text-[#660D2E] hover:underline disabled:opacity-60"
                >
                  {isSendingReset
                    ? "Sending reset link..."
                    : "Forgot your current password?"}
                </button>
              </div>

              {/* New password + strength bar + checklist */}
              <div>
                <PansTextField
                  id="cp-new"
                  label="New password"
                  type={showNew ? "text" : "password"}
                  autoComplete="new-password"
                  icon={Lock}
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    if (formError) setFormError("");
                  }}
                  placeholder="Enter new password"
                  required
                  trailing={
                    <button
                      type="button"
                      aria-label={showNew ? "Hide password" : "Show password"}
                      onClick={() => setShowNew((prev) => !prev)}
                      className="flex h-8 w-8 items-center justify-center text-[#5E4A52] transition-colors hover:text-[#2A0F19]"
                    >
                      {showNew ? (
                        <EyeOff className="h-5 w-5" strokeWidth={2} />
                      ) : (
                        <Eye className="h-5 w-5" strokeWidth={2} />
                      )}
                    </button>
                  }
                />

                {/* 3-segment strength bar */}
                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  {[1, 2, 3].map((segment) => (
                    <div
                      key={segment}
                      className={`h-1.5 rounded-full transition-colors ${
                        strength.score >= segment
                          ? "bg-[#660D2E]"
                          : "bg-[#EFE3E7]"
                      }`}
                    />
                  ))}
                </div>
                {strength.label && (
                  <p className="mt-1.5 font-sans text-[13px] text-[#5E4A52]">
                    Password strength:{" "}
                    <span className="font-semibold text-[#2A0F19]">
                      {strength.label}
                    </span>
                  </p>
                )}

                {/* Requirements checklist */}
                <ul className="mt-2.5 space-y-2">
                  <li className="flex items-center gap-2.5 font-sans text-[13px]">
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        checks.hasMinLength
                          ? "border-[#660D2E] bg-[#660D2E] text-white"
                          : "border-[#D9C9CF] bg-white text-transparent"
                      }`}
                    >
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    <span
                      className={
                        checks.hasMinLength
                          ? "font-medium text-[#2A0F19]"
                          : "text-[#5E4A52]"
                      }
                    >
                      At least 8 characters
                    </span>
                  </li>
                  <li className="flex items-center gap-2.5 font-sans text-[13px]">
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        checks.hasLetterAndNumber
                          ? "border-[#660D2E] bg-[#660D2E] text-white"
                          : "border-[#D9C9CF] bg-white text-transparent"
                      }`}
                    >
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    <span
                      className={
                        checks.hasLetterAndNumber
                          ? "font-medium text-[#2A0F19]"
                          : "text-[#5E4A52]"
                      }
                    >
                      A letter and a number
                    </span>
                  </li>
                  <li className="flex items-center gap-2.5 font-sans text-[13px]">
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        checks.isDifferent
                          ? "border-[#660D2E] bg-[#660D2E] text-white"
                          : "border-[#D9C9CF] bg-white text-transparent"
                      }`}
                    >
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    <span
                      className={
                        checks.isDifferent
                          ? "font-medium text-[#2A0F19]"
                          : "text-[#5E4A52]"
                      }
                    >
                      Different from your current password
                    </span>
                  </li>
                </ul>
              </div>

              {/* Confirm new password */}
              <div>
                <label
                  htmlFor="cp-confirm"
                  className="block font-sans text-[15px] font-bold text-[#2A0F19]"
                >
                  Confirm new password
                </label>
                <div
                  className={`mt-2 flex h-[52px] items-center gap-3 rounded-[15px] bg-white px-4 transition-colors ${
                    passwordsMismatch
                      ? "border-[1.8px] border-[#B3261E]"
                      : "border-[1.5px] border-[#B9A5AD] focus-within:border-[2px] focus-within:border-[#660D2E]"
                  }`}
                >
                  <Lock className="h-5 w-5 shrink-0 text-[#5E4A52]" strokeWidth={1.9} />
                  <input
                    id="cp-confirm"
                    type={showConfirm ? "text" : "password"}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (formError) setFormError("");
                    }}
                    placeholder="Re-enter new password"
                    required
                    className="h-full w-full bg-transparent font-sans text-[15px] text-[#2A0F19] placeholder:text-[#8C7A82] focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label={showConfirm ? "Hide password" : "Show password"}
                    onClick={() => setShowConfirm((prev) => !prev)}
                    className="flex h-8 w-8 items-center justify-center text-[#5E4A52] transition-colors hover:text-[#2A0F19]"
                  >
                    {showConfirm ? (
                      <EyeOff className="h-5 w-5" strokeWidth={2} />
                    ) : (
                      <Eye className="h-5 w-5" strokeWidth={2} />
                    )}
                  </button>
                </div>
                {passwordsMismatch && (
                  <p className="mt-2 flex items-center gap-1.5 font-sans text-[13px] font-semibold text-[#B3261E]">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>Passwords do not match</span>
                  </p>
                )}
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <PrimaryButton type="submit" disabled={isSaving}>
                {isSaving ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Updating...</span>
                  </>
                ) : (
                  <span>Update password</span>
                )}
              </PrimaryButton>

              {formError && (
                <p
                  role="alert"
                  className="rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 font-sans text-[13px] font-medium text-[#B91C1C]"
                >
                  {formError}
                </p>
              )}

              <button
                type="button"
                onClick={() => navigate("/settings")}
                className="flex h-[44px] w-full items-center justify-center font-sans text-[15px] font-bold text-[#660D2E] hover:underline"
              >
                Cancel
              </button>

              <p className="pt-1 text-center font-sans text-[12px] text-[#5E4A52]">
                Use a password you do not use anywhere else.
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default ChangePassword;
