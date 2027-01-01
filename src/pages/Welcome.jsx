import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  GhostButton,
  PansMartLogo,
  PrimaryButton,
} from "@/components/shared/PansMartComponents";

export const WELCOME_SEEN_KEY = "pansmart_welcome_seen_v1";

const ONBOARDING_SLIDES = [
  {
    title: "Buy and sell within your faculty.",
    subtitle:
      "List your business once. Coursemates find it, message you and order, with no more digging through WhatsApp groups.",
  },
  {
    title: "Find student businesses fast.",
    subtitle:
      "Search textbooks, clinical gear, fashion and snacks from fellow students in seconds.",
  },
  {
    title: "Chat directly with sellers.",
    subtitle:
      "Message sellers directly and agree a pickup at the faculty. No fees, no middlemen.",
  },
];

export function Welcome() {
  const navigate = useNavigate();
  const [activeDot, setActiveDot] = useState(0);

  const slide = ONBOARDING_SLIDES[activeDot] || ONBOARDING_SLIDES[0];

  // Every action on this screen leads to the login page and remembers
  // that the member has already seen the welcome screen.
  const goToLogin = () => {
    try {
      localStorage.setItem(WELCOME_SEEN_KEY, "1");
    } catch {
      // storage unavailable, continue anyway
    }
    navigate("/login");
  };

  const goToSignUp = () => {
    try {
      localStorage.setItem(WELCOME_SEEN_KEY, "1");
    } catch {
      // storage unavailable, continue anyway
    }
    navigate("/register");
  };

  const showLegalNotice = (name) => {
    toast.info(`Our ${name} will be published here soon.`);
  };

  return (
    <div className="min-h-screen bg-[#FDFBF5] text-[#2A0F19]">
      <div className="mx-auto flex min-h-screen w-full max-w-[430px] flex-col px-6 pt-6 pb-8">
        {/* 1. Top bar: logo + wordmark, Skip */}
        <header className="flex items-center justify-between">
          <PansMartLogo variant="burgundy" showWordmark size="md" />
          <button
            type="button"
            onClick={goToLogin}
            className="min-h-[44px] px-1 font-sans text-[16px] font-bold text-[#660D2E] transition-opacity hover:opacity-80"
          >
            Skip
          </button>
        </header>

        {/* 2. Illustration card (welcome-fly.jpg) */}
        <div className="mt-7 overflow-hidden rounded-[24px] bg-[#FEFDF8]">
          <img
            src="/assets/illustrations/welcome-fly.jpg"
            alt="Welcome to Pans Mart"
            className="h-[230px] w-full object-contain select-none"
          />
        </div>

        {/* 3. Pagination dots */}
        <div
          role="tablist"
          aria-label="Welcome slides"
          className="mt-5 flex items-center justify-center gap-2"
        >
          {ONBOARDING_SLIDES.map((_, idx) => {
            const isActive = idx === activeDot;
            return (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Slide ${idx + 1}`}
                onClick={() => setActiveDot(idx)}
                className={
                  isActive
                    ? "h-2 w-6 rounded-full bg-[#660D2E] transition-all"
                    : "h-2 w-2 rounded-full bg-[#D9C9CF] transition-all"
                }
              />
            );
          })}
        </div>

        {/* 4. Headline (32/800) and body (16) */}
        <div className="mt-6">
          <h1 className="font-sans text-[32px] leading-[1.15] font-extrabold tracking-tight text-[#2A0F19]">
            {slide.title}
          </h1>
          <p className="mt-3.5 font-sans text-[17px] leading-relaxed font-normal text-[#5E4A52]">
            {slide.subtitle}
          </p>
        </div>

        {/* 5. Actions + legal caption pinned to the bottom */}
        <div className="mt-auto space-y-3 pt-10">
          <PrimaryButton onClick={goToSignUp}>Get Started</PrimaryButton>
          <GhostButton onClick={goToLogin}>I already have an account</GhostButton>

          <p className="pt-2 text-center font-sans text-[14px] leading-snug text-[#6B5A60]">
            By continuing you agree to our{" "}
            <button
              type="button"
              onClick={() => navigate("/terms")}
              className="text-[#660D2E] underline underline-offset-2"
            >
              Terms of Service
            </button>{" "}
            and{" "}
            <button
              type="button"
              onClick={() => navigate("/privacy")}
              className="text-[#660D2E] underline underline-offset-2"
            >
              Privacy Policy
            </button>
            .
          </p>
        </div>
      </div>
    </div>
  );
}

export default Welcome;
