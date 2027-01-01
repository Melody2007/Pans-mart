import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import {
  ChevronLeft,
  MessageSquare,
  Minus,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { pansMart } from "@/api/pansMartClient";
import {
  createFirestoreListing,
  isFirebaseConfigured,
  saveFirestoreUserProfile,
} from "@/firebase";
import { useAuth } from "@/lib/auth-context";
import { uploadImageSecurely } from "@/lib/storage";
import { formatPrice, formatSellerWhatsapp, generateRefNo } from "@/lib/utils";
import {
  GhostButton,
  PansChip,
  PansCircleIconButton,
  PansSwitch,
  PrimaryButton,
} from "@/components/shared/PansMartComponents";
import { UploadFailedScreen } from "@/components/UploadFailedModal";

const DRAFT_STORAGE_KEY = "pansmart_new_listing_draft_v1";

const LISTING_TYPES = ["Product", "Service", "Business"];

const CATEGORIES = [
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

const SUBCATEGORIES_BY_CATEGORY = {
  "Phone & Gadgets": [
    "Smartphones",
    "Laptops",
    "Audio Gear (Headphones/Earbuds)",
    "Smart Home Devices",
    "Chargers",
    "Phone/Laptop Cases",
  ],
  "Food & Snacks": ["Pastries & Small Chops", "Cooked Meals", "Drinks & Parfait", "Snacks"],
  Fashion: ["Lab Coats & Scrubs", "Clothing", "Footwear", "Bags & Accessories"],
  "School Gear & Supplies": [
    "Stationeries",
    "Textbooks & Manuals",
    "Past Questions",
    "Calculators",
    "Clinical Equipment",
  ],
  "Beauty, Personal Care & Health": ["Skincare", "Haircare", "Fragrances", "Wellness"],
};

const CONDITIONS = ["Brand new", "Like new", "Fairly used", "Not applicable"];
const PRICE_TYPES = ["Fixed price", "Negotiable", "Starting from"];
const FAQ_PRESETS = [
  "Do you deliver?",
  "How do I pay?",
  "Return policy?",
  "How long does it take?",
];

function stripCountryCode(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (digits.startsWith("234") && digits.length > 3) return digits.slice(3);
  if (digits.startsWith("0") && digits.length === 11) return digits.slice(1);
  return digits;
}

export function Sell() {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const photoInputRef = useRef(null);

  const [photoItems, setPhotoItems] = useState([]);
  const photoItemsRef = useRef([]);
  const photos = photoItems.map((p) => p.previewUrl);

  useEffect(() => {
    photoItemsRef.current = photoItems;
  }, [photoItems]);

  useEffect(() => {
    return () => {
      photoItemsRef.current.forEach((item) => {
        if (item?.previewUrl?.startsWith("blob:")) {
          URL.revokeObjectURL(item.previewUrl);
        }
      });
    };
  }, []);
  const [listingType, setListingType] = useState("Product");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Phone & Gadgets");
  const [subcategory, setSubcategory] = useState("Smartphones");
  const [condition, setCondition] = useState("Brand new");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [priceType, setPriceType] = useState("Fixed price");
  const [whatsappLocal, setWhatsappLocal] = useState(() =>
    stripCountryCode(user?.whatsapp || "")
  );
  const [faqs, setFaqs] = useState([{ question: "", answer: "" }]);
  const [fulfillment, setFulfillment] = useState("Pick up on campus");
  const [pickupLocation, setPickupLocation] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [allowInAppChat, setAllowInAppChat] = useState(true);
  const [showWhatsappButton, setShowWhatsappButton] = useState(true);
  const [acceptPayOnPickup, setAcceptPayOnPickup] = useState(false);

  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  // Restore saved draft if present
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d.listingType) setListingType(d.listingType);
      if (d.title) setTitle(d.title);
      if (d.category) setCategory(d.category);
      if (d.subcategory) setSubcategory(d.subcategory);
      if (d.condition) setCondition(d.condition);
      if (d.description) setDescription(d.description);
      if (d.price) setPrice(d.price);
      if (d.priceType) setPriceType(d.priceType);
      if (d.whatsappLocal) setWhatsappLocal(d.whatsappLocal);
      if (Array.isArray(d.faqs) && d.faqs.length > 0) setFaqs(d.faqs);
      if (d.fulfillment) setFulfillment(d.fulfillment);
      if (d.pickupLocation) setPickupLocation(d.pickupLocation);
      if (typeof d.quantity === "number") setQuantity(d.quantity);
      if (typeof d.allowInAppChat === "boolean") setAllowInAppChat(d.allowInAppChat);
      if (typeof d.showWhatsappButton === "boolean")
        setShowWhatsappButton(d.showWhatsappButton);
      if (typeof d.acceptPayOnPickup === "boolean")
        setAcceptPayOnPickup(d.acceptPayOnPickup);
    } catch {
      // ignore invalid draft
    }
  }, []);

  useEffect(() => {
    if (user?.whatsapp && !whatsappLocal) {
      setWhatsappLocal(stripCountryCode(user.whatsapp));
    }
  }, [user?.whatsapp, whatsappLocal]);

  const subcategories = SUBCATEGORIES_BY_CATEGORY[category] || [];

  const handleCategorySelect = (nextCat) => {
    setCategory(nextCat);
    const subs = SUBCATEGORIES_BY_CATEGORY[nextCat] || [];
    setSubcategory(subs[0] || "");
  };

  const handleListingTypeSelect = (nextType) => {
    setListingType(nextType);
    if (nextType === "Service" || nextType === "Business") {
      setCondition("Not applicable");
    } else if (condition === "Not applicable") {
      setCondition("Brand new");
    }
  };

  const handlePhotoUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;

    const remaining = Math.max(0, 6 - photoItems.length);
    if (remaining === 0) {
      toast.info("You can add up to 6 photos.");
      return;
    }

    const toProcess = files.slice(0, remaining);
    if (files.length > remaining) {
      toast.info(`Only ${remaining} more photo${remaining === 1 ? "" : "s"} can be added (max 6).`);
    }

    setIsUploading(true);
    try {
      const added = [];
      for (const file of toProcess) {
        const mime = (file.type || "").toLowerCase();
        const isAllowed =
          mime === "image/jpeg" ||
          mime === "image/jpg" ||
          mime === "image/png" ||
          /\.(jpe?g|png)$/i.test(file.name || "");
        if (!isAllowed) {
          toast.error("Only JPG and PNG images are allowed.");
          continue;
        }
        if (file.size > 5 * 1024 * 1024) {
          setUploadError({ reason: "size", fileName: file.name });
          continue;
        }
        added.push({
          file,
          previewUrl: URL.createObjectURL(file),
        });
      }
      if (added.length > 0) {
        setPhotoItems((prev) => [...prev, ...added].slice(0, 6));
        toast.success(
          added.length === 1 ? "Photo added." : `${added.length} photos added.`
        );
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleSaveDraft = () => {
    try {
      localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({
          listingType,
          title,
          category,
          subcategory,
          condition,
          description,
          price,
          priceType,
          whatsappLocal,
          faqs,
          fulfillment,
          pickupLocation,
          quantity,
          allowInAppChat,
          showWhatsappButton,
          acceptPayOnPickup,
        })
      );
      toast.success("Draft saved.");
    } catch {
      toast.error("Could not save draft.");
    }
  };

  const handleFaqPreset = (presetQuestion) => {
    const existingIndex = faqs.findIndex((f) => !f.question.trim());
    if (existingIndex >= 0) {
      setFaqs((prev) =>
        prev.map((item, idx) =>
          idx === existingIndex ? { ...item, question: presetQuestion } : item
        )
      );
    } else {
      setFaqs((prev) => [...prev, { question: presetQuestion, answer: "" }]);
    }
  };

  const handlePublish = async (e) => {
    if (e) e.preventDefault();
    const digits = whatsappLocal.replace(/\D/g, "");
    const normalizedPhone = formatSellerWhatsapp(
      digits ? `+234${digits}` : user?.whatsapp || ""
    );

    if (!title.trim() || !price || Number(price) <= 0 || digits.length < 7) {
      toast.error(
        "Please enter a listing name, a valid price, and your WhatsApp number."
      );
      return;
    }

    const filesToUpload = photoItems.map((p) => p.file).filter(Boolean);
    if (
      filesToUpload.length > 0 &&
      typeof navigator !== "undefined" &&
      navigator.onLine === false
    ) {
      setUploadError({
        reason: "offline",
        fileName: filesToUpload[0]?.name || "listing photo",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const refNo = generateRefNo();
      const sellerName =
        user?.full_name || user?.email?.split("@")[0] || "Student Seller";

      const listingPayload = {
        name: title.trim(),
        business_name: listingType === "Business" ? title.trim() : sellerName,
        listing_type: listingType,
        description: description.trim(),
        price: Number(price),
        price_type: priceType,
        category,
        subcategory,
        condition,
        image_url: "",
        images: [],
        photos: [],
        ref_no: refNo,
        seller: sellerName,
        uid: user?.id || "",
        seller_id: user?.id || "",
        whatsapp: normalizedPhone,
        faqs: faqs.filter((f) => f.question.trim() || f.answer.trim()),
        fulfillment,
        pickup_location: pickupLocation.trim(),
        quantity,
        allow_in_app_chat: allowInAppChat,
        show_whatsapp_button: showWhatsappButton,
        accept_pay_on_pickup: acceptPayOnPickup,
        rating: 5,
        seller_status: user?.seller_status || "unverified",
        status: "active",
      };

      if (isFirebaseConfigured) {
        const created = await createFirestoreListing(listingPayload, filesToUpload);
        if (user?.id) {
          await saveFirestoreUserProfile(user.id, {
            full_name: sellerName,
            name: sellerName,
            email: user.email || "",
            whatsapp: normalizedPhone,
            is_seller: true,
            faculty_department: user.faculty_department || "Faculty of Pharmacy",
          }).catch(() => null);
        }
        await pansMart.entities.Product.create({
          ...listingPayload,
          id: created.id,
          images: created.images,
          photos: created.images,
          image_url: created.image_url,
        }).catch(() => null);
      } else {
        const uploadedUrls = [];
        for (const file of filesToUpload) {
          try {
            const { file_uri } = await uploadImageSecurely(file);
            uploadedUrls.push(file_uri);
          } catch {
            const dataUrl = await new Promise((resolve) => {
              const reader = new FileReader();
              reader.onload = () =>
                resolve(typeof reader.result === "string" ? reader.result : "");
              reader.onerror = () => resolve("");
              reader.readAsDataURL(file);
            });
            if (dataUrl) uploadedUrls.push(dataUrl);
          }
        }
        await pansMart.entities.Product.create({
          ...listingPayload,
          images: uploadedUrls,
          photos: uploadedUrls,
          image_url: uploadedUrls[0] || "",
          status: "pending",
        });
      }

      photoItems.forEach((item) => {
        if (item?.previewUrl?.startsWith("blob:")) {
          URL.revokeObjectURL(item.previewUrl);
        }
      });
      setPhotoItems([]);

      await queryClient.invalidateQueries({ queryKey: ["products"] });

      if (user && (!user.is_seller || !user.whatsapp)) {
        await updateProfile({
          is_seller: true,
          whatsapp: user.whatsapp
            ? formatSellerWhatsapp(user.whatsapp)
            : normalizedPhone,
        }).catch(() => null);
      }

      localStorage.removeItem(DRAFT_STORAGE_KEY);
      toast.success("Listing published and sent for admin review!");
      navigate("/my-listings");
    } catch (error) {
      const message = String(error?.message || "");
      const isNetworkIssue =
        (typeof navigator !== "undefined" && navigator.onLine === false) ||
        /network|offline|failed to fetch|storage\/retry-limit-exceeded/i.test(
          `${error?.code || ""} ${message}`
        );
      if (isNetworkIssue) {
        setUploadError({
          reason: "offline",
          fileName: filesToUpload[0]?.name || "photo",
        });
      } else {
        toast.error(message || "Could not publish listing.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF5] text-[#2A0F19]">
      <div className="mx-auto w-full max-w-[430px] px-5 pt-5 pb-10">
        {/* 1. Top Bar */}
        <header className="flex items-center gap-3">
          <PansCircleIconButton
            icon={ChevronLeft}
            label="Go back to My listings"
            onClick={() => navigate("/my-listings")}
          />
          <h1 className="flex-1 font-sans text-[24px] leading-tight font-extrabold tracking-tight text-[#2A0F19]">
            New listing
          </h1>
          <button
            type="button"
            onClick={handleSaveDraft}
            className="font-sans text-[15px] font-bold text-[#660D2E] transition-opacity hover:opacity-80"
          >
            Save draft
          </button>
        </header>

        {/* 2. Tip Banner */}
        <div className="mt-4 flex items-center gap-3.5 rounded-[20px] border border-[#EFE3E7] bg-white p-3.5">
          <img
            src="/assets/illustrations/explore-cart.jpg"
            alt="A clear listing gets more chats"
            className="h-[66px] w-[82px] shrink-0 rounded-[12px] bg-[#FAFDF3] object-contain p-1 select-none"
          />
          <div className="min-w-0 flex-1">
            <h2 className="font-sans text-[15px] font-bold text-[#2A0F19]">
              A clear listing gets more chats
            </h2>
            <p className="mt-0.5 font-sans text-[13px] leading-snug text-[#5E4A52]">
              Add good photos, a fair price and honest details.
            </p>
          </div>
        </div>

        <form onSubmit={handlePublish} className="mt-6 space-y-6">
          {/* 3. Photos */}
          <section>
            <h2 className="font-sans text-[18px] font-bold text-[#2A0F19]">
              Photos
            </h2>
            <p className="mt-0.5 font-sans text-[13px] text-[#5E4A52]">
              Add up to 6. The first photo is your cover.
            </p>

            <input
              ref={photoInputRef}
              type="file"
              accept="image/jpeg,image/png,.jpg,.jpeg,.png"
              multiple
              className="hidden"
              onChange={handlePhotoUpload}
            />

            <button
              type="button"
              disabled={isUploading}
              onClick={() => photoInputRef.current?.click()}
              className="mt-3 flex w-full flex-col items-center justify-center rounded-[20px] border-[1.5px] border-dashed border-[#B9A5AD] bg-white px-4 py-6 text-center transition-colors hover:border-[#660D2E]"
            >
              <Upload className="h-6 w-6 text-[#660D2E]" strokeWidth={2} />
              <span className="mt-2 font-sans text-[15px] font-bold text-[#660D2E]">
                {isUploading ? "Uploading..." : "Add photos"}
              </span>
              <span className="mt-0.5 font-sans text-[12px] text-[#6B5A60]">
                JPG or PNG, up to 5 MB each
              </span>
            </button>

            <div className="mt-3 grid grid-cols-3 gap-2.5">
              {[0, 1, 2, 3, 4, 5].map((slotIdx) => {
                const photoSrc = photos[slotIdx];
                const isCover = slotIdx === 0;
                return (
                  <div
                    key={slotIdx}
                    className={`relative flex h-[76px] items-center justify-center overflow-hidden rounded-[16px] ${
                      photoSrc
                        ? "border border-[#EFE3E7] bg-white"
                        : isCover
                        ? "border border-[#EFE3E7] bg-[#F6E7EC]"
                        : "border-[1.5px] border-dashed border-[#B9A5AD] bg-white"
                    }`}
                  >
                    {photoSrc ? (
                      <>
                        <img
                          src={photoSrc}
                          alt={`Listing photo ${slotIdx + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          aria-label="Remove photo"
                          onClick={() =>
                            setPhotoItems((prev) => {
                              const removed = prev[slotIdx];
                              if (removed?.previewUrl?.startsWith("blob:")) {
                                URL.revokeObjectURL(removed.previewUrl);
                              }
                              return prev.filter((_, i) => i !== slotIdx);
                            })
                          }
                          className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-white"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </>
                    ) : isCover ? (
                      <button
                        type="button"
                        onClick={() => photoInputRef.current?.click()}
                        className="flex h-full w-full items-center justify-center"
                      >
                        <img
                          src="/assets/brand/logo-burgundy.png"
                          alt="Cover placeholder"
                          className="h-[34px] w-auto object-contain select-none"
                        />
                      </button>
                    ) : (
                      <button
                        type="button"
                        aria-label="Add photo"
                        onClick={() => photoInputRef.current?.click()}
                        className="flex h-full w-full items-center justify-center text-[#5E4A52]"
                      >
                        <Plus className="h-5 w-5" />
                      </button>
                    )}

                    {isCover && (
                      <span className="absolute right-0 bottom-0 left-0 bg-[#660D2E] py-0.5 text-center font-sans text-[11px] font-bold text-white">
                        Cover
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* 4. What are you listing? + Name */}
          <section className="space-y-4">
            <div>
              <h2 className="font-sans text-[18px] font-bold text-[#2A0F19]">
                What are you listing?
              </h2>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {LISTING_TYPES.map((t) => (
                  <PansChip
                    key={t}
                    selected={listingType === t}
                    onClick={() => handleListingTypeSelect(t)}
                  >
                    {t}
                  </PansChip>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="nl-title"
                className="block font-sans text-[15px] font-bold text-[#2A0F19]"
              >
                Name of product, service or business
              </label>
              <input
                id="nl-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Fresh puff-puff and chin-chin"
                required
                className="mt-2 h-[52px] w-full rounded-[15px] border-[1.5px] border-[#D9C9CF] bg-white px-4 font-sans text-[15px] text-[#2A0F19] placeholder:text-[#6B5A60] focus:border-[2px] focus:border-[#660D2E] focus:outline-none"
              />
            </div>
          </section>

          {/* 5. Category & Subcategory */}
          <section className="space-y-4">
            <div>
              <h2 className="font-sans text-[18px] font-bold text-[#2A0F19]">
                Category
              </h2>
              <p className="mt-0.5 font-sans text-[13px] text-[#5E4A52]">
                Pick the one that fits best.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <PansChip
                    key={cat}
                    selected={category === cat}
                    onClick={() => handleCategorySelect(cat)}
                  >
                    {cat}
                  </PansChip>
                ))}
              </div>
            </div>

            {subcategories.length > 0 && (
              <div>
                <p className="font-sans text-[14px] font-bold text-[#2A0F19]">
                  Subcategory{" "}
                  <span className="font-normal text-[#5E4A52]">
                    · {category}
                  </span>
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {subcategories.map((sub) => (
                    <PansChip
                      key={sub}
                      selected={subcategory === sub}
                      onClick={() => setSubcategory(sub)}
                    >
                      {sub}
                    </PansChip>
                  ))}
                </div>
                <p className="mt-2 font-sans text-[12px] text-[#6B5A60]">
                  Subcategories change with the category you pick. Categories
                  without subcategories skip this step.
                </p>
              </div>
            )}
          </section>

          {/* 6. Condition */}
          <section>
            <h2 className="font-sans text-[18px] font-bold text-[#2A0F19]">
              Condition
            </h2>
            <p className="mt-0.5 font-sans text-[13px] text-[#5E4A52]">
              Choose Not applicable for services and businesses.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {CONDITIONS.map((cond) => (
                <PansChip
                  key={cond}
                  selected={condition === cond}
                  onClick={() => setCondition(cond)}
                >
                  {cond}
                </PansChip>
              ))}
            </div>
          </section>

          {/* 7. Description */}
          <section>
            <label
              htmlFor="nl-description"
              className="block font-sans text-[18px] font-bold text-[#2A0F19]"
            >
              Description
            </label>
            <textarea
              id="nl-description"
              rows={4}
              maxLength={500}
              value={description}
              onChange={(e) => setDescription(e.target.value.slice(0, 500))}
              placeholder="Describe what you offer: what it is, sizes or flavours, what is included, how long it takes."
              className="mt-2 w-full resize-none rounded-[15px] border-[1.5px] border-[#D9C9CF] bg-white px-4 py-3 font-sans text-[15px] text-[#2A0F19] placeholder:text-[#6B5A60] focus:border-[2px] focus:border-[#660D2E] focus:outline-none"
            />
            <p className="mt-1 text-right font-sans text-[12px] text-[#6B5A60]">
              {description.length} / 500
            </p>
          </section>

          {/* 8. Price */}
          <section>
            <label
              htmlFor="nl-price"
              className="block font-sans text-[18px] font-bold text-[#2A0F19]"
            >
              Price
            </label>
            <div className="mt-2 flex h-[52px] items-center gap-2 rounded-[15px] border-[1.5px] border-[#D9C9CF] bg-white px-4 focus-within:border-[2px] focus-within:border-[#660D2E]">
              <span className="font-sans text-[16px] font-bold text-[#2A0F19]">
                ₦
              </span>
              <input
                id="nl-price"
                type="number"
                min="0"
                step="any"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0.00"
                required
                className="h-full w-full bg-transparent font-sans text-[15px] text-[#2A0F19] placeholder:text-[#6B5A60] focus:outline-none"
              />
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {PRICE_TYPES.map((pt) => (
                <PansChip
                  key={pt}
                  selected={priceType === pt}
                  onClick={() => setPriceType(pt)}
                >
                  {pt}
                </PansChip>
              ))}
            </div>
          </section>

          {/* 9. WhatsApp number */}
          <section>
            <h2 className="font-sans text-[18px] font-bold text-[#2A0F19]">
              WhatsApp number
            </h2>
            <p className="mt-0.5 font-sans text-[13px] text-[#5E4A52]">
              Buyers tap this to message you on WhatsApp. Use the number you
              are active on.
            </p>

            <div className="mt-3 flex items-center gap-2.5">
              <div className="flex h-[52px] shrink-0 items-center rounded-[15px] border-[1.5px] border-[#D9C9CF] bg-white px-4 font-sans text-[15px] font-bold text-[#2A0F19]">
                +234
              </div>
              <div className="flex h-[52px] flex-1 items-center gap-2.5 rounded-[15px] border-[1.5px] border-[#D9C9CF] bg-white px-3.5 focus-within:border-[2px] focus-within:border-[#660D2E]">
                <MessageSquare
                  className="h-5 w-5 shrink-0 text-[#5E4A52]"
                  strokeWidth={2}
                />
                <input
                  type="tel"
                  value={whatsappLocal}
                  onChange={(e) => setWhatsappLocal(e.target.value)}
                  placeholder="801 234 5678"
                  required
                  className="h-full w-full bg-transparent font-sans text-[15px] text-[#2A0F19] placeholder:text-[#6B5A60] focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* 10. FAQs */}
          <section>
            <h2 className="font-sans text-[18px] font-bold text-[#2A0F19]">
              FAQs
            </h2>
            <p className="mt-0.5 font-sans text-[13px] text-[#5E4A52]">
              Answer common questions so buyers do not have to ask.
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              {FAQ_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handleFaqPreset(preset)}
                  className="inline-flex h-[38px] items-center rounded-full border border-[#D9C9CF] bg-white px-4 font-sans text-[13px] font-semibold text-[#2A0F19] transition-colors hover:border-[#660D2E]"
                >
                  {preset}
                </button>
              ))}
            </div>

            <div className="mt-3 space-y-3">
              {faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="space-y-3 rounded-[20px] border border-[#EFE3E7] bg-white p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-sans text-[14px] font-bold text-[#2A0F19]">
                      FAQ {idx + 1}
                    </span>
                    {faqs.length > 1 && (
                      <button
                        type="button"
                        aria-label={`Remove FAQ ${idx + 1}`}
                        onClick={() =>
                          setFaqs((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-[#5E4A52] hover:text-[#B3261E]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="block font-sans text-[13px] font-bold text-[#2A0F19]">
                      Question
                    </label>
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) =>
                        setFaqs((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? { ...item, question: e.target.value }
                              : item
                          )
                        )
                      }
                      placeholder="e.g. Do you deliver?"
                      className="mt-1.5 h-[48px] w-full rounded-[14px] border-[1.5px] border-[#D9C9CF] bg-white px-3.5 font-sans text-[14px] text-[#2A0F19] placeholder:text-[#6B5A60] focus:border-[2px] focus:border-[#660D2E] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-sans text-[13px] font-bold text-[#2A0F19]">
                      Answer
                    </label>
                    <textarea
                      rows={2}
                      value={faq.answer}
                      onChange={(e) =>
                        setFaqs((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? { ...item, answer: e.target.value }
                              : item
                          )
                        )
                      }
                      placeholder="e.g. Yes, within the faculty."
                      className="mt-1.5 w-full resize-none rounded-[14px] border-[1.5px] border-[#D9C9CF] bg-white px-3.5 py-2.5 font-sans text-[14px] text-[#2A0F19] placeholder:text-[#6B5A60] focus:border-[2px] focus:border-[#660D2E] focus:outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                setFaqs((prev) => [...prev, { question: "", answer: "" }])
              }
              className="mt-3 flex h-[48px] w-full items-center justify-center gap-2 rounded-[16px] border-[1.5px] border-[#D9C9CF] bg-white font-sans text-[15px] font-bold text-[#660D2E] transition-colors hover:border-[#660D2E]"
            >
              <Plus className="h-4 w-4" />
              <span>Add another FAQ</span>
            </button>
          </section>

          {/* 11. Extra details */}
          <section className="space-y-4">
            <h2 className="font-sans text-[18px] font-bold text-[#2A0F19]">
              Extra details
            </h2>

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

            <div>
              <label
                htmlFor="nl-pickup"
                className="block font-sans text-[14px] font-bold text-[#2A0F19]"
              >
                Pickup location
              </label>
              <input
                id="nl-pickup"
                type="text"
                value={pickupLocation}
                onChange={(e) => setPickupLocation(e.target.value)}
                placeholder="e.g. Faculty entrance"
                className="mt-2 h-[52px] w-full rounded-[15px] border-[1.5px] border-[#D9C9CF] bg-white px-4 font-sans text-[15px] text-[#2A0F19] placeholder:text-[#6B5A60] focus:border-[2px] focus:border-[#660D2E] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-sans text-[14px] font-bold text-[#2A0F19]">
                  Quantity available
                </p>
                <p className="font-sans text-[12px] text-[#5E4A52]">
                  Skip for services
                </p>
              </div>
              <div className="flex h-[44px] items-center gap-2 rounded-[14px] border border-[#D9C9CF] bg-white px-2">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[#660D2E] hover:bg-[#F6E7EC]"
                >
                  <Minus className="h-4 w-4" strokeWidth={2.5} />
                </button>
                <span className="min-w-[20px] text-center font-sans text-[15px] font-bold text-[#2A0F19]">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[#660D2E] hover:bg-[#F6E7EC]"
                >
                  <Plus className="h-4 w-4" strokeWidth={2.5} />
                </button>
              </div>
            </div>

            {/* Settings Card */}
            <div className="divide-y divide-[#E4D6DB] overflow-hidden rounded-[20px] border border-[#EFE3E7] bg-white">
              <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                <div>
                  <p className="font-sans text-[15px] font-bold text-[#2A0F19]">
                    Allow in-app chat
                  </p>
                  <p className="font-sans text-[13px] text-[#5E4A52]">
                    Buyers can message you in Pans Mart
                  </p>
                </div>
                <PansSwitch
                  checked={true}
                  label="Allow in-app chat (always enabled)"
                  onChange={() =>
                    toast.info("In-app chat is always enabled on Pans Mart.")
                  }
                />
              </div>

              <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                <div>
                  <p className="font-sans text-[15px] font-bold text-[#2A0F19]">
                    Show WhatsApp button
                  </p>
                  <p className="font-sans text-[13px] text-[#5E4A52]">
                    Display your number on the listing
                  </p>
                </div>
                <PansSwitch
                  checked={showWhatsappButton}
                  label="Show WhatsApp button"
                  onChange={setShowWhatsappButton}
                />
              </div>

              <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                <div>
                  <p className="font-sans text-[15px] font-bold text-[#2A0F19]">
                    Accept pay on pickup
                  </p>
                  <p className="font-sans text-[13px] text-[#5E4A52]">
                    Buyers pay when they meet you
                  </p>
                </div>
                <PansSwitch
                  checked={acceptPayOnPickup}
                  label="Accept pay on pickup"
                  onChange={setAcceptPayOnPickup}
                />
              </div>
            </div>
          </section>

          {/* 12. Preview & Publish Buttons + Legal Caption */}
          <div className="space-y-3 pt-2">
            <GhostButton
              borderVariant="subtle"
              onClick={() => setShowPreview(true)}
            >
              Preview listing
            </GhostButton>

            <PrimaryButton type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Publishing..." : "Publish listing"}
            </PrimaryButton>

            <p className="pt-1 text-center font-sans text-[12px] leading-snug text-[#6B5A60]">
              By publishing you agree to the{" "}
              <span className="font-medium text-[#660D2E] underline">
                Terms of Service
              </span>{" "}
              and confirm this listing follows faculty rules.
            </p>
          </div>
        </form>
      </div>

      {/* Preview Listing Modal */}
      {showPreview && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShowPreview(false)}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 backdrop-blur-[1px] sm:items-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] w-full max-w-[400px] overflow-y-auto rounded-[24px] border border-[#EFE3E7] bg-white p-5 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#E4D6DB] pb-3">
              <h2 className="font-sans text-[18px] font-bold text-[#2A0F19]">
                Listing Preview
              </h2>
              <button
                type="button"
                aria-label="Close preview"
                onClick={() => setShowPreview(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D9C9CF] text-[#2A0F19]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div className="flex h-[150px] items-center justify-center overflow-hidden rounded-[18px] bg-[#F6E7EC]">
                {photos[0] ? (
                  <img
                    src={photos[0]}
                    alt={title || "Listing cover"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <img
                    src="/assets/brand/logo-burgundy.png"
                    alt="Pans Mart"
                    className="h-[60px] w-auto object-contain"
                  />
                )}
              </div>

              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-sans text-[12px] font-semibold text-[#5E4A52]">
                    {category}
                    {subcategory ? ` · ${subcategory}` : ""} · {condition}
                  </p>
                  <h3 className="mt-0.5 font-sans text-[18px] font-bold text-[#2A0F19]">
                    {title.trim() || "Untitled listing"}
                  </h3>
                </div>
                <span className="shrink-0 font-sans text-[18px] font-extrabold text-[#660D2E]">
                  {formatPrice(price || 0)}
                </span>
              </div>

              {description.trim() && (
                <p className="font-sans text-[14px] leading-relaxed text-[#5E4A52]">
                  {description.trim()}
                </p>
              )}

              <div className="pt-2">
                <PrimaryButton
                  disabled={isSubmitting}
                  onClick={() => {
                    setShowPreview(false);
                    handlePublish();
                  }}
                >
                  {isSubmitting ? "Publishing..." : "Publish listing"}
                </PrimaryButton>
              </div>
            </div>
          </div>
        </div>
      )}

      {uploadError && (
        <UploadFailedScreen
          isOverlay
          reason={uploadError.reason}
          fileName={uploadError.fileName}
          onRetry={() => {
            const r = uploadError.reason;
            setUploadError(null);
            if (r === "size") {
              photoInputRef.current?.click();
            }
          }}
          onClose={() => setUploadError(null)}
        />
      )}
    </div>
  );
}

export default Sell;
