import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Bookmark,
  Box,
  ChevronLeft,
  MessageSquare,
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";
import { pansMart } from "@/api/pansMartClient";
import { useAuth } from "@/lib/auth-context";
import { SAMPLE_PRODUCTS } from "@/lib/utils";
import { useWishlist } from "@/components/ui/shoppe-assets";
import {
  PansChip,
  PansCircleIconButton,
} from "@/components/shared/PansMartComponents";
import { cn } from "@/lib/utils";

const FILTER_CHIPS = ["All", "Orders", "Messages", "Listings"];
const READ_STORAGE_KEY = "pansmart_read_notifications_v1";
const CHAT_STORAGE_KEY = "pansmart_conversations_v1";

function loadReadIds() {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(READ_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveReadIds(ids) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage errors
  }
}

function loadLatestChatPreview() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CHAT_STORAGE_KEY);
    if (!raw) return null;
    const threads = JSON.parse(raw);
    const productIds = Object.keys(threads);
    for (let i = productIds.length - 1; i >= 0; i -= 1) {
      const pid = productIds[i];
      const messages = threads[pid];
      if (!Array.isArray(messages) || messages.length === 0) continue;
      for (let j = messages.length - 1; j >= 0; j -= 1) {
        if (messages[j]?.sender === "seller" && messages[j]?.text) {
          return { productId: pid, text: messages[j].text };
        }
      }
      const lastMsg = messages[messages.length - 1];
      if (lastMsg?.text) {
        return { productId: pid, text: lastMsg.text };
      }
    }
    return null;
  } catch {
    return null;
  }
}

