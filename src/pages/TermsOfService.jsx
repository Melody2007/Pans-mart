import React from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import {
  PansCircleIconButton,
  PrimaryButton,
} from "@/components/shared/PansMartComponents";

const TERMS_SECTIONS = [
  {
    title: "1. Who can use Pans Mart",
    body: "Pans Mart is built for Faculty of Pharmacy students, lecturers, and verified members to buy and sell textbooks, lab gear, snacks, and everyday essentials.",
  },
  {
    title: "2. Listings and honest descriptions",
    body: "Sellers must upload clear, accurate photos and state honest item conditions and prices. Misleading listings, spam, or prohibited items may be removed by faculty moderators.",
  },
  {
    title: "3. Payments and campus pickups",
    body: "Pans Mart does not charge listing or commission fees. Buyers and sellers arrange payment (pay on pickup or bank transfer) and meet at safe, public faculty locations.",
  },
  {
    title: "4. Messaging and respectful conduct",
    body: "Keep all conversations respectful in Pans Mart Chats and WhatsApp. Harassment, scam attempts, or no-shows can be reported in Help and support.",
  },
  {
    title: "5. Privacy and your data",
    body: "We only use your name, email, and WhatsApp number to run your marketplace profile and connect you with coursemates. Sellers' bank details are only shown during checkout.",
  },
];

export function TermsOfService() {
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
            Terms of Service
          </h1>
        </header>

        {/* 2. Summary Card */}
        <div className="mt-5 flex items-center gap-3.5 rounded-[20px] border border-[#EFE3E7] bg-white p-4">
          <div className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-[14px] bg-[#F6E7EC]">
            <img
              src="/assets/brand/logo-burgundy.png"
              alt="Pans Mart"
              className="h-[28px] w-auto object-contain select-none"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-sans text-[16px] font-bold text-[#2A0F19]">
              Pans Mart Rules & Terms
            </h2>
            <p className="mt-0.5 font-sans text-[13px] text-[#5E4A52]">
              Last updated: November 2026
            </p>
          </div>
        </div>

        {/* 3. Terms Sections */}
        <div className="mt-4 divide-y divide-[#E4D6DB] overflow-hidden rounded-[20px] border border-[#EFE3E7] bg-white">
          {TERMS_SECTIONS.map((sec) => (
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

export default TermsOfService;
