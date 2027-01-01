import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bookmark,
  CheckCircle2,
  MessageCircle,
  RotateCcw,
  ShieldCheck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { pansMart } from "@/api/pansMartClient";
import { fetchActiveFirestoreListings, isFirebaseConfigured } from "@/firebase";
import { useAuth } from "@/lib/auth-context";
import {
  DEFAULT_CATEGORIES,
  SAMPLE_PRODUCTS,
  buildWhatsappLink,
  formatPrice,
} from "@/lib/utils";
import { useWishlist } from "@/components/ui/shoppe-assets";
import {
  GhostButton,
  LISTING_TINTS,
  PansChip,
  PansEmptyListings,
  PansListingCard,
  PansSearchBar,
  PrimaryButton,
} from "@/components/shared/PansMartComponents";
import { ListingGridSkeleton } from "@/components/LoadingSkeleton";

const EXPLORE_CHIPS = [
  "All",
  "Food & Snacks",
  "Fashion",
  "Beauty",
  "Study Materials",
  "Clinical Equipment",
  "Lab Coats & Scrubs",
];

const PRICE_TIERS = [
  { id: "all", label: "All Prices" },
  { id: "under-10k", label: "Under ₦10,000" },
  { id: "10k-25k", label: "₦10,000 – ₦25,000" },
  { id: "above-25k", label: "Above ₦25,000" },
];

