import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, Search } from "lucide-react";
import { toast } from "sonner";
import { pansMart } from "@/api/pansMartClient";
import { useAuth } from "@/lib/auth-context";
import { formatDate, formatPrice } from "@/lib/utils";
import { ReviewDialog } from "@/components/listings/ReviewDialog";
import {
  LISTING_TINTS,
  PansChip,
  PansCircleIconButton,
  PansEmptyListings,
  PansSearchBar,
  PansStatusPill,
} from "@/components/shared/PansMartComponents";

const ORDER_TABS = ["All", "Pending", "Completed"];

export function MyOrders() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState("All");
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [updatingId, setUpdatingId] = useState("");
  const [reviewTarget, setReviewTarget] = useState(null);

  const { data: inquiries = [], isLoading } = useQuery({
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

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inquiries.filter((ord) => {
      const isDone = ord.status === "purchased";
      if (activeTab === "Pending" && isDone) return false;
      if (activeTab === "Completed" && !isDone) return false;
      if (!q) return true;
      return (
        ord.product_name?.toLowerCase().includes(q) ||
        ord.seller_name?.toLowerCase().includes(q)
      );
    });
  }, [inquiries, activeTab, searchQuery]);

  const handleMarkCompleted = async (order) => {
    if (!order?.id || updatingId) return;
    setUpdatingId(order.id);
    try {
      await pansMart.entities.Inquiry.update(order.id, { status: "purchased" });
      toast.success(`Marked "${order.product_name}" as completed.`);
      queryClient.invalidateQueries({ queryKey: ["inquiries"] });
    } catch {
      toast.error("Could not update order status.");
    } finally {
      setUpdatingId("");
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF5] text-[#2A0F19]">
      <div className="mx-auto w-full max-w-[430px] px-5 pt-5 pb-8">
        {/* 1. Top Bar */}
        <header className="flex items-center gap-3">
          <PansCircleIconButton
            icon={ChevronLeft}
            label="Go back to My Profile"
            onClick={() => navigate("/profile")}
          />
          <h1 className="flex-1 font-sans text-[24px] leading-tight font-extrabold tracking-tight text-[#2A0F19]">
            My orders
          </h1>
          <PansCircleIconButton
            icon={Search}
            label="Search orders"
            onClick={() => setShowSearch((prev) => !prev)}
          />
        </header>

        {showSearch && (
          <div className="mt-4">
            <PansSearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              onSubmit={() => {}}
              onFilterClick={() => setShowSearch(false)}
              placeholder="Search your orders..."
            />
          </div>
        )}

        {/* 2. Filter Chips */}
        <div
          role="tablist"
          aria-label="Filter orders"
          className="mt-4 -mr-5 flex items-center gap-2.5 overflow-x-auto pr-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {ORDER_TABS.map((tab) => (
            <PansChip
              key={tab}
              selected={activeTab === tab}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </PansChip>
          ))}
        </div>

        {/* 3. Orders List */}
        <div className="mt-4 space-y-3.5">
          {isLoading ? (
            [0, 1].map((n) => (
              <div
                key={n}
                className="h-[140px] animate-pulse rounded-[20px] border border-[#EFE3E7] bg-white"
              />
            ))
          ) : filteredOrders.length === 0 ? (
            <PansEmptyListings
              title={
                inquiries.length === 0
                  ? "No orders yet"
                  : `No ${activeTab.toLowerCase()} orders`
              }
              description={
                inquiries.length === 0
                  ? "When you place an order on Pans Mart, it will appear here."
                  : "Try switching tabs or clearing your search."
              }
              actionLabel={
                inquiries.length === 0 ? "Explore listings" : "Show all orders"
              }
              onAction={
                inquiries.length === 0
                  ? () => navigate("/Marketplace")
                  : () => {
                      setActiveTab("All");
                      setSearchQuery("");
                    }
              }
            />
          ) : (
            filteredOrders.map((order, idx) => {
              const completed = order.status === "purchased";
              const isBusy = updatingId === order.id;
              return (
                <div
                  key={order.id}
                  className="rounded-[20px] border border-[#EFE3E7] bg-white p-4"
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      style={{
                        backgroundColor:
                          LISTING_TINTS[idx % LISTING_TINTS.length],
                      }}
                      className="flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-[14px]"
                    >
                      <img
                        src="/assets/brand/logo-burgundy.png"
                        alt={order.product_name}
                        className="h-[28px] w-auto object-contain select-none"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="truncate font-sans text-[16px] font-bold text-[#2A0F19]">
                          {order.product_name}
                        </h2>
                        <PansStatusPill
                          status={completed ? "success" : "pending"}
                        >
                          {completed ? "Completed" : "Pending"}
                        </PansStatusPill>
                      </div>

                      <p className="mt-0.5 truncate font-sans text-[13px] text-[#5E4A52]">
                        Seller: {order.seller_name || "Student Seller"}
                      </p>

                      <div className="mt-1 flex items-center justify-between gap-2">
                        <span className="font-sans text-[12px] text-[#6B5A60]">
                          Qty {order.quantity || 1} ·{" "}
                          {formatDate(order.created_date)}
                        </span>
                        <span className="font-sans text-[15px] font-extrabold text-[#660D2E]">
                          {formatPrice(order.product_price)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3.5 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          `/chats?productId=${encodeURIComponent(
                            order.product_id || ""
                          )}`
                        )
                      }
                      className="h-[42px] flex-1 rounded-[14px] border-[1.5px] border-[#660D2E] bg-white font-sans text-[14px] font-bold text-[#660D2E] transition-colors hover:bg-[#660D2E]/5"
                    >
                      Chat with seller
                    </button>

                    {completed ? (
                      <button
                        type="button"
                        onClick={() => setReviewTarget(order)}
                        className="h-[42px] flex-1 rounded-[14px] bg-[#F6E7EC] font-sans text-[14px] font-bold text-[#660D2E] transition-opacity hover:opacity-90"
                      >
                        Review seller
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleMarkCompleted(order)}
                        className="h-[42px] flex-1 rounded-[14px] bg-[#660D2E] font-sans text-[14px] font-bold text-white transition-opacity hover:opacity-95 disabled:opacity-50"
                      >
                        {isBusy ? "Updating..." : "Mark received"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <ReviewDialog
        open={Boolean(reviewTarget)}
        onOpenChange={(open) => {
          if (!open) setReviewTarget(null);
        }}
        sellerId={reviewTarget?.seller_id}
        sellerName={reviewTarget?.seller_name}
        productId={reviewTarget?.product_id}
        productName={reviewTarget?.product_name}
        inquiryId={reviewTarget?.id}
        onReviewSubmitted={() => {
          queryClient.invalidateQueries({ queryKey: ["inquiries"] });
        }}
      />
    </div>
  );
}

export default MyOrders;
