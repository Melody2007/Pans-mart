import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, CheckCircle2, MessageCircle, X } from "lucide-react";
import { toast } from "sonner";
import { pansMart } from "@/api/pansMartClient";
import { fetchFirestoreListings, isFirebaseConfigured } from "@/firebase";
import { useAuth } from "@/lib/auth-context";
import {
  DEFAULT_CATEGORIES,
  SAMPLE_PRODUCTS,
  buildWhatsappLink,
  formatPrice,
} from "@/lib/utils";
import {
  GhostButton,
  LISTING_TINTS,
  PansChip,
  PansCircleIconButton,
  PansListingCard,
  PansSearchBar,
  PansStatusPill,
  PrimaryButton,
} from "@/components/shared/PansMartComponents";
import { ListingGridSkeleton } from "@/components/LoadingSkeleton";

const HOME_CHIPS = [
  "All",
  "Food & Snacks",
  "Fashion",
  "Study",
  "Clinical Equipment",
  "Lab Coats & Scrubs",
];

function getGreetingByHour() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function Home() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, refreshUser } = useAuth();

  // One-time welcome email for brand-new members (guarded by welcome_email_sent)
  useEffect(() => {
    if (!user || user.welcome_email_sent) return;
    let cancelled = false;
    (async () => {
      try {
        await pansMart.functions.invoke("sendWelcomeEmail", {
          userId: user.id,
          email: user.email,
          fullName: user.full_name,
        });
        if (!cancelled) await refreshUser();
      } catch {
        // Non-blocking
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user, refreshUser]);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedChip, setSelectedChip] = useState("All");
  const [selectedListing, setSelectedListing] = useState(null);
  const [isBuying, setIsBuying] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  // Fetch real listings from Firestore (with fallback to Pans Mart storage / sample products)
  const { data: dbListings = [], isLoading: loadingListings } = useQuery({
    queryKey: ["products", "home-recent"],
    queryFn: async () => {
      try {
        if (isFirebaseConfigured) {
          const firestoreItems = await fetchFirestoreListings(20);
          const visible = firestoreItems.filter(
            (item) =>
              item.status !== "rejected" &&
              item.status !== "hidden" &&
              item.status !== "sold"
          );
          if (visible.length > 0) return visible;
        }
        const items = await pansMart.entities.Product.filter(
          { status: "approved" },
          "-created_date",
          20,
          0
        );
        return items && items.length > 0 ? items : SAMPLE_PRODUCTS;
      } catch {
        return SAMPLE_PRODUCTS;
      }
    },
  });

  // Fetch real categories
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

  // Fetch member's real inquiries for notification preview
  const { data: inquiries = [] } = useQuery({
    queryKey: ["inquiries", user?.id],
    enabled: Boolean(user?.id),
    queryFn: async () => {
      try {
        return (await pansMart.entities.Inquiry.list("-created_date")) || [];
      } catch {
        return [];
      }
    },
  });

  // Combine chips shown in screens/Home.png with any DB categories
  const chipOptions = useMemo(() => {
    const set = new Set(HOME_CHIPS);
    categories.forEach((cat) => {
      if (cat?.name) set.add(cat.name);
    });
    return Array.from(set);
  }, [categories]);

  // Filter listings by selected category chip and search query
  const filteredListings = useMemo(() => {
    const source = dbListings.length > 0 ? dbListings : SAMPLE_PRODUCTS;
    return source.filter((item) => {
      const matchesChip =
        selectedChip === "All" ||
        item.category?.toLowerCase() === selectedChip.toLowerCase() ||
        (selectedChip === "Study" &&
          (item.category === "Study" ||
            item.category === "Textbooks & Manuals" ||
            item.category === "Study Electronics")) ||
        (selectedChip === "Fashion" &&
          (item.category === "Fashion" || item.category === "Lab Coats & Scrubs"));

      if (!matchesChip) return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      return (
        item.name?.toLowerCase().includes(q) ||
        item.business_name?.toLowerCase().includes(q) ||
        item.seller?.toLowerCase().includes(q) ||
        item.category?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q)
      );
    });
  }, [dbListings, selectedChip, searchQuery]);

  const avatarInitial = useMemo(() => {
    if (user?.full_name) {
      const ch = user.full_name.trim()[0];
      if (ch) return ch.toUpperCase();
    }
    return "P";
  }, [user]);

  const greetingText = getGreetingByHour();

  const handleSearchSubmit = (val) => {
    const q = (val ?? searchQuery).trim();
    if (q) {
      navigate(`/Marketplace?q=${encodeURIComponent(q)}`);
    } else {
      navigate("/Marketplace");
    }
  };

  // Core WhatsApp Buy flow (preserves lead logging + Inquiry record + WhatsApp DM redirect)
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
          seller_name: product.seller || product.business_name || "Student Seller",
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

  return (
    <div className="min-h-screen bg-[#FDFBF5] text-[#2A0F19]">
      {/* Mobile-first 390px–430px artboard container with 20px side padding */}
      <div className="mx-auto w-full max-w-[430px] px-5 pt-6 pb-8">
        {/* 1. Top Header: Burgundy Avatar + Greeting + Bell Notification Button */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <Link
              to="/profile"
              aria-label="My Profile"
              className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full bg-[#660D2E] font-sans text-[19px] font-bold text-white shadow-2xs transition-transform active:scale-95"
            >
              {avatarInitial}
            </Link>
            <div>
              <p className="font-sans text-[14px] leading-tight font-normal text-[#5E4A52]">
                {greetingText}
              </p>
              <h1 className="mt-0.5 font-sans text-[20px] leading-tight font-extrabold tracking-tight text-[#2A0F19]">
                What are you looking for?
              </h1>
            </div>
          </div>

          <PansCircleIconButton
            icon={Bell}
            hasUnreadDot={true}
            label="Notifications"
            onClick={() => navigate("/notifications")}
          />
        </header>

        {/* Notifications Drawer bound to real Inquiries */}
        {showNotifications && (
          <div className="mt-3 rounded-[20px] border border-[#EFE3E7] bg-white p-4 shadow-md">
            <div className="flex items-center justify-between border-b border-[#E4D6DB] pb-2.5">
              <span className="font-sans text-[15px] font-bold text-[#2A0F19]">
                Notifications
              </span>
              <button
                type="button"
                onClick={() => setShowNotifications(false)}
                className="font-sans text-[13px] font-bold text-[#660D2E]"
              >
                Close
              </button>
            </div>
            <div className="mt-2.5 space-y-2">
              {inquiries.length > 0 ? (
                inquiries.slice(0, 3).map((inq) => (
                  <Link
                    key={inq.id}
                    to="/order-history"
                    onClick={() => setShowNotifications(false)}
                    className="flex items-center justify-between rounded-[14px] bg-[#FBF1F4] px-3 py-2.5"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="truncate font-sans text-[14px] font-semibold text-[#2A0F19]">
                        {inq.product_name}
                      </p>
                      <p className="truncate font-sans text-[12px] text-[#5E4A52]">
                        Seller: {inq.seller_name}
                      </p>
                    </div>
                    <PansStatusPill status={inq.status}>
                      {inq.status === "purchased" ? "Ready for pickup" : "Pending"}
                    </PansStatusPill>
                  </Link>
                ))
              ) : (
                <div className="rounded-[14px] bg-[#FBF1F4] px-3 py-2.5">
                  <p className="font-sans text-[13px] font-semibold text-[#2A0F19]">
                    No new notifications yet
                  </p>
                  <p className="mt-0.5 font-sans text-[12px] text-[#5E4A52]">
                    Tap any listing below to message the seller directly.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 2. Search + Filter Bar */}
        <div className="mt-5">
          <PansSearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            onSubmit={handleSearchSubmit}
            onFilterClick={() => navigate("/Marketplace")}
            placeholder="Search your faculty's listings"
          />
        </div>

        {/* 3. Category Filter Chips */}
        <div
          role="tablist"
          aria-label="Listing categories"
          className="mt-4 -mr-5 flex items-center gap-2.5 overflow-x-auto pr-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {chipOptions.map((chip) => (
            <PansChip
              key={chip}
              selected={selectedChip === chip}
              onClick={() => setSelectedChip(chip)}
            >
              {chip}
            </PansChip>
          ))}
        </div>

        {/* 4. Hero Banner (/assets/illustrations/home-skate.jpg + "List your business") */}
        <div className="relative mt-5 overflow-hidden rounded-[24px] bg-[#8D7BF6]">
          <img
            src="/assets/illustrations/home-skate.jpg"
            alt="List your business on Pans Mart"
            className="h-[202px] w-full object-cover object-center select-none"
          />
          <button
            type="button"
            onClick={() => navigate("/Sell")}
            className="absolute bottom-4 left-4 inline-flex h-[44px] items-center justify-center rounded-full bg-white px-6 font-sans text-[15px] font-bold text-[#660D2E] shadow-sm transition-transform hover:scale-[1.02] active:scale-95"
          >
            List your business
          </button>
        </div>

        {/* 5. Recent Listings Section */}
        <section className="mt-7">
          <div className="flex items-center justify-between">
            <h2 className="font-sans text-[18px] font-bold text-[#2A0F19]">
              Recent listings
            </h2>
            <Link
              to="/Marketplace"
              className="font-sans text-[15px] font-bold text-[#660D2E] transition-opacity hover:opacity-80"
            >
              See all
            </Link>
          </div>

          {loadingListings ? (
            <div className="mt-3.5">
              <ListingGridSkeleton count={2} />
            </div>
          ) : filteredListings.length === 0 ? (
            <div className="mt-3.5 rounded-[20px] border border-[#EFE3E7] bg-white p-6 text-center">
              <p className="font-sans text-[15px] font-semibold text-[#2A0F19]">
                No listings match your filter
              </p>
              <p className="mt-1 font-sans text-[13px] text-[#5E4A52]">
                Try clearing your search or selecting another category chip.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedChip("All");
                  setSearchQuery("");
                }}
                className="mt-3 font-sans text-[14px] font-bold text-[#660D2E]"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="mt-3.5 grid grid-cols-2 gap-3.5">
              {filteredListings.slice(0, 6).map((item, idx) => (
                <PansListingCard
                  key={item.id}
                  product={item}
                  index={idx}
                  useLogoPlaceholder={false}
                  showBookmark={false}
                  showPrice={false}
                  onClick={(prod) =>
                    navigate(`/listing/${encodeURIComponent(prod.id)}`)
                  }
                />
              ))}
            </div>
          )}
        </section>

        {/* 6. "Chat with sellers" Card (/assets/illustrations/home-chat.jpg) */}
        <section className="mt-5">
          <div
            role="button"
            tabIndex={0}
            onClick={() => navigate("/chats")}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                navigate("/chats");
              }
            }}
            className="flex cursor-pointer items-center gap-4 rounded-[24px] border border-[#EFE3E7] bg-white p-4 transition-colors hover:border-[#D9C9CF] active:scale-[0.99]"
          >
            <img
              src="/assets/illustrations/home-chat.jpg"
              alt="Chat with sellers"
              className="h-[88px] w-[116px] shrink-0 object-contain select-none"
            />
            <div className="min-w-0 flex-1">
              <h3 className="font-sans text-[18px] font-bold text-[#2A0F19]">
                Chat with sellers
              </h3>
              <p className="mt-1 font-sans text-[15px] leading-snug font-normal text-[#5E4A52]">
                Message them directly, no group scrolling.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Listing Detail & Direct WhatsApp Buy Modal */}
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
              className="relative flex h-[180px] w-full items-center justify-center overflow-hidden"
            >
              {(selectedListing.images?.[0] ||
                selectedListing.photos?.[0] ||
                selectedListing.image_url) ? (
                <img
                  src={
                    selectedListing.images?.[0] ||
                    selectedListing.photos?.[0] ||
                    selectedListing.image_url
                  }
                  alt={selectedListing.name || selectedListing.seller}
                  className="h-full w-full object-cover"
                />
              ) : (
                <img
                  src="/assets/brand/logo-burgundy.png"
                  alt={selectedListing.seller || selectedListing.name}
                  className="h-[64px] w-auto object-contain"
                />
              )}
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
                    {selectedListing.category} · {selectedListing.condition || "Available"}
                  </p>
                  <h3 className="mt-0.5 font-sans text-[18px] font-bold text-[#2A0F19]">
                    {selectedListing.name}
                  </h3>
                  <p className="mt-0.5 flex items-center gap-1 font-sans text-[14px] font-semibold text-[#5E4A52]">
                    <span>
                      {selectedListing.seller || selectedListing.business_name}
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
                  <span>{isBuying ? "Opening WhatsApp..." : "Buy on WhatsApp"}</span>
                </PrimaryButton>

                <GhostButton
                  onClick={() => {
                    const listingId = selectedListing.id;
                    setSelectedListing(null);
                    navigate(`/listing/${encodeURIComponent(listingId)}`);
                  }}
                >
                  View Listing Details
                </GhostButton>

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

export default Home;