export function Marketplace() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { wishlistIds } = useWishlist();

  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get("category") || "all"
  );
  const [selectedCondition, setSelectedCondition] = useState("all");
  const [selectedPriceTier, setSelectedPriceTier] = useState("all");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [wishlistOnly, setWishlistOnly] = useState(
    searchParams.get("wishlist") === "1"
  );
  const [sortBy, setSortBy] = useState("newest");
  const [showFilterSheet, setShowFilterSheet] = useState(false);
  const [selectedListing, setSelectedListing] = useState(null);
  const [isBuying, setIsBuying] = useState(false);

  useEffect(() => {
    setWishlistOnly(searchParams.get("wishlist") === "1");
    if (searchParams.get("category")) {
      setSelectedCategory(searchParams.get("category"));
    }
    if (searchParams.get("q") != null) {
      setSearchQuery(searchParams.get("q") || "");
    }
  }, [searchParams]);

  const { data: dbProducts = [], isLoading } = useQuery({
    queryKey: ["products", "marketplace-approved"],
    queryFn: async () => {
      try {
        if (isFirebaseConfigured) {
          const firestoreItems = await fetchActiveFirestoreListings(200);
          return firestoreItems.filter((item) => item.status === "active");
        }
        const list = await pansMart.entities.Product.filter(
          { status: "active" },
          "-created_date",
          200,
          0
        );
        return (list || []).filter((item) => item.status === "active");
      } catch {
        return [];
      }
    },
  });

  const { data: categories = DEFAULT_CATEGORIES } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      try {
        const list = await pansMart.entities.Category.list();
        return list && list.length > 0 ? list : DEFAULT_CATEGORIES;
      } catch {
        return DEFAULT_CATEGORIES;
      }
    },
  });

  const chipOptions = useMemo(() => {
    const set = new Set(EXPLORE_CHIPS);
    categories.forEach((cat) => {
      if (cat?.name) set.add(cat.name);
    });
    return Array.from(set);
  }, [categories]);

  const products = useMemo(() => {
    return dbProducts.filter((item) => item.status === "active");
  }, [dbProducts]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = products.filter((item) => {
      if (item.status !== "active") {
        return false;
      }

      if (wishlistOnly && !wishlistIds.includes(item.id)) {
        return false;
      }

      if (selectedCategory !== "all" && selectedCategory !== "All") {
        const cat = (item.category || "").toLowerCase();
        const sel = selectedCategory.toLowerCase();
        const matchesExact = cat === sel;
        const matchesStudy =
          (sel === "study materials" || sel === "study") &&
          (cat === "study" ||
            cat === "study materials" ||
            cat === "textbooks & manuals" ||
            cat === "study electronics");
        const matchesFashion =
          sel === "fashion" &&
          (cat === "fashion" || cat === "lab coats & scrubs");

        if (!matchesExact && !matchesStudy && !matchesFashion) {
          return false;
        }
      }

      if (selectedCondition !== "all" && item.condition !== selectedCondition) {
        return false;
      }

      if (verifiedOnly && item.seller_status !== "verified") {
        return false;
      }

      const price = Number(item.price) || 0;
      if (selectedPriceTier === "under-10k" && price >= 10000) return false;
      if (selectedPriceTier === "10k-25k" && (price < 10000 || price > 25000)) {
        return false;
      }
      if (selectedPriceTier === "above-25k" && price <= 25000) return false;

      if (!q) return true;

      const haystack = [
        item.name,
        item.business_name,
        item.description,
        item.category,
        item.seller,
        item.ref_no,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(q);
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "price-asc") {
        return (Number(a.price) || 0) - (Number(b.price) || 0);
      }
      if (sortBy === "price-desc") {
        return (Number(b.price) || 0) - (Number(a.price) || 0);
      }
      return (
        new Date(b.created_date || 0).getTime() -
        new Date(a.created_date || 0).getTime()
      );
    });
  }, [
    products,
    wishlistOnly,
    wishlistIds,
    selectedCategory,
    selectedCondition,
    selectedPriceTier,
    verifiedOnly,
    searchQuery,
    sortBy,
  ]);

  const handleCategoryChange = (value) => {
    const normalized = value === "All" ? "all" : value;
    setSelectedCategory(normalized);
    const next = new URLSearchParams(searchParams);
    if (normalized === "all") {
      next.delete("category");
    } else {
      next.set("category", normalized);
    }
    setSearchParams(next, { replace: true });
  };

  const toggleWishlistFilter = () => {
    const nextVal = !wishlistOnly;
    setWishlistOnly(nextVal);
    const next = new URLSearchParams(searchParams);
    if (nextVal) {
      next.set("wishlist", "1");
    } else {
      next.delete("wishlist");
    }
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedCondition("all");
    setSelectedPriceTier("all");
    setVerifiedOnly(false);
    setWishlistOnly(false);
    setSortBy("newest");
    setSearchParams({}, { replace: true });
  };

  const handleBuyOnWhatsapp = async (product) => {
    if (!product || isBuying) return;
    setIsBuying(true);

    const whatsappUrl = buildWhatsappLink({
      whatsapp: product.whatsapp,
      productName: product.name,
    });

    try {
      await Promise.allSettled([
        pansMart.functions.invoke("logWhatsappClick", {
          product_id: product.id,
          product_name: product.name,
          seller_id: product.seller_id || product.created_by || product.seller,
        }),
        pansMart.functions.invoke("notifySellerContact", {
          product_id: product.id,
          product_name: product.name,
          seller_id: product.seller_id || product.created_by || product.seller,
          buyer_name: user?.full_name || user?.email || "Student Buyer",
        }),
        pansMart.entities.Inquiry.create({
          product_id: product.id,
          product_name: product.name,
          product_image: product.image_url || "",
          product_price: Number(product.price) || 0,
          seller_name:
            product.seller || product.business_name || "Student Seller",
          seller_id: product.seller_id || "",
          seller_whatsapp: product.whatsapp || "",
          status: "inquiry",
          buyer_id: user?.id,
          created_date: new Date().toISOString(),
        }),
      ]);

      queryClient.invalidateQueries({ queryKey: ["inquiries"] });
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
      toast.success("Opening seller's WhatsApp chat...");
      setSelectedListing(null);
    } catch {
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    } finally {
      setIsBuying(false);
    }
  };

  const isChipSelected = (chip) => {
    if (chip === "All") {
      return selectedCategory === "all" || selectedCategory === "All";
    }
    return selectedCategory.toLowerCase() === chip.toLowerCase();
  };

  return (
    <div className="min-h-screen bg-[#FDFBF5] text-[#2A0F19]">
      {/* Mobile-first 390px–430px centered artboard container with 20px side padding */}
      <div className="mx-auto w-full max-w-[430px] px-5 pt-6 pb-8">
        {/* 1. Top Header: "Marketplace / Explore" + Saved Bookmark Button */}
        <header className="flex items-center justify-between gap-3">
          <div>
            <p className="font-sans text-[14px] leading-tight font-normal text-[#5E4A52]">
              Marketplace
            </p>
            <h1 className="mt-0.5 font-sans text-[28px] leading-tight font-extrabold tracking-tight text-[#2A0F19]">
              Explore
            </h1>
          </div>

          <button
            type="button"
            onClick={toggleWishlistFilter}
            aria-label={wishlistOnly ? "Show all listings" : "Show saved listings"}
            title={wishlistOnly ? "Showing saved listings" : "Saved listings"}
            className={`relative flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border transition-colors active:scale-95 ${
              wishlistOnly
                ? "border-[#660D2E] bg-[#660D2E] text-white"
                : "border-[#D9C9CF] bg-white text-[#2A0F19] hover:border-[#660D2E]/50"
            }`}
          >
            <Bookmark
              className={`h-5 w-5 ${wishlistOnly ? "fill-white" : ""}`}
              strokeWidth={2}
            />
            {wishlistIds.length > 0 && !wishlistOnly && (
              <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#660D2E] px-1 font-sans text-[10px] font-bold text-white">
                {wishlistIds.length}
              </span>
            )}
          </button>
        </header>

        {/* 2. Search + Filter Bar */}
        <div className="mt-5">
          <PansSearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            onSubmit={() => {}}
            onFilterClick={() => setShowFilterSheet((prev) => !prev)}
            placeholder="Search your faculty's listings"
          />
        </div>

        {/* Optional Expandable Filter Panel (Sort, Price Tier, Verified Sellers) */}
        {showFilterSheet && (
          <div className="mt-3 space-y-3 rounded-[20px] border border-[#EFE3E7] bg-white p-4 shadow-md">
            <div className="flex items-center justify-between border-b border-[#E4D6DB] pb-2.5">
              <span className="font-sans text-[15px] font-bold text-[#2A0F19]">
                Filter & Sort
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 font-sans text-[13px] font-semibold text-[#5E4A52] hover:text-[#2A0F19]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowFilterSheet(false)}
                  className="font-sans text-[13px] font-bold text-[#660D2E]"
                >
                  Done
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block font-sans text-[12px] font-semibold text-[#5E4A52]">
                  Sort by
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="h-[40px] w-full rounded-[12px] border border-[#D9C9CF] bg-white px-3 font-sans text-[13px] font-semibold text-[#2A0F19] focus:border-[#660D2E] focus:outline-none"
                >
                  <option value="newest">Newest first</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block font-sans text-[12px] font-semibold text-[#5E4A52]">
                  Price range
                </label>
                <select
                  value={selectedPriceTier}
                  onChange={(e) => setSelectedPriceTier(e.target.value)}
                  className="h-[40px] w-full rounded-[12px] border border-[#D9C9CF] bg-white px-3 font-sans text-[13px] font-semibold text-[#2A0F19] focus:border-[#660D2E] focus:outline-none"
                >
                  {PRICE_TIERS.map((tier) => (
                    <option key={tier.id} value={tier.id}>
                      {tier.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-[14px] bg-[#FDFBF5] px-3 py-2.5">
              <span className="flex items-center gap-2 font-sans text-[13px] font-semibold text-[#2A0F19]">
                <ShieldCheck className="h-4 w-4 text-[#660D2E]" />
                <span>Verified sellers only</span>
              </span>
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="h-4 w-4 accent-[#660D2E]"
              />
            </label>
          </div>
        )}

        {/* 3. Category Filter Chips */}
        <div
          role="tablist"
          aria-label="Explore categories"
          className="mt-4 -mr-5 flex items-center gap-2.5 overflow-x-auto pr-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {chipOptions.map((chip) => (
            <PansChip
              key={chip}
              selected={isChipSelected(chip)}
              onClick={() => handleCategoryChange(chip)}
            >
              {chip}
            </PansChip>
          ))}
        </div>

        {/* 4. Illustration Banner (/assets/illustrations/explore-cart.jpg) */}
        <div className="mt-5 flex items-center justify-center overflow-hidden rounded-[24px] bg-[#FAFDF3] px-4 py-2">
          <img
            src="/assets/illustrations/explore-cart.jpg"
            alt="Explore faculty listings"
            className="h-[184px] w-full object-contain select-none"
          />
        </div>

        {/* 5. "Fresh listings" Section & 2-Column Marketplace Grid */}
        <section className="mt-6">
          <div className="flex items-center justify-between">
            <h2 className="font-sans text-[18px] font-bold text-[#2A0F19]">
              {wishlistOnly ? "Saved listings" : "Fresh listings"}
            </h2>
            <button
              type="button"
              onClick={resetFilters}
              className="font-sans text-[15px] font-bold text-[#660D2E] transition-opacity hover:opacity-80"
            >
              See all
            </button>
          </div>

          {isLoading ? (
            <div className="mt-3.5">
              <ListingGridSkeleton count={4} />
            </div>
          ) : filteredProducts.length === 0 ? (
            <PansEmptyListings
              className="mt-3.5"
              title={
                wishlistOnly
                  ? "No saved listings yet"
                  : "No listings found"
              }
              description={
                wishlistOnly
                  ? "Tap the bookmark icon on any listing card to save it here."
                  : "Try clearing your search or selecting another category chip."
              }
              actionLabel="Show all listings"
              onAction={resetFilters}
            />
          ) : (
            <div className="mt-3.5 grid grid-cols-2 gap-3.5">
              {filteredProducts.map((item, idx) => (
                <PansListingCard
                  key={item.id}
                  product={item}
                  index={idx}
                  useLogoPlaceholder={false}
                  showBookmark={true}
                  showPrice={true}
                  onClick={(prod) =>
                    navigate(`/listing/${encodeURIComponent(prod.id)}`)
                  }
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Listing Detail & Direct Buy / Chat Modal */}
      {selectedListing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 backdrop-blur-[1px] sm:items-center"
          onClick={() => setSelectedListing(null)}
        >
          <div
            className="w-full max-w-[400px] overflow-hidden rounded-[24px] border border-[#EFE3E7] bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                backgroundColor:
                  LISTING_TINTS[
                    (selectedListing._tintIndex || 0) % LISTING_TINTS.length
                  ],
              }}
              className="relative flex h-[150px] w-full items-center justify-center"
            >
              <img
                src="/assets/brand/logo-burgundy.png"
                alt={selectedListing.seller || selectedListing.name}
                className="h-[64px] w-auto object-contain"
              />
              <button
                type="button"
                aria-label="Close"
                onClick={() => setSelectedListing(null)}
                className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#2A0F19]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-sans text-[13px] font-medium text-[#5E4A52]">
                    {selectedListing.category} ·{" "}
                    {selectedListing.condition || "Available"}
                  </p>
                  <h3 className="mt-0.5 font-sans text-[18px] font-bold text-[#2A0F19]">
                    {selectedListing.name}
                  </h3>
                  <p className="mt-0.5 flex items-center gap-1 font-sans text-[14px] font-semibold text-[#5E4A52]">
                    <span>
                      {selectedListing.business_name || selectedListing.seller}
                    </span>
                    {selectedListing.seller_status === "verified" && (
                      <CheckCircle2 className="h-4 w-4 text-[#660D2E]" />
                    )}
                  </p>
                </div>
                <span className="shrink-0 font-sans text-[18px] font-extrabold text-[#660D2E]">
                  {formatPrice(selectedListing.price)}
                </span>
              </div>

              {selectedListing.description && (
                <p className="font-sans text-[14px] leading-relaxed text-[#5E4A52]">
                  {selectedListing.description}
                </p>
              )}

              <div className="space-y-2.5 pt-2">
                <PrimaryButton
                  disabled={isBuying}
                  onClick={() => handleBuyOnWhatsapp(selectedListing)}
                >
                  <MessageCircle className="h-5 w-5" />
                  <span>
                    {isBuying ? "Opening WhatsApp..." : "Buy on WhatsApp"}
                  </span>
                </PrimaryButton>

                <GhostButton
                  onClick={() => {
                    const listingId = selectedListing.id;
                    setSelectedListing(null);
                    navigate(`/chats?productId=${encodeURIComponent(listingId)}`);
                  }}
                >
                  Chat with Seller
                </GhostButton>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Marketplace;