function formatRelativeTime(dateString) {
  if (!dateString) return "Today";
  const ts = new Date(dateString).getTime();
  if (Number.isNaN(ts)) return "Today";
  const diffMins = Math.max(1, Math.floor((Date.now() - ts) / 60000));
  if (diffMins < 60) return `${diffMins} min ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} hr${diffHours === 1 ? "" : "s"} ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return "Yesterday";
  return `${diffDays} days ago`;
}

export function Notifications() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { wishlistIds } = useWishlist();

  const [selectedChip, setSelectedChip] = useState("All");
  const [readIds, setReadIds] = useState(() => loadReadIds());

  // Fetch approved products
  const { data: products = SAMPLE_PRODUCTS } = useQuery({
    queryKey: ["products", "notifications-products"],
    queryFn: async () => {
      try {
        const list = await pansMart.entities.Product.filter(
          { status: "approved" },
          "-created_date",
          20,
          0
        );
        return list && list.length > 0 ? list : SAMPLE_PRODUCTS;
      } catch {
        return SAMPLE_PRODUCTS;
      }
    },
  });

  // Fetch member inquiries / orders
  const { data: inquiries = [] } = useQuery({
    queryKey: ["inquiries", user?.id],
    enabled: Boolean(user?.id),
    queryFn: async () => {
      try {
        return (await pansMart.entities.Inquiry.list("-created_date", 50, 0)) || [];
      } catch {
        return [];
      }
    },
  });

  const latestChatPreview = useMemo(() => loadLatestChatPreview(), []);

  // Build notification items bound to real entity/local data
  const allNotifications = useMemo(() => {
    const firstListing = products[0] || SAMPLE_PRODUCTS[0];
    const secondListing = products[1] || firstListing;
    const latestInquiry = inquiries[0];

    const orderReadySeller =
      latestInquiry?.seller_name ||
      firstListing?.business_name ||
      firstListing?.seller ||
      "Nectar & Crumb Kitchen";

    const chatProduct =
      (latestChatPreview?.productId &&
        products.find((p) => p.id === latestChatPreview.productId)) ||
      secondListing ||
      firstListing;

    const chatSellerName =
      chatProduct?.business_name ||
      chatProduct?.seller ||
      "MedStyle Atelier";
    const chatMessageText =
      latestChatPreview?.text || "Yes it is! How many would you like?";
    const chatProductId = chatProduct?.id || firstListing?.id;

    const savedProduct =
      (wishlistIds.length > 0 &&
        products.find((p) => wishlistIds.includes(p.id))) ||
      products[2] ||
      firstListing;

    const savedSellerName =
      savedProduct?.business_name ||
      savedProduct?.seller ||
      "Chidinma Books & Past Qs";

    const orderConfirmedSeller =
      inquiries[1]?.seller_name ||
      latestInquiry?.seller_name ||
      firstListing?.business_name ||
      firstListing?.seller ||
      "Nectar & Crumb Kitchen";

    const todayList = [
      {
        id: "notif-order-ready",
        group: "Today",
        category: "Orders",
        icon: ShoppingBag,
        iconBg: "#DDF1E3",
        iconColor: "#1B5E20",
        title: "Your order is ready for pickup",
        body: `${orderReadySeller} has marked your order as ready.`,
        time: "2 min ago",
        defaultUnread: true,
        targetRoute: "/buyer-dashboard",
      },
      {
        id: "notif-seller-message",
        group: "Today",
        category: "Messages",
        icon: MessageSquare,
        iconBg: "#F6E7EC",
        iconColor: "#660D2E",
        title: "New message from a seller",
        body: `${chatSellerName}: ${chatMessageText}`,
        time: "1 hr ago",
        defaultUnread: true,
        targetRoute: chatProductId
          ? `/chats?productId=${encodeURIComponent(chatProductId)}`
          : "/chats",
      },
    ];

    // Append additional real buyer inquiries beyond the first one
    inquiries.slice(1, 5).forEach((inq) => {
      const sellerLabel = inq.seller_name || inq.product_name || "Seller";
      todayList.push({
        id: `notif-inq-${inq.id}`,
        group: "Today",
        category: "Orders",
        icon: ShoppingBag,
        iconBg: inq.status === "purchased" ? "#DDF1E3" : "#F6E7EC",
        iconColor: inq.status === "purchased" ? "#1B5E20" : "#660D2E",
        title:
          inq.status === "purchased"
            ? "Your order is ready for pickup"
            : "WhatsApp inquiry sent",
        body:
          inq.status === "purchased"
            ? `${sellerLabel} has marked your order for ${inq.product_name} as ready.`
            : `You contacted ${sellerLabel} about ${inq.product_name}.`,
        time: formatRelativeTime(inq.created_date),
        defaultUnread: inq.status !== "purchased",
        targetRoute: "/buyer-dashboard",
      });
    });

    const earlierList = [
      {
        id: "notif-saved-updated",
        group: "Earlier",
        category: "Listings",
        icon: Bookmark,
        iconBg: "#E8E4FA",
        iconColor: "#3F2E7E",
        title: "A saved listing was updated",
        body: `${savedSellerName} changed the details of a listing you saved.`,
        time: "Yesterday",
        defaultUnread: false,
        targetRoute: "/Marketplace?wishlist=1",
      },
      {
        id: "notif-listing-live",
        group: "Earlier",
        category: "Listings",
        icon: Box,
        iconBg: "#FFF1D9",
        iconColor: "#7A4A00",
        title: "Your listing is live",
        body: "Coursemates can now find and message you about it.",
        time: "Yesterday",
        defaultUnread: false,
        targetRoute: "/my-listings",
      },
      {
        id: "notif-order-confirmed",
        group: "Earlier",
        category: "Orders",
        icon: ShoppingBag,
        iconBg: "#F6E7EC",
        iconColor: "#660D2E",
        title: "Order confirmed",
        body: `Your order from ${orderConfirmedSeller} was placed.`,
        time: "2 days ago",
        defaultUnread: false,
        targetRoute: "/buyer-dashboard",
      },
    ];

    return [...todayList, ...earlierList];
  }, [products, inquiries, wishlistIds, latestChatPreview]);

  const isUnread = (item) => {
    if (!item.defaultUnread) return false;
    return !readIds.includes(item.id);
  };

  const hasAnyUnread = allNotifications.some(isUnread);

  const filteredNotifications = useMemo(() => {
    if (selectedChip === "All") return allNotifications;
    return allNotifications.filter((item) => item.category === selectedChip);
  }, [allNotifications, selectedChip]);

  const todayItems = useMemo(
    () => filteredNotifications.filter((item) => item.group === "Today"),
    [filteredNotifications]
  );

  const earlierItems = useMemo(
    () => filteredNotifications.filter((item) => item.group === "Earlier"),
    [filteredNotifications]
  );

  const handleMarkAllRead = () => {
    const nextIds = Array.from(
      new Set([...readIds, ...allNotifications.map((item) => item.id)])
    );
    setReadIds(nextIds);
    saveReadIds(nextIds);
    toast.success("All notifications marked as read.");
  };

  const handleNotificationClick = (item) => {
    if (!readIds.includes(item.id)) {
      const nextIds = [...readIds, item.id];
      setReadIds(nextIds);
      saveReadIds(nextIds);
    }
    if (item.targetRoute) {
      navigate(item.targetRoute);
    }
  };

  const renderGroupCard = (title, items) => {
    if (items.length === 0) return null;

    return (
      <section className="mt-6">
        <h2 className="font-sans text-[16px] font-bold text-[#5E4A52]">
          {title}
        </h2>

        <div className="mt-2.5 divide-y divide-[#E4D6DB] overflow-hidden rounded-[20px] border border-[#EFE3E7]">
          {items.map((item) => {
            const Icon = item.icon;
            const unread = isUnread(item);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNotificationClick(item)}
                className={cn(
                  "flex w-full items-start gap-3.5 px-4 py-4 text-left transition-colors active:opacity-90",
                  unread
                    ? "bg-[#FBF1F4] hover:bg-[#F8E9EE]"
                    : "bg-white hover:bg-[#FDFBF5]"
                )}
              >
                <div
                  style={{ backgroundColor: item.iconBg, color: item.iconColor }}
                  className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full"
                >
                  <Icon className="h-5 w-5" strokeWidth={2} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-sans text-[16px] leading-snug font-bold text-[#2A0F19]">
                      {item.title}
                    </h3>
                    {unread && (
                      <span
                        aria-label="Unread"
                        className="mt-1.5 h-[10px] w-[10px] shrink-0 rounded-full bg-[#660D2E]"
                      />
                    )}
                  </div>
                  <p className="mt-0.5 font-sans text-[14px] leading-snug font-normal text-[#5E4A52]">
                    {item.body}
                  </p>
                  <p className="mt-1.5 font-sans text-[13px] font-normal text-[#6B5A60]">
                    {item.time}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    );
  };

  return (
    <div className="min-h-screen bg-[#FDFBF5] text-[#2A0F19]">
      <div className="mx-auto w-full max-w-[430px] px-5 pt-5 pb-10">
        {/* 1. Top Bar: Back + Title + Mark all read */}
        <header className="flex items-center gap-3">
          <PansCircleIconButton
            icon={ChevronLeft}
            label="Go back"
            onClick={() => navigate(-1)}
          />
          <h1 className="flex-1 font-sans text-[24px] leading-tight font-extrabold tracking-tight text-[#2A0F19]">
            Notifications
          </h1>
          <button
            type="button"
            disabled={!hasAnyUnread}
            onClick={handleMarkAllRead}
            className="font-sans text-[15px] font-bold text-[#660D2E] transition-opacity hover:opacity-80 disabled:opacity-40"
          >
            Mark all read
          </button>
        </header>

        {/* 2. Filter Chips */}
        <div
          role="tablist"
          aria-label="Notification categories"
          className="mt-4 -mr-5 flex items-center gap-2.5 overflow-x-auto pr-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {FILTER_CHIPS.map((chip) => (
            <PansChip
              key={chip}
              selected={selectedChip === chip}
              onClick={() => setSelectedChip(chip)}
            >
              {chip}
            </PansChip>
          ))}
        </div>

        {/* 3. Today & Earlier Notification Groups */}
        {renderGroupCard("Today", todayItems)}
        {renderGroupCard("Earlier", earlierItems)}

        {/* 4. Bottom "You are all caught up" Banner */}
        <div className="mt-6 flex items-center gap-4">
          <div className="h-[116px] w-[116px] shrink-0 overflow-hidden rounded-[16px] bg-white p-2">
            <img
              src="/assets/illustrations/dashboard-highfive.jpg"
              alt="You are all caught up"
              className="h-full w-full object-contain select-none"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-sans text-[18px] font-bold text-[#2A0F19]">
              You are all caught up
            </h3>
            <p className="mt-1 font-sans text-[15px] font-normal text-[#5E4A52]">
              New activity will show up here.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Notifications;
