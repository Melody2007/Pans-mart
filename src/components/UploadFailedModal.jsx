import React from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, ChevronLeft, RefreshCw, Upload } from "lucide-react";
import {
  GhostButton,
  PansCircleIconButton,
  PansMartLogo,
  PrimaryButton,
} from "@/components/shared/PansMartComponents";

export function UploadFailedScreen({
  reason = "size", // "offline" | "size" | "failed"
  fileName = "",
  onRetry,
  onClose,
  isOverlay = false,
}) {
  const navigate = useNavigate();

  const badgeText =
    reason === "offline"
      ? "No internet connection"
      : reason === "size"
      ? "Max file size exceeded (5 MB)"
      : "Upload interrupted";

  const description =
    reason === "offline"
      ? `We couldn't upload ${
          fileName ? `"${fileName}"` : "your file"
        } because there is no internet connection. Check your network and try again.`
      : reason === "size"
      ? `${
          fileName ? `"${fileName}"` : "This file"
        } exceeds the 5 MB file size limit. Please choose a smaller JPG, PNG, or PDF.`
      : `Something went wrong while uploading ${
          fileName ? `"${fileName}"` : "your file"
        }. Please try again.`;

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      navigate(-1);
    }
  };

  return (
    <div
      role={isOverlay ? "dialog" : undefined}
      aria-modal={isOverlay ? "true" : undefined}
      className={
        isOverlay
          ? "fixed inset-0 z-[60] overflow-y-auto bg-[#FDFBF5] text-[#2A0F19]"
          : "min-h-screen bg-[#FDFBF5] text-[#2A0F19]"
      }
    >
      <div className="mx-auto flex min-h-screen w-full max-w-[430px] flex-col justify-between px-6 pt-5 pb-10">
        {/* Top Bar */}
        <header className="flex items-center justify-between">
          <PansCircleIconButton
            icon={ChevronLeft}
            label="Go back"
            onClick={handleClose}
          />
          <PansMartLogo variant="burgundy" showWordmark={false} size="md" />
          <div className="h-[44px] w-[44px]" aria-hidden="true" />
        </header>

        {/* Center Illustration & Message */}
        <div className="my-auto py-8 text-center">
          <div className="relative mx-auto flex h-[176px] w-[200px] items-center justify-center rounded-[24px] border border-[#F3E6C9] bg-[#FBF1DD] p-4">
            <img
              src="/assets/illustrations/forgot-lock.jpg"
              alt="Upload failed"
              className="h-full w-full object-contain mix-blend-multiply select-none"
            />
            <span className="absolute -right-2 -bottom-2 flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#FDFBF5] bg-[#B3261E] text-white shadow-sm">
              <AlertCircle className="h-5 w-5" strokeWidth={2.2} />
            </span>
          </div>

          <div className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-[#FBF1F4] px-3.5 py-1 font-sans text-[13px] font-bold text-[#B3261E]">
            <span>{badgeText}</span>
          </div>

          <h1 className="mt-3 font-sans text-[28px] leading-tight font-extrabold tracking-tight text-[#2A0F19]">
            Upload failed
          </h1>

          <p className="mx-auto mt-2.5 max-w-[310px] font-sans text-[15px] leading-relaxed font-normal text-[#5E4A52]">
            {description}
          </p>
        </div>

        {/* Bottom Actions */}
        <div className="space-y-3">
          <PrimaryButton onClick={onRetry || handleClose}>
            {reason === "size" ? (
              <>
                <Upload className="h-5 w-5" strokeWidth={2} />
                <span>Choose another file</span>
              </>
            ) : (
              <>
                <RefreshCw className="h-5 w-5" strokeWidth={2} />
                <span>Try again</span>
              </>
            )}
          </PrimaryButton>

          <GhostButton borderVariant="subtle" onClick={handleClose}>
            Cancel
          </GhostButton>
        </div>
      </div>
    </div>
  );
}

export default UploadFailedScreen;
