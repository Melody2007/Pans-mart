import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, ChevronLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import { formatSellerWhatsapp } from "@/lib/utils";
import {
  PansChip,
  PansCircleIconButton,
  PrimaryButton,
} from "@/components/shared/PansMartComponents";

const SELL_TYPES = ["Product", "Service", "Business"];

const MAIN_CATEGORIES = [
  "Food & Snacks",
  "Fashion",
  "Services",
  "School Gear & Supplies",
  "Household Items",
  "Phone & Gadgets",
  "Toys, Hobbies & Collectibles",
  "Beauty, Personal Care & Health",
  "Online Education & Knowledge",
];

function stripCountryCode(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (digits.startsWith("234") && digits.length > 3) return digits.slice(3);
  if (digits.startsWith("0") && digits.length === 11) return digits.slice(1);
  return digits;
}

export function BecomeSeller() {
  const navigate = useNavigate();
  const { user, updateProfile } = useAuth();

  const [sellType, setSellType] = useState("Product");
  const [shopName, setShopName] = useState(user?.business_name || "");
  const [mainCategory, setMainCategory] = useState("");
  const [whatsappLocal, setWhatsappLocal] = useState(() =>
    stripCountryCode(user?.whatsapp || "")
  );
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user?.whatsapp && !whatsappLocal) {
      setWhatsappLocal(stripCountryCode(user.whatsapp));
    }
    if (user?.business_name && !shopName) {
      setShopName(user.business_name);
    }
  }, [user, whatsappLocal, shopName]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const digits = whatsappLocal.replace(/\D/g, "");
    if (!shopName.trim()) {
      toast.error("Please enter your business or shop name.");
      return;
    }
    if (!mainCategory) {
      toast.error("Please select a main category.");
      return;
    }
    if (digits.length < 7) {
      toast.error("Please enter a valid WhatsApp number.");
      return;
    }
    if (!agreedTerms) {
      toast.error("Please agree to the Seller Terms to continue.");
      return;
    }

    setIsSubmitting(true);
    try {
      const normalizedPhone = formatSellerWhatsapp(`+234${digits}`);
      await updateProfile({
        is_seller: true,
        business_name: shopName.trim(),
        seller_type: sellType,
        main_category: mainCategory,
        whatsapp: normalizedPhone,
      });

      toast.success("Seller profile created!");
      navigate("/become-a-seller/step-2");
    } catch (error) {
      toast.error(error?.message || "Could not create seller profile.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF5] text-[#2A0F19]">
      <div className="mx-auto w-full max-w-[430px] px-5 pt-5 pb-10">
        {/* 1. Top Bar: Back + Step 1 of 2 Progress */}
        <header className="flex items-center gap-3.5">
          <PansCircleIconButton
            icon={ChevronLeft}
            label="Go back"
            onClick={() => navigate("/profile")}
          />
          <div className="flex-1">
            <p className="font-sans text-[13px] font-medium text-[#5E4A52]">
              Step 1 of 2
            </p>
            <div className="mt-1.5 h-[5px] w-full overflow-hidden rounded-full bg-[#EFE3E7]">
              <div className="h-full w-1/2 rounded-full bg-[#660D2E]" />
            </div>
          </div>
        </header>

        {/* 2. Hero Illustration Banner */}
        <div className="mt-5 flex h-[150px] w-full items-center justify-center overflow-hidden rounded-[24px] bg-[#FBF1DD] p-3">
          <img
            src="/assets/illustrations/purchase-cart.jpg"
            alt="Start selling to your faculty"
            className="h-full w-auto object-contain mix-blend-multiply select-none"
          />
        </div>

        {/* 3. Heading & Subtitle */}
        <div className="mt-5">
          <h1 className="font-sans text-[28px] leading-[1.15] font-extrabold tracking-tight text-[#2A0F19]">
            Start selling to your faculty
          </h1>
          <p className="mt-2 font-sans text-[15px] leading-snug text-[#5E4A52]">
            Tell us about what you sell. You can add more later.
          </p>
        </div>

        {/* 4. Onboarding Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* What will you sell? */}
          <div>
            <p className="font-sans text-[14px] font-bold text-[#2A0F19]">
              What will you sell?
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {SELL_TYPES.map((t) => (
                <PansChip
                  key={t}
                  selected={sellType === t}
                  onClick={() => setSellType(t)}
                >
                  {t}
                </PansChip>
              ))}
            </div>
          </div>

          {/* Business or shop name */}
          <div>
            <label
              htmlFor="bs-shop-name"
              className="block font-sans text-[14px] font-bold text-[#2A0F19]"
            >
              Business or shop name
            </label>
            <input
              id="bs-shop-name"
              type="text"
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              placeholder="e.g. Faculty Bites"
              required
              className="mt-2 h-[52px] w-full rounded-[15px] border-[1.5px] border-[#D9C9CF] bg-white px-4 font-sans text-[15px] text-[#2A0F19] placeholder:text-[#6B5A60] focus:border-[2px] focus:border-[#660D2E] focus:outline-none"
            />
          </div>

          {/* Main category */}
          <div>
            <label
              htmlFor="bs-category"
              className="block font-sans text-[14px] font-bold text-[#2A0F19]"
            >
              Main category
            </label>
            <select
              id="bs-category"
              value={mainCategory}
              onChange={(e) => setMainCategory(e.target.value)}
              required
              className="mt-2 h-[52px] w-full rounded-[15px] border-[1.5px] border-[#D9C9CF] bg-white px-4 font-sans text-[15px] text-[#2A0F19] focus:border-[2px] focus:border-[#660D2E] focus:outline-none"
            >
              <option value="">Select a category</option>
              {MAIN_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* WhatsApp number */}
          <div>
            <label
              htmlFor="bs-whatsapp"
              className="block font-sans text-[14px] font-bold text-[#2A0F19]"
            >
              WhatsApp number
            </label>
            <div className="mt-2 flex items-center gap-2.5">
              <div className="flex h-[52px] shrink-0 items-center rounded-[15px] border-[1.5px] border-[#D9C9CF] bg-white px-4 font-sans text-[15px] font-bold text-[#2A0F19]">
                +234
              </div>
              <input
                id="bs-whatsapp"
                type="tel"
                value={whatsappLocal}
                onChange={(e) => setWhatsappLocal(e.target.value)}
                placeholder="801 234 5678"
                required
                className="h-[52px] flex-1 rounded-[15px] border-[1.5px] border-[#D9C9CF] bg-white px-4 font-sans text-[15px] text-[#2A0F19] placeholder:text-[#6B5A60] focus:border-[2px] focus:border-[#660D2E] focus:outline-none"
              />
            </div>
            <p className="mt-1.5 font-sans text-[12px] text-[#6B5A60]">
              Buyers can reach you here about your listings.
            </p>
          </div>

          {/* Seller Terms Checkbox */}
          <label className="flex cursor-pointer items-start gap-3 pt-1">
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
                onClick={() =>
                  toast.info("Seller Terms will be published here soon.")
                }
                className="font-medium text-[#660D2E] underline underline-offset-2"
              >
                Seller Terms
              </button>{" "}
              and will follow faculty rules.
            </span>
          </label>

          {/* Actions */}
          <div className="pt-2">
            <PrimaryButton type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Creating seller profile...</span>
                </>
              ) : (
                <span>Create seller profile</span>
              )}
            </PrimaryButton>

            <button
              type="button"
              onClick={() => navigate("/profile")}
              className="mt-3 block w-full py-2 text-center font-sans text-[15px] font-bold text-[#660D2E] transition-opacity hover:opacity-80"
            >
              Not now
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default BecomeSeller;
