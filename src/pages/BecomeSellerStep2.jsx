import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, ChevronLeft, Loader2, Lock } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import { uploadImageSecurely } from "@/lib/storage";
import {
  PansChip,
  PansCircleIconButton,
  PrimaryButton,
} from "@/components/shared/PansMartComponents";

const BANK_OPTIONS = [
  "OPay",
  "GTBank",
  "Access Bank",
  "Zenith Bank",
  "First Bank",
  "UBA",
  "Kuda Microfinance Bank",
  "PalmPay",
  "Moniepoint MFB",
];

export function BecomeSellerStep2() {
  const navigate = useNavigate();
  const { user, updateProfile } = useAuth();
  const logoInputRef = useRef(null);

  const [storeLogo, setStoreLogo] = useState(user?.store_logo || "");
  const [description, setDescription] = useState(
    (user?.bio || "").slice(0, 150)
  );
  const [fulfillment, setFulfillment] = useState("Pick up on campus");
  const [pickupLocation, setPickupLocation] = useState(
    user?.pickup_location || ""
  );
  const [bankName, setBankName] = useState(user?.bank_name || "");
  const [accountNumber, setAccountNumber] = useState(user?.account_number || "");
  const [accountName, setAccountName] = useState(user?.account_name || "");
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogoChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be 5 MB or smaller.");
      return;
    }

    setIsUploadingLogo(true);
    try {
      const { file_uri } = await uploadImageSecurely(file);
      setStoreLogo(file_uri);
      toast.success("Store photo added.");
      setIsUploadingLogo(false);
      return;
    } catch {
      // Fallback to local data URL
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setStoreLogo(reader.result);
        toast.success("Store photo selected.");
      }
      setIsUploadingLogo(false);
    };
    reader.onerror = () => {
      toast.error("Could not read selected image.");
      setIsUploadingLogo(false);
    };
    reader.readAsDataURL(file);
  };

  const handleFinish = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (accountNumber && accountNumber.replace(/\D/g, "").length !== 10) {
      toast.error("Account number must be 10 digits.");
      return;
    }

    setIsSubmitting(true);
    try {
      await updateProfile({
        is_seller: true,
        store_logo: storeLogo,
        bio: description.trim().slice(0, 150),
        fulfillment,
        pickup_location: pickupLocation.trim(),
        bank_name: bankName,
        account_number: accountNumber.replace(/\D/g, ""),
        account_name: accountName.trim(),
      });

      toast.success("Store setup complete! You're ready to sell.");
      navigate("/seller-dashboard", { replace: true });
    } catch (error) {
      toast.error(error?.message || "Could not save store details.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF5] text-[#2A0F19]">
      <div className="mx-auto w-full max-w-[430px] px-5 pt-5 pb-10">
        {/* 1. Top Bar: Back + Step 2 of 2 Progress */}
        <header className="flex items-center gap-3.5">
          <PansCircleIconButton
            icon={ChevronLeft}
            label="Go back to Step 1"
            onClick={() => navigate("/become-a-seller")}
          />
          <div className="flex-1">
            <p className="font-sans text-[13px] font-medium text-[#5E4A52]">
              Step 2 of 2
            </p>
            <div className="mt-1.5 h-[5px] w-full overflow-hidden rounded-full bg-[#EFE3E7]">
              <div className="h-full w-full rounded-full bg-[#660D2E]" />
            </div>
          </div>
        </header>

        {/* 2. Hero Illustration & Heading */}
        <div className="mt-5 flex items-center gap-3.5">
          <img
            src="/assets/illustrations/dashboard-highfive.jpg"
            alt="Set up your store"
            className="h-[96px] w-[96px] shrink-0 object-contain select-none"
          />
          <div className="min-w-0 flex-1">
            <h1 className="font-sans text-[24px] leading-tight font-extrabold tracking-tight text-[#2A0F19]">
              Set up your store
            </h1>
            <p className="mt-1 font-sans text-[14px] leading-snug text-[#5E4A52]">
              Almost done. This helps buyers trust you.
            </p>
          </div>
        </div>

        {/* 3. Store Photo or Logo */}
        <div className="mt-5 flex items-center gap-4">
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => logoInputRef.current?.click()}
              aria-label="Upload store photo or logo"
              className="flex h-[84px] w-[84px] items-center justify-center overflow-hidden rounded-full border-[1.5px] border-dashed border-[#B9A5AD] bg-[#F6E7EC]"
            >
              {storeLogo ? (
                <img
                  src={storeLogo}
                  alt="Store logo"
                  className="h-full w-full object-cover"
                />
              ) : (
                <img
                  src="/assets/brand/logo-burgundy.png"
                  alt="Store logo placeholder"
                  className="h-[36px] w-auto object-contain opacity-75 select-none"
                />
              )}
            </button>

            <button
              type="button"
              disabled={isUploadingLogo}
              aria-label="Choose store photo"
              onClick={() => logoInputRef.current?.click()}
              className="absolute -right-1 -bottom-1 flex h-[34px] w-[34px] items-center justify-center rounded-full border-2 border-[#FDFBF5] bg-[#660D2E] text-white shadow-xs transition-transform active:scale-95"
            >
              <Camera className="h-4 w-4" strokeWidth={2} />
            </button>

            <input
              ref={logoInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleLogoChange}
            />
          </div>

          <div className="min-w-0 flex-1">
            <p className="font-sans text-[15px] font-bold text-[#2A0F19]">
              Store photo or logo
            </p>
            <p className="mt-0.5 font-sans text-[13px] leading-snug text-[#5E4A52]">
              Shown on your listings and seller profile.
            </p>
          </div>
        </div>

        {/* 4. Store Setup Form */}
        <form onSubmit={handleFinish} className="mt-5 space-y-5">
          {/* Short description */}
          <div>
            <label
              htmlFor="bs2-description"
              className="block font-sans text-[14px] font-bold text-[#2A0F19]"
            >
              Short description
            </label>
            <textarea
              id="bs2-description"
              rows={3}
              maxLength={150}
              value={description}
              onChange={(e) => setDescription(e.target.value.slice(0, 150))}
              placeholder="What do you sell and what makes it special?"
              className="mt-2 w-full resize-none rounded-[15px] border-[1.5px] border-[#D9C9CF] bg-white px-4 py-3 font-sans text-[15px] text-[#2A0F19] placeholder:text-[#6B5A60] focus:border-[2px] focus:border-[#660D2E] focus:outline-none"
            />
            <p className="mt-1 text-right font-sans text-[12px] text-[#6B5A60]">
              {description.length} / 150
            </p>
          </div>

          {/* How do buyers get it? */}
          <div>
            <p className="font-sans text-[14px] font-bold text-[#2A0F19]">
              How do buyers get it?
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {["Pick up on campus", "Delivery available"].map((opt) => (
                <PansChip
                  key={opt}
                  selected={fulfillment === opt}
                  onClick={() => setFulfillment(opt)}
                >
                  {opt}
                </PansChip>
              ))}
            </div>
          </div>

          {/* Pickup location */}
          <div>
            <label
              htmlFor="bs2-pickup"
              className="block font-sans text-[14px] font-bold text-[#2A0F19]"
            >
              Pickup location
            </label>
            <input
              id="bs2-pickup"
              type="text"
              value={pickupLocation}
              onChange={(e) => setPickupLocation(e.target.value)}
              placeholder="e.g. Faculty entrance"
              className="mt-2 h-[52px] w-full rounded-[15px] border-[1.5px] border-[#D9C9CF] bg-white px-4 font-sans text-[15px] text-[#2A0F19] placeholder:text-[#6B5A60] focus:border-[2px] focus:border-[#660D2E] focus:outline-none"
            />
          </div>

          {/* Payment details */}
          <section className="space-y-3.5 pt-1">
            <div>
              <h2 className="font-sans text-[18px] font-bold text-[#2A0F19]">
                Payment details
              </h2>
              <p className="mt-0.5 font-sans text-[13px] leading-snug text-[#5E4A52]">
                For buyers who pay by bank transfer. Optional now, add it later
                in Settings.
              </p>
            </div>

            <div>
              <label
                htmlFor="bs2-bank"
                className="block font-sans text-[14px] font-bold text-[#2A0F19]"
              >
                Bank
              </label>
              <select
                id="bs2-bank"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="mt-2 h-[52px] w-full rounded-[15px] border-[1.5px] border-[#D9C9CF] bg-white px-4 font-sans text-[15px] text-[#2A0F19] focus:border-[2px] focus:border-[#660D2E] focus:outline-none"
              >
                <option value="">Select your bank</option>
                {BANK_OPTIONS.map((bank) => (
                  <option key={bank} value={bank}>
                    {bank}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="bs2-acct-number"
                className="block font-sans text-[14px] font-bold text-[#2A0F19]"
              >
                Account number
              </label>
              <input
                id="bs2-acct-number"
                type="text"
                inputMode="numeric"
                maxLength={10}
                value={accountNumber}
                onChange={(e) =>
                  setAccountNumber(e.target.value.replace(/\D/g, ""))
                }
                placeholder="10-digit account number"
                className="mt-2 h-[52px] w-full rounded-[15px] border-[1.5px] border-[#D9C9CF] bg-white px-4 font-sans text-[15px] text-[#2A0F19] placeholder:text-[#6B5A60] focus:border-[2px] focus:border-[#660D2E] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="bs2-acct-name"
                className="block font-sans text-[14px] font-bold text-[#2A0F19]"
              >
                Account name
              </label>
              <input
                id="bs2-acct-name"
                type="text"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                placeholder="Name on the account"
                className="mt-2 h-[52px] w-full rounded-[15px] border-[1.5px] border-[#D9C9CF] bg-white px-4 font-sans text-[15px] text-[#2A0F19] placeholder:text-[#6B5A60] focus:border-[2px] focus:border-[#660D2E] focus:outline-none"
              />
            </div>

            <div className="flex items-start gap-2.5 pt-0.5">
              <Lock
                className="mt-0.5 h-4 w-4 shrink-0 text-[#660D2E]"
                strokeWidth={2}
              />
              <p className="font-sans text-[12px] leading-snug text-[#5E4A52]">
                Buyers only see these details after they place an order with
                you.
              </p>
            </div>
          </section>

          {/* Actions */}
          <div className="pt-2">
            <PrimaryButton type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Finishing setup...</span>
                </>
              ) : (
                <span>Finish and start selling</span>
              )}
            </PrimaryButton>

            <button
              type="button"
              onClick={() => navigate("/seller-dashboard", { replace: true })}
              className="mt-3 block w-full py-2 text-center font-sans text-[15px] font-bold text-[#660D2E] transition-opacity hover:opacity-80"
            >
              Skip for now
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default BecomeSellerStep2;
