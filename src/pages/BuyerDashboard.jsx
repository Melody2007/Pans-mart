import React, { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Bell, ChevronLeft, ShoppingBag } from "lucide-react";
import { pansMart } from "@/api/pansMartClient";
import { fetchFirestoreListings, isFirebaseConfigured } from "@/firebase";
import { useAuth } from "@/lib/auth-context";
import { SAMPLE_PRODUCTS } from "@/lib/utils";
import { useWishlist } from "@/components/ui/shoppe-assets";
import {
  PansCircleIconButton,
  PansListingCard,
  PansMetricCard,
  PansStatusPill,
  SmallButton,
} from "@/components/shared/PansMartComponents";

const CHAT_STORAGE_KEY = "pansmart_conversations_v1";

function getStoredChatIds() {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CHAT_STORAGE_KEY);
    return raw ? Object.keys(JSON.parse(raw)) : [];
  } catch {
    return [];
  }
}

function SectionHeader({ title, to, linkLabel = "See all" }) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="font-sans text-[18px] font-bold text-[#2A0F19]">{title}</h2>
      {to && (
        <Link
          to={to}
          className="font-sans text-[15px] font-bold text-[#660D2E] transition-opacity hover:opacity-80"
        >
          {linkLabel}
        </Link>
      )}
    </div>
  );
}

