import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, ChevronLeft, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { pansMart } from "@/api/pansMartClient";
import { useAuth } from "@/lib/auth-context";
import { getCurrentYearMonth } from "@/lib/utils";
import {
  LISTING_TINTS,
  PansCircleIconButton,
  PansEmptyListings,
  PansMetricCard,
  PansStatusPill,
  PansSwitch,
  SmallButton,
} from "@/components/shared/PansMartComponents";

export function SellerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const currentMonth = getCurrentYearMonth();
  const [togglingId, setTogglingId] = useState("");

  // Seller's own listings
  const { data: myListings = [], isLoading: loadingListings } = useQuery({
    queryKey: ["my-listings", user?.email],
    enabled: Boolean(user?.email),
    queryFn: async () => {
      try {
        const list = await pansMart.entities.Product.filter(
          { created_by: user.email },
          "-created_date",
          100,
          0
        );
        return list || [];
      } catch {
        return [];
      }
    },
  });

  // Inquiries / orders placed across the seller's listings
  const { data: allInquiries = [], isLoading: loadingOrders } = useQuery({
    queryKey: ["seller-inquiries", user?.id, user?.email],
    enabled: Boolean(user?.id),
    queryFn: async () => {
      try {
        const list = await pansMart.entities.Inquiry.list("-created_date", 100, 0);
        return list || [];
      } catch {
        return [];
      }
    },
  });

  const sellerOrders = useMemo(() => {
    const myListingIds = new Set(myListings.map((l) => l.id));
    return allInquiries.filter(
      (inq) =>
        inq.seller_id === user?.id ||
        myListingIds.has(inq.product_id) ||
        (user?.full_name &&
          inq.seller_name?.toLowerCase() === user.full_name.toLowerCase())
    );
  }, [allInquiries, myListings, user]);

  const listingViews = useMemo(() => {
    const sumViews = myListings.reduce(
      (acc, item) => acc + (Number(item.views) || 0),
      0
    );
    const monthlyClicks =
      user?.whatsapp_clicks_month === currentMonth
        ? Number(user?.monthly_whatsapp_clicks) || 0
        : 0;
    return sumViews > 0 ? sumViews : monthlyClicks;
  }, [myListings, user, currentMonth]);

  const newChatsCount = sellerOrders.length;
  const ordersCount = sellerOrders.length;

  const totalEarnings = useMemo(() => {
    return sellerOrders
      .filter((o) => o.status === "purchased")
      .reduce((acc, o) => acc + (Number(o.product_price) || 0), 0);
  }, [sellerOrders]);

  const formattedEarnings = `₦${totalEarnings.toLocaleString("en-NG")}`;

  const handleToggleListing = async (item) => {
    if (!item?.id || togglingId) return;
    const isActive = item.status === "approved" || item.status === "active";
    const nextStatus = isActive ? "paused" : "approved";

    setTogglingId(item.id);
    try {
      await pansMart.entities.Product.update(item.id, { status: nextStatus });
      toast.success(
        nextStatus === "approved"
          ? `"${item.name}" is now active.`
          : `"${item.name}" has been paused.`
      );
      queryClient.invalidateQueries({ queryKey: ["my-listings"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    } catch (error) {
      toast.error(error?.message || "Could not update listing status.");
    } finally {
      setTogglingId("");
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF5] text-[#2A0F19]">
      <div className="mx-auto w-full max-w-[430px] px-5 pt-5 pb-8">
        {/* 1. Top Bar: Back + "Seller dashboard" + Bell */}
        <header className="flex items-center gap-3">
          <PansCircleIconButton
            icon={ChevronLeft}
            label="Go back"
            onClick={() => navigate(-1)}
          />
          <h1 className="flex-1 font-sans text-[24px] leading-tight font-extrabold tracking-tight text-[#2A0F19]">
            Seller dashboard
          </h1>
          <PansCircleIconButton
            icon={Bell}
            label="Notifications"
            hasUnreadDot={sellerOrders.some((o) => o.status !== "purchased")}
            onClick={() => navigate("/notifications")}
          />
        </header>

        {/* 2. "Your store is open" Banner Card */}
        <div className="mt-4 flex items-center gap-3.5 rounded-[20px] border border-[#EFE3E7] bg-white p-4">
          <img
            src="/assets/illustrations/dashboard-highfive.jpg"
            alt="Your store is open"
            className="h-[104px] w-[104px] shrink-0 object-contain select-none"
          />
          <div className="min-w-0 flex-1">
            <h2 className="font-sans text-[18px] font-bold text-[#2A0F19]">
              Your store is open
            </h2>
            <p className="mt-1 font-sans text-[14px] leading-snug font-normal text-[#5E4A52]">
              Add a listing and coursemates can start messaging you.
            </p>
            <SmallButton className="mt-3" onClick={() => navigate("/Sell")}>
              Add listing
            </SmallButton>
          </div>
        </div>

        {/* 3. 2x2 Metric Cards */}
        <div className="mt-4 grid grid-cols-2 gap-3.5">
          <PansMetricCard label="Listing views" value={listingViews} />
          <PansMetricCard label="New chats" value={newChatsCount} />
          <PansMetricCard label="Orders" value={ordersCount} />
          <PansMetricCard label="Earnings" value={formattedEarnings} />
        </div>

        {/* 4. "Your listings" Section */}
        <section className="mt-7">
          <div className="flex items-center justify-between">
            <h2 className="font-sans text-[18px] font-bold text-[#2A0F19]">
              Your listings
            </h2>
            <Link
              to="/my-listings"
              className="font-sans text-[15px] font-bold text-[#660D2E] transition-opacity hover:opacity-80"
            >
              Manage
            </Link>
          </div>

          <div className="mt-3.5 space-y-3">
            {loadingListings ? (
              [0, 1].map((n) => (
                <div
                  key={n}
                  className="h-[76px] animate-pulse rounded-[20px] border border-[#EFE3E7] bg-white"
                />
              ))
            ) : myListings.length === 0 ? (
              <PansEmptyListings
                title="No listings yet"
                description="Publish your first item to start receiving buyer messages."
                actionLabel="Add listing"
                onAction={() => navigate("/Sell")}
              />
            ) : (
              myListings.slice(0, 4).map((item, idx) => {
                const isActive =
                  item.status === "approved" || item.status === "active";
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-[20px] border border-[#EFE3E7] bg-white px-4 py-3.5"
                  >
                    <button
                      type="button"
                      onClick={() => navigate("/my-listings")}
                      className="flex min-w-0 flex-1 items-center gap-3.5 text-left"
                    >
                      <div
                        style={{
                          backgroundColor:
                            LISTING_TINTS[idx % LISTING_TINTS.length],
                        }}
                        className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-[14px]"
                      >
                        <img
                          src="/assets/brand/logo-burgundy.png"
                          alt={item.name}
                          className="h-[26px] w-auto object-contain select-none"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-sans text-[16px] font-semibold text-[#2A0F19]">
                          {item.business_name || item.name}
                        </p>
                        <p className="mt-0.5 truncate font-sans text-[13px] font-normal text-[#5E4A52]">
                          {item.category || "Marketplace"}
                        </p>
                      </div>
                    </button>

                    <PansSwitch
                      checked={isActive}
                      label={`Toggle ${item.name}`}
                      onChange={() => handleToggleListing(item)}
                    />
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* 5. "Recent orders" Section */}
        <section className="mt-7">
          <h2 className="font-sans text-[18px] font-bold text-[#2A0F19]">
            Recent orders
          </h2>

          <div className="mt-3.5 space-y-3">
            {loadingOrders ? (
              <div className="h-[70px] animate-pulse rounded-[20px] border border-[#EFE3E7] bg-white" />
            ) : sellerOrders.length === 0 ? (
              <div className="rounded-[20px] border border-[#EFE3E7] bg-white p-6 text-center">
                <p className="font-sans text-[15px] font-semibold text-[#2A0F19]">
                  No orders yet
                </p>
                <p className="mt-1 font-sans text-[13px] text-[#5E4A52]">
                  Orders from coursemates will appear here.
                </p>
              </div>
            ) : (
              sellerOrders.slice(0, 4).map((order) => {
                const completed = order.status === "purchased";
                return (
                  <button
                    key={order.id}
                    type="button"
                    onClick={() =>
                      navigate(
                        `/seller-confirm-payment?orderId=${encodeURIComponent(
                          order.id
                        )}`
                      )
                    }
                    className="flex w-full items-center gap-3.5 rounded-[20px] border border-[#EFE3E7] bg-white px-4 py-3.5 text-left transition-colors hover:border-[#D9C9CF] active:scale-[0.99]"
                  >
                    <ShoppingBag
                      className="h-5 w-5 shrink-0 text-[#2A0F19]"
                      strokeWidth={1.9}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-sans text-[15px] font-semibold text-[#2A0F19]">
                        {order.product_name || "Order from a buyer"}
                      </p>
                      <p className="mt-0.5 truncate font-sans text-[13px] font-normal text-[#5E4A52]">
                        {order.meeting_point
                          ? `Pickup: ${order.meeting_point}`
                          : "Pickup on campus"}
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
      </div>
    </div>
  );
}

export default SellerDashboard;
