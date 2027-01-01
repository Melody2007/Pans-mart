import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Bookmark,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Flag,
  MessageSquare,
  Share2,
} from "lucide-react";
import { toast } from "sonner";
import { pansMart } from "@/api/pansMartClient";
import {
  fetchFirestoreListingById,
  fetchFirestoreListings,
  fetchFirestoreUserById,
  isFirebaseConfigured,
} from "@/firebase";
import {
  SAMPLE_PRODUCTS,
  buildWhatsappLink,
  formatDate,
  formatPrice,
} from "@/lib/utils";
import { useWishlist } from "@/components/ui/shoppe-assets";
import {
  LISTING_TINTS,
  PansCircleIconButton,
  PansListingCard,
} from "@/components/shared/PansMartComponents";

const DEFAULT_FAQS = [
  {
    question: "Do you deliver?",
    answer: "Yes, within the faculty. Message me to arrange a time.",
  },
  {
    question: "How do I pay?",
    answer:
      "You can pay on pickup or via bank transfer at checkout and send your receipt in chat.",
  },
  {
    question: "Can I return it?",
    answer:
      "Please inspect the item thoroughly when meeting at the faculty before confirming.",
  },
];

export function ListingDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isWishlisted, toggle } = useWishlist();

  const [activeSlide, setActiveSlide] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState(0);
  const galleryRef = useRef(null);

  // Fetch requested Firestore listing document directly
  const { data: directListing, isLoading: loadingDirect } = useQuery({
    queryKey: ["listing", id],
    enabled: Boolean(isFirebaseConfigured && id),
    queryFn: () => fetchFirestoreListingById(id),
  });

  // Fetch marketplace products (Firestore first, merged with local/sample products)
  const { data: products = SAMPLE_PRODUCTS, isLoading } = useQuery({
    queryKey: ["products", "listing-details-all", id],
    queryFn: async () => {
      const merged = [];
      const seen = new Set();
      const pushUnique = (item) => {
        if (!item || !item.id || seen.has(item.id)) return;
        seen.add(item.id);
        merged.push(item);
      };

      if (isFirebaseConfigured) {
        if (id) {
          const single = await fetchFirestoreListingById(id);
          if (single) pushUnique(single);
        }
        const firestoreList = await fetchFirestoreListings(200);
        firestoreList.forEach(pushUnique);
      }

      try {
        const list = await pansMart.entities.Product.filter(
          { status: "approved" },
          "-created_date",
          200,
          0
        );
        (list || []).forEach(pushUnique);
      } catch {
        // ignore local fetch error
      }

      SAMPLE_PRODUCTS.forEach(pushUnique);
      return merged.length > 0 ? merged : SAMPLE_PRODUCTS;
    },
  });

  const listing = useMemo(() => {
    if (directListing) return directListing;
    const all = products.length > 0 ? products : SAMPLE_PRODUCTS;
    return all.find((p) => p.id === id) || all[0] || SAMPLE_PRODUCTS[0];
  }, [directListing, products, id]);

  const sellerId = listing?.uid || listing?.seller_id || "";

  // Fetch seller profile from Firestore users/{sellerId}
  const { data: sellerProfile } = useQuery({
    queryKey: ["firestore-user", sellerId],
    enabled: Boolean(isFirebaseConfigured && sellerId),
    queryFn: () => fetchFirestoreUserById(sellerId),
  });

  const listingIndex = useMemo(() => {
    const all = products.length > 0 ? products : SAMPLE_PRODUCTS;
    const idx = all.findIndex((p) => p.id === listing?.id);
    return idx >= 0 ? idx : 0;
  }, [products, listing]);

  // Seller reviews
  const { data: sellerReviews = [] } = useQuery({
    queryKey: ["seller-reviews", listing?.seller_id],
    enabled: Boolean(listing?.seller_id),
    queryFn: async () => {
      try {
        return (
          (await pansMart.entities.Review.filter(
            { seller_id: listing.seller_id },
            "-created_date",
            20,
            0
          )) || []
        );
      } catch {
        return [];
      }
    },
  });

  const similarListings = useMemo(() => {
    const all = products.length > 0 ? products : SAMPLE_PRODUCTS;
    return all.filter((p) => p.id !== listing?.id).slice(0, 4);
  }, [products, listing]);

  const slides = useMemo(() => {
    if (Array.isArray(listing?.images) && listing.images.length > 0) {
      return listing.images;
    }
    if (Array.isArray(listing?.photos) && listing.photos.length > 0) {
      return listing.photos;
    }
    if (listing?.image_url) {
      return [listing.image_url];
    }
    return ["placeholder"];
  }, [listing]);

  useEffect(() => {
    setActiveSlide(0);
    if (galleryRef.current) {
      galleryRef.current.scrollLeft = 0;
    }
  }, [listing?.id]);

  const scrollToSlide = (idx) => {
    const clamped = Math.max(0, Math.min(slides.length - 1, idx));
    setActiveSlide(clamped);
    const el = galleryRef.current;
    if (el && el.clientWidth > 0) {
      el.scrollTo({ left: clamped * el.clientWidth, behavior: "smooth" });
    }
  };

  const handleGalleryScroll = () => {
    const el = galleryRef.current;
    if (!el || el.clientWidth <= 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    const clamped = Math.max(0, Math.min(slides.length - 1, idx));
    if (clamped !== activeSlide) {
      setActiveSlide(clamped);
    }
  };

  const saved = listing?.id ? isWishlisted(listing.id) : false;
  const sellerName =
    sellerProfile?.full_name ||
    sellerProfile?.name ||
    sellerProfile?.displayName ||
    listing?.seller ||
    listing?.business_name ||
    "Student Seller";
  const sellerFaculty =
    sellerProfile?.faculty_department || "Faculty of Pharmacy";
  const sellerWhatsapp = listing?.whatsapp || sellerProfile?.whatsapp || "";
  const sellerInitial = (sellerName.trim()[0] || "S").toUpperCase();

  const faqsList =
    Array.isArray(listing?.faqs) && listing.faqs.length > 0
      ? listing.faqs
      : DEFAULT_FAQS;

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: listing?.name || "Pans Mart Listing",
          url,
        });
        return;
      } catch {
        // user cancelled or unsupported
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Listing link copied!");
    } catch {
      toast.info("Copy the URL from your browser bar to share.");
    }
  };

  const handleWhatsappClick = () => {
    if (!listing) return;
    const waUrl = buildWhatsappLink({
      whatsapp: sellerWhatsapp,
      productName: listing.name,
    });
    if (!waUrl) {
      toast.error("Seller WhatsApp number is not available.");
      return;
    }
    pansMart.functions
      .invoke("logWhatsappClick", {
        product_id: listing.id,
        product_name: listing.name,
        seller_id: sellerId || listing.created_by || sellerName,
      })
      .catch(() => null);
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  if (loadingDirect && !directListing && isLoading) {
    return (
      <div className="min-h-screen bg-[#FDFBF5] p-5">
        <div className="mx-auto max-w-[430px] space-y-4">
          <div className="h-[260px] animate-pulse rounded-[24px] bg-white" />
          <div className="h-32 animate-pulse rounded-[20px] bg-white" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFBF5] pb-[92px] text-[#2A0F19]">
      <div className="mx-auto w-full max-w-[430px]">
        {/* 1. Top Hero Gallery */}
        <div
          style={{
            backgroundColor: LISTING_TINTS[listingIndex % LISTING_TINTS.length],
          }}
          className="relative flex h-[276px] w-full items-center justify-center overflow-hidden"
        >
          {/* Top Action Overlay */}
          <div className="absolute top-5 right-5 left-5 z-10 flex items-center justify-between">
            <PansCircleIconButton
              icon={ChevronLeft}
              label="Go back"
              onClick={() => navigate(-1)}
            />
            <div className="flex items-center gap-2.5">
              <PansCircleIconButton
                icon={Share2}
                label="Share listing"
                onClick={handleShare}
              />
              <button
                type="button"
                aria-label={saved ? "Remove from saved" : "Save listing"}
                onClick={() => {
                  if (listing?.id) toggle(listing.id);
                }}
                className="flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#D9C9CF] bg-white text-[#660D2E] transition-transform active:scale-95"
              >
                <Bookmark
                  className={`h-5 w-5 ${saved ? "fill-[#660D2E]" : ""}`}
                  strokeWidth={2}
                />
              </button>
            </div>
          </div>

          {/* Swipeable Slide Track */}
          <div
            ref={galleryRef}
            onScroll={handleGalleryScroll}
            className="flex h-full w-full snap-x snap-mandatory overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {slides.map((slide, idx) => (
              <div
                key={`${idx}-${typeof slide === "string" ? slide.slice(0, 32) : idx}`}
                className="flex h-full w-full shrink-0 snap-center items-center justify-center"
              >
                {slide && slide !== "placeholder" ? (
                  <img
                    src={slide}
                    alt={`${listing?.name || "Listing photo"} ${idx + 1}`}
                    className="h-full w-full object-cover select-none"
                    draggable={false}
                  />
                ) : (
                  <img
                    src="/assets/brand/logo-burgundy.png"
                    alt={listing?.name || "Pans Mart"}
                    className="h-[84px] w-auto object-contain select-none"
                  />
                )}
              </div>
            ))}
          </div>

          {/* Left / Right Arrows (for multi-image listings) */}
          {slides.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                disabled={activeSlide === 0}
                onClick={() => scrollToSlide(activeSlide - 1)}
                className="absolute top-1/2 left-3 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-[#2A0F19] shadow-sm transition-opacity disabled:opacity-30"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                disabled={activeSlide === slides.length - 1}
                onClick={() => scrollToSlide(activeSlide + 1)}
                className="absolute top-1/2 right-3 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-[#2A0F19] shadow-sm transition-opacity disabled:opacity-30"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          {/* Bottom Dots & Counter */}
          {slides.length > 1 && (
            <div className="absolute right-4 bottom-4 left-4 z-10 flex items-center justify-center">
              <div className="flex items-center gap-1.5">
                {slides.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Photo ${idx + 1}`}
                    onClick={() => scrollToSlide(idx)}
                    className={
                      idx === activeSlide
                        ? "h-[6px] w-[22px] rounded-full bg-[#660D2E] transition-all"
                        : "h-[6px] w-[6px] rounded-full bg-white/80 transition-all"
                    }
                  />
                ))}
              </div>

              <span className="absolute right-0 rounded-full bg-[#2A0F19]/65 px-2.5 py-0.5 font-sans text-[11px] font-bold text-white">
                {activeSlide + 1} / {slides.length}
              </span>
            </div>
          )}
        </div>

        {/* 2. Main Details Body */}
        <div className="space-y-6 px-5 pt-5">
          {/* Price + Badges + Title */}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-sans text-[24px] leading-none font-extrabold text-[#660D2E]">
                {formatPrice(listing?.price || 0)}
              </span>
              <span className="rounded-[10px] bg-[#FFE9BF] px-2.5 py-1 font-sans text-[12px] font-bold text-[#7A4A00]">
                {listing?.price_type || "Negotiable"}
              </span>
              <span className="rounded-[10px] bg-[#DDF1E3] px-2.5 py-1 font-sans text-[12px] font-bold text-[#1B5E20]">
                {listing?.condition || "Brand new"}
              </span>
            </div>

            <h1 className="mt-2.5 font-sans text-[22px] leading-tight font-extrabold tracking-tight text-[#2A0F19]">
              {listing?.name || listing?.business_name}
            </h1>
            <p className="mt-1 font-sans text-[14px] text-[#5E4A52]">
              {listing?.category || "Marketplace"}
              {listing?.subcategory ? ` · ${listing.subcategory}` : ""}
            </p>
            <p className="mt-0.5 font-sans text-[13px] text-[#6B5A60]">
              Posted {formatDate(listing?.created_date)} ·{" "}
              {listing?.fulfillment || "Pick up on campus"}
            </p>
          </div>

          {/* Seller Card */}
          <button
            type="button"
            onClick={() => {
              const sid = sellerId || sellerName || "seller";
              navigate(`/seller/${encodeURIComponent(sid)}`);
            }}
            className="flex w-full items-center gap-3.5 rounded-[20px] border border-[#EFE3E7] bg-white px-4 py-3.5 text-left transition-colors hover:border-[#D9C9CF]"
          >
            <div className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full bg-[#660D2E] font-sans text-[18px] font-bold text-white">
              {sellerInitial}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-sans text-[15px] font-bold text-[#2A0F19]">
                {sellerName}
              </p>
              <p className="mt-0.5 truncate font-sans text-[13px] text-[#5E4A52]">
                {sellerFaculty} ·{" "}
                {sellerReviews.length > 0
                  ? `${sellerReviews.length} review${
                      sellerReviews.length === 1 ? "" : "s"
                    }`
                  : "No reviews yet"}
              </p>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-[#5E4A52]" />
          </button>

          {/* Description */}
          <section>
            <h2 className="font-sans text-[18px] font-bold text-[#2A0F19]">
              Description
            </h2>
            <p className="mt-1.5 font-sans text-[15px] leading-relaxed text-[#5E4A52]">
              {listing?.description ||
                "Clean and well-kept listing available for pickup within the faculty."}
            </p>
          </section>

          {/* Details Key-Value List */}
          <section>
            <h2 className="font-sans text-[18px] font-bold text-[#2A0F19]">
              Details
            </h2>
            <div className="mt-2 divide-y divide-[#E4D6DB]">
              {[
                { label: "Condition", value: listing?.condition || "Brand new" },
                {
                  label: "Category",
                  value: listing?.category || "Marketplace",
                },
                {
                  label: "Quantity available",
                  value: String(listing?.quantity ?? 1),
                },
                {
                  label: "Pickup",
                  value: listing?.pickup_location || "Faculty entrance",
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between py-3 font-sans text-[14px]"
                >
                  <span className="text-[#5E4A52]">{row.label}</span>
                  <span className="font-bold text-[#2A0F19]">{row.value}</span>
                </div>
              ))}
            </div>
          </section>

          {/* FAQs Accordion */}
          <section>
            <h2 className="font-sans text-[18px] font-bold text-[#2A0F19]">
              FAQs
            </h2>
            <div className="mt-3 divide-y divide-[#E4D6DB] overflow-hidden rounded-[20px] border border-[#EFE3E7] bg-white">
              {faqsList.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={idx}>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenFaqIdx((prev) => (prev === idx ? -1 : idx))
                      }
                      className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
                    >
                      <span
                        className={`font-sans text-[15px] font-bold ${
                          isOpen ? "text-[#660D2E]" : "text-[#2A0F19]"
                        }`}
                      >
                        {faq.question}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="h-5 w-5 shrink-0 text-[#660D2E]" />
                      ) : (
                        <ChevronDown className="h-5 w-5 shrink-0 text-[#5E4A52]" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-3.5 font-sans text-[14px] leading-relaxed text-[#5E4A52]">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Stay Safe Card */}
          <div className="flex items-center gap-3.5 rounded-[20px] border border-[#F3E6C9] bg-[#FBF1DD] p-4">
            <img
              src="/assets/illustrations/forgot-lock.jpg"
              alt="Stay safe"
              className="h-[68px] w-[78px] shrink-0 object-contain mix-blend-multiply select-none"
            />
            <div className="min-w-0 flex-1">
              <h3 className="font-sans text-[15px] font-bold text-[#2A0F19]">
                Stay safe
              </h3>
              <p className="mt-0.5 font-sans text-[13px] leading-snug text-[#5E4A52]">
                Meet on campus, check the item first, and keep your chat and
                payment inside Pans Mart.
              </p>
            </div>
          </div>

          {/* Similar Listings */}
          {similarListings.length > 0 && (
            <section>
              <h2 className="font-sans text-[18px] font-bold text-[#2A0F19]">
                Similar listings
              </h2>
              <div className="mt-3 grid grid-cols-2 gap-3.5">
                {similarListings.slice(0, 2).map((item, idx) => (
                  <PansListingCard
                    key={item.id}
                    product={item}
                    index={idx + 2}
                    showBookmark={false}
                    showPrice={true}
                    onClick={(prod) => {
                      setActiveSlide(0);
                      navigate(`/listing/${encodeURIComponent(prod.id)}`);
                    }}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Report this listing */}
          <div className="pb-2 text-center">
            <button
              type="button"
              onClick={() => navigate("/contact")}
              className="inline-flex items-center gap-2 py-2 font-sans text-[14px] font-bold text-[#B3261E] hover:opacity-80"
            >
              <Flag className="h-4 w-4" strokeWidth={2} />
              <span>Report this listing</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. Sticky Bottom Action Bar: Chat, WhatsApp, Buy now */}
      <div className="fixed right-0 bottom-0 left-0 z-40 border-t border-[#E4D6DB] bg-white px-4 py-3">
        <div className="mx-auto flex max-w-[430px] items-center gap-2.5">
          <button
            type="button"
            aria-label="Chat with seller"
            onClick={() =>
              navigate(
                `/chats?productId=${encodeURIComponent(listing?.id || "")}`
              )
            }
            className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-[14px] border border-[#D9C9CF] bg-white text-[#2A0F19] transition-colors hover:border-[#660D2E]/50 active:scale-95"
          >
            <MessageSquare className="h-5 w-5" strokeWidth={2} />
          </button>

          <button
            type="button"
            onClick={handleWhatsappClick}
            className="h-[48px] flex-1 rounded-[14px] border border-[#D9C9CF] bg-white px-4 font-sans text-[15px] font-bold text-[#2A0F19] transition-colors hover:border-[#660D2E]/50 active:scale-[0.99]"
          >
            WhatsApp
          </button>

          <button
            type="button"
            onClick={() =>
              navigate(
                `/checkout?productId=${encodeURIComponent(listing?.id || "")}`
              )
            }
            className="h-[48px] flex-[1.2] rounded-[14px] bg-[#660D2E] px-5 font-sans text-[15px] font-bold text-white transition-opacity hover:opacity-95 active:scale-[0.99]"
          >
            Buy now
          </button>
        </div>
      </div>
    </div>
  );
}

export default ListingDetails;