export function BuyerDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { wishlistIds } = useWishlist();

  // Real buyer inquiries / orders
  const { data: inquiries = [], isLoading: loadingOrders } = useQuery({
    queryKey: ["inquiries", user?.id],
    enabled: Boolean(user?.id),
    queryFn: async () => {
      try {
        return (await pansMart.entities.Inquiry.list("-created_date", 100, 0)) || [];
      } catch {
        return [];
      }
    },
  });

  // Listings, used to resolve the buyer's saved items
  const { data: listings = SAMPLE_PRODUCTS, isLoading: loadingListings } = useQuery({
    queryKey: ["products", "marketplace-approved"],
    queryFn: async () => {
      try {
        if (isFirebaseConfigured) {
          const firestoreItems = await fetchFirestoreListings(200);
          const visible = firestoreItems.filter(
            (item) =>
              item.status !== "rejected" &&
              item.status !== "hidden" &&
              item.status !== "sold"
          );
          if (visible.length > 0) return visible;
        }
        const list = await pansMart.entities.Product.filter(
          { status: "approved" },
          "-created_date",
          200,
          0
        );
        return list && list.length > 0 ? list : SAMPLE_PRODUCTS;
      } catch {
        return SAMPLE_PRODUCTS;
      }
    },
  });

  const activeOrders = useMemo(
    () => inquiries.filter((i) => i.status !== "purchased"),
    [inquiries]
  );
  const completedOrders = useMemo(
    () => inquiries.filter((i) => i.status === "purchased"),
    [inquiries]
  );

  // Open chats = listings the buyer has an active inquiry on or has messaged
  const openChats = useMemo(() => {
    const ids = new Set(getStoredChatIds());
    activeOrders.forEach((i) => i.product_id && ids.add(i.product_id));
    return ids.size;
  }, [activeOrders]);

  const savedItems = useMemo(
    () => listings.filter((item) => wishlistIds.includes(item.id)),
    [listings, wishlistIds]
  );

  return (
    <div className="min-h-screen bg-[#FDFBF5] text-[#2A0F19]">
      <div className="mx-auto w-full max-w-[430px] px-5 pt-5 pb-8">
        {/* 1. Top Bar: Back + Title + Bell */}
        <header className="flex items-center gap-3">
          <PansCircleIconButton
            icon={ChevronLeft}
            label="Go back"
            onClick={() => navigate(-1)}
          />
          <h1 className="flex-1 font-sans text-[24px] leading-tight font-extrabold tracking-tight text-[#2A0F19]">
            Buyer dashboard
          </h1>
          <PansCircleIconButton
            icon={Bell}
            label="Notifications"
            hasUnreadDot={activeOrders.length > 0}
            onClick={() => navigate("/notifications")}
          />
        </header>

        {/* 2. Welcome Banner (banner-cream #FBF1DD + purchase-cart.jpg) */}
        <div className="mt-4 flex items-center gap-3 rounded-[24px] border border-[#F3E6C9] bg-[#FBF1DD] p-4">
          <img
            src="/assets/illustrations/purchase-cart.jpg"
            alt="Shopping with coursemates"
            className="h-[110px] w-[110px] shrink-0 object-contain mix-blend-multiply select-none"
          />
          <div className="min-w-0 flex-1">
            <h2 className="font-sans text-[18px] font-bold text-[#2A0F19]">
              Welcome back
            </h2>
            <p className="mt-1 font-sans text-[15px] leading-snug font-normal text-[#5E4A52]">
              See what your coursemates are selling today.
            </p>
            <SmallButton className="mt-3" onClick={() => navigate("/Marketplace")}>
              Explore
            </SmallButton>
          </div>
        </div>

        {/* 3. Metric Cards (2x2) */}
        <div className="mt-4 grid grid-cols-2 gap-3.5">
          <PansMetricCard label="Active orders" value={activeOrders.length} />
          <PansMetricCard label="Saved items" value={savedItems.length} />
          <PansMetricCard label="Open chats" value={openChats} />
          <PansMetricCard label="Completed orders" value={completedOrders.length} />
        </div>

        {/* 4. Your orders */}
        <section className="mt-7">
          <SectionHeader title="Your orders" to="/order-history" />

          <div className="mt-3.5 space-y-3">
            {loadingOrders ? (
              [0, 1].map((idx) => (
                <div
                  key={idx}
                  className="h-[64px] animate-pulse rounded-[20px] border border-[#EFE3E7] bg-white"
                />
              ))
            ) : inquiries.length === 0 ? (
              <div className="rounded-[20px] border border-[#EFE3E7] bg-white p-6 text-center">
                <p className="font-sans text-[15px] font-semibold text-[#2A0F19]">
                  No orders yet
                </p>
                <p className="mt-1 font-sans text-[13px] text-[#5E4A52]">
                  When you tap Buy on a listing, your order shows up here.
                </p>
                <button
                  type="button"
                  onClick={() => navigate("/Marketplace")}
                  className="mt-3 font-sans text-[14px] font-bold text-[#660D2E]"
                >
                  Browse listings
                </button>
              </div>
            ) : (
              inquiries.slice(0, 3).map((inq) => {
                const completed = inq.status === "purchased";
                return (
                  <button
                    key={inq.id}
                    type="button"
                    onClick={() => navigate("/order-history")}
                    className="flex w-full items-center gap-3.5 rounded-[20px] border border-[#EFE3E7] bg-white px-4 py-3.5 text-left transition-colors hover:border-[#D9C9CF] active:scale-[0.99]"
                  >
                    <ShoppingBag
                      className="h-5 w-5 shrink-0 text-[#2A0F19]"
                      strokeWidth={1.9}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-sans text-[16px] font-semibold text-[#2A0F19]">
                        {inq.seller_name || inq.product_name || "Business name"}
                      </p>
                      <p className="truncate font-sans text-[14px] text-[#5E4A52]">
                        {completed ? "Picked up at the faculty" : "Awaiting seller"}
                      </p>
                    </div>
                    <PansStatusPill status={completed ? "success" : "pending"}>
                      {completed ? "Completed" : "Pending"}
                    </PansStatusPill>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* 5. Saved items */}
        <section className="mt-7">
          <SectionHeader title="Saved items" to="/Marketplace?wishlist=1" />

          {loadingListings ? (
            <div className="mt-3.5 grid grid-cols-2 gap-3.5">
              {[0, 1].map((idx) => (
                <div
                  key={idx}
                  className="h-[190px] animate-pulse rounded-[20px] border border-[#EFE3E7] bg-white"
                />
              ))}
            </div>
          ) : savedItems.length === 0 ? (
            <div className="mt-3.5 rounded-[20px] border border-[#EFE3E7] bg-white p-6 text-center">
              <p className="font-sans text-[15px] font-semibold text-[#2A0F19]">
                Nothing saved yet
              </p>
              <p className="mt-1 font-sans text-[13px] text-[#5E4A52]">
                Tap the bookmark on any listing to keep it here.
              </p>
              <button
                type="button"
                onClick={() => navigate("/Marketplace")}
                className="mt-3 font-sans text-[14px] font-bold text-[#660D2E]"
              >
                Explore listings
              </button>
            </div>
          ) : (
            <div className="mt-3.5 grid grid-cols-2 gap-3.5">
              {savedItems.slice(0, 4).map((item, idx) => (
                <PansListingCard
                  key={item.id}
                  product={item}
                  index={idx}
                  showBookmark={true}
                  showPrice={false}
                  onClick={(prod) =>
                    navigate(`/listing/${encodeURIComponent(prod.id)}`)
                  }
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default BuyerDashboard;
