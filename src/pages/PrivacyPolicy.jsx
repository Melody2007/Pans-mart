import React from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ShieldCheck } from "lucide-react";
import {
  PansCircleIconButton,
  PrimaryButton,
} from "@/components/shared/PansMartComponents";

const PRIVACY_SECTIONS = [
  {
    title: "1. What information we collect",
    body: "We collect the details you provide when creating your Pans Mart account: your name, student email, faculty, academic level, WhatsApp number, and any listings or reviews you post.",
  },
  {
    title: "2. How we use your information",
    body: "Your details are used to display your seller or buyer profile, connect you with coursemates in Chats and WhatsApp, and help faculty moderators keep the marketplace safe.",
  },
  {
    title: "3. Payment & bank details",
    body: "If you add bank details as a seller, they are only shown to buyers during checkout so they can pay you directly. Payment receipts you upload are shared only with the seller of that order.",
  },
  {
    title: "4. Keeping your data private",
    body: "We never sell your personal information or share your email address publicly. You can control whether your WhatsApp number or faculty details appear on your listings from Settings.",
  },
  {
    title: "5. Managing or deleting your data",
    body: "You can edit your profile details anytime in Edit profile or remove your local account data from Settings. For help, reach out via Help and support.",
  },
];

export function PrivacyPolicy() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#FDFBF5] text-[#2A0F19]">
      <div className="mx-auto w-full max-w-[430px] px-5 pt-5 pb-10">
        {/* 1. Top Bar */}
        <header className="flex items-center gap-3.5">
          <PansCircleIconButton
            icon={ChevronLeft}
            label="Go back"
            onClick={() => navigate(-1)}
          />
          <h1 className="font-sans text-[24px] leading-tight font-extrabold tracking-tight text-[#2A0F19]">
            Privacy Policy
          </h1>
        </header>

        {/* 2. Summary Card */}
        <div className="mt-5 flex items-center gap-3.5 rounded-[20px] border border-[#EFE3E7] bg-white p-4">
          <div className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-[14px] bg-[#DDF1E3] text-[#1B5E20]">
            <ShieldCheck className="h-6 w-6" strokeWidth={2} />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-sans text-[16px] font-bold text-[#2A0F19]">
              Your Privacy on Pans Mart
            </h2>
            <p className="mt-0.5 font-sans text-[13px] text-[#5E4A52]">
              Last updated: November 2026
            </p>
          </div>
        </div>

        {/* 3. Privacy Sections */}
        <div className="mt-4 divide-y divide-[#E4D6DB] overflow-hidden rounded-[20px] border border-[#EFE3E7] bg-white">
          {PRIVACY_SECTIONS.map((sec) => (
            <section key={sec.title} className="p-4">
              <h3 className="font-sans text-[15px] font-bold text-[#2A0F19]">
                {sec.title}
              </h3>
              <p className="mt-1.5 font-sans text-[14px] leading-relaxed font-normal text-[#5E4A52]">
                {sec.body}
              </p>
            </section>
          ))}
        </div>

        {/* 4. Action */}
        <div className="mt-6">
          <PrimaryButton onClick={() => navigate(-1)}>I understand</PrimaryButton>
        </div>
      </div>
    </div>
  );
}

export default PrivacyPolicy;
