import React, { useState } from "react";
import { RefreshCw, WifiOff } from "lucide-react";
import { toast } from "sonner";
import {
  GhostButton,
  PansMartLogo,
  PrimaryButton,
} from "@/components/shared/PansMartComponents";

export function NoInternetScreen({
  isSlowConnection = false,
  onRetry,
  onDismiss,
}) {
  const [isChecking, setIsChecking] = useState(false);

  const handleTryAgain = () => {
    setIsChecking(true);
    setTimeout(() => {
      setIsChecking(false);
      if (onRetry) {
        onRetry();
      } else if (typeof navigator !== "undefined" && navigator.onLine) {
        toast.success("Back online!");
      } else {
        toast.error("Still offline. Check your Wi-Fi or mobile data.");
      }
    }, 450);
  };

  return (
    <div className="min-h-screen bg-[#FDFBF5] text-[#2A0F19]">
      <div className="mx-auto flex min-h-screen w-full max-w-[430px] flex-col justify-between px-6 pt-8 pb-10">
        {/* Top Logo */}
        <header className="flex justify-center">
          <PansMartLogo variant="burgundy" showWordmark size="md" />
        </header>

        {/* Center Illustration & Message */}
        <div className="my-auto py-8 text-center">
          <div className="relative mx-auto flex h-[176px] w-[200px] items-center justify-center rounded-[24px] border border-[#F3E6C9] bg-[#FBF1DD] p-4">
            <img
              src="/assets/illustrations/forgot-lock.jpg"
              alt="Connection issue"
              className="h-full w-full object-contain mix-blend-multiply select-none"
            />
            <span className="absolute -right-2 -bottom-2 flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#FDFBF5] bg-[#660D2E] text-white shadow-sm">
              <WifiOff className="h-5 w-5" strokeWidth={2.2} />
            </span>
          </div>

          <h1 className="mt-7 font-sans text-[28px] leading-tight font-extrabold tracking-tight text-[#2A0F19]">
            {isSlowConnection
              ? "Very slow connection"
              : "No internet connection"}
          </h1>

          <p className="mx-auto mt-2.5 max-w-[300px] font-sans text-[15px] leading-relaxed font-normal text-[#5E4A52]">
            {isSlowConnection
              ? "Your network seems very slow right now. Listings and chats may take longer to load."
              : "Check your mobile data or campus Wi-Fi and try again."}
          </p>
        </div>

        {/* Bottom Actions */}
        <div className="space-y-3">
          <PrimaryButton disabled={isChecking} onClick={handleTryAgain}>
            <RefreshCw
              className={`h-5 w-5 ${isChecking ? "animate-spin" : ""}`}
              strokeWidth={2.2}
            />
            <span>{isChecking ? "Checking..." : "Try again"}</span>
          </PrimaryButton>

          {onDismiss && (
            <GhostButton borderVariant="subtle" onClick={onDismiss}>
              Continue anyway
            </GhostButton>
          )}
        </div>
      </div>
    </div>
  );
}

export default NoInternetScreen;
