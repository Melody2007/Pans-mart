import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Bell, Search } from "lucide-react";
import { pansMart } from "@/api/pansMartClient";
import { SAMPLE_PRODUCTS } from "@/lib/utils";
import {
  PansChip,
  PansCircleIconButton,
  PansEmptyChats,
} from "@/components/shared/PansMartComponents";
import { cn } from "@/lib/utils";

const FILTER_TABS = ["All", "Buying", "Selling", "Unread"];
const CHAT_STORAGE_KEY = "pansmart_conversations_v1";
const CHAT_READ_STORAGE_KEY = "pansmart_chat_read_v1";

function loadStoredThreads() {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(CHAT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function loadReadChatIds() {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CHAT_READ_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveReadChatIds(ids) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CHAT_READ_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage errors
  }
}

const SAMPLE_CONVERSATIONS = [
  {
    id: "conv-1",
    productId: "sample-prod-food-1",
    name: "Nectar & Crumb Kitchen",
    itemTitle: "Greek Yogurt Parfait & Meatpie Box",
    role: "Buying",
    lastMessage: "Yes it is! How many would you like?",
    time: "2m ago",
    defaultUnread: 2,
  },
  {
    id: "conv-2",
    productId: "sample-prod-fashion-1",
    name: "MedStyle Atelier",
    itemTitle: "Tailored Clinical Scrubs & Dispensing Coat Set",
    role: "Buying",
    lastMessage: "Your burgundy scrubs are ready for faculty pickup.",
    time: "18m ago",
    defaultUnread: 1,
  },
  {
    id: "conv-3",
    productId: "sample-prod-1",
    name: "Chidinma Books & Past Qs",
    itemTitle: "Rang & Dale's Pharmacology (9th Edition)",
    role: "Buying",
    lastMessage: "Meet me outside the Faculty Library at 2pm.",
    time: "1h ago",
    defaultUnread: 0,
  },
  {
    id: "conv-4",
    productId: "sample-prod-2",
    name: "Ibrahim Clinical Gear",
    itemTitle: "Littmann Classic III Clinical Stethoscope",
    role: "Selling",
    lastMessage: "Hi, is the Littmann stethoscope still available?",
    time: "Yesterday",
    defaultUnread: 1,
  },
  {
    id: "conv-5",
    productId: "sample-prod-beauty-1",
    name: "GlowRx Skincare Studio",
    itemTitle: "Organic Shea Glow & Lip Care Kit",
    role: "Selling",
    lastMessage: "Thank you! Payment receipt confirmed.",
    time: "2d ago",
    defaultUnread: 0,
  },
];

export function ChatInbox() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const [readIds, setReadIds] = useState(() => loadReadChatIds());

  const { data: products = SAMPLE_PRODUCTS } = useQuery({
    queryKey: ["products", "inbox-products"],
    queryFn: async () => {
      try {
        const list = await pansMart.entities.Product.filter(
          { status: "approved" },
          "-created_date",
          50,
          0
        );
        return list && list.length > 0 ? list : SAMPLE_PRODUCTS;
      } catch {
        return SAMPLE_PRODUCTS;
      }
    },
  });

  const storedThreads = useMemo(() => loadStoredThreads(), []);

  const conversations = useMemo(() => {
    return SAMPLE_CONVERSATIONS.map((conv) => {
      const matchedProduct = products.find((p) => p.id === conv.productId);
      const threadMsgs = storedThreads[conv.productId];
      const latestStoredMsg =
        Array.isArray(threadMsgs) && threadMsgs.length > 0
          ? threadMsgs[threadMsgs.length - 1]
          : null;

      const isMarkedRead = readIds.includes(conv.productId);
      const unreadCount = isMarkedRead ? 0 : conv.defaultUnread;

      return {
        ...conv,
        name:
          matchedProduct?.business_name ||
          matchedProduct?.seller ||
          conv.name,
        itemTitle: matchedProduct?.name || conv.itemTitle,
        lastMessage: latestStoredMsg?.text || conv.lastMessage,
        time: latestStoredMsg?.createdAt || conv.time,
        unreadCount,
      };
    });
  }, [products, storedThreads, readIds]);

  const filteredConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return conversations.filter((conv) => {
      if (activeTab === "Buying" && conv.role !== "Buying") return false;
      if (activeTab === "Selling" && conv.role !== "Selling") return false;
      if (activeTab === "Unread" && conv.unreadCount === 0) return false;
      if (!q) return true;
      return (
        conv.name.toLowerCase().includes(q) ||
        conv.itemTitle.toLowerCase().includes(q) ||
        conv.lastMessage.toLowerCase().includes(q)
      );
    });
  }, [conversations, activeTab, searchQuery]);

  const totalUnread = useMemo(
    () => conversations.reduce((sum, c) => sum + c.unreadCount, 0),
    [conversations]
  );

  const handleOpenConversation = (conv) => {
    if (!readIds.includes(conv.productId)) {
      const next = [...readIds, conv.productId];
      setReadIds(next);
      saveReadChatIds(next);
    }
    navigate(`/chats?productId=${encodeURIComponent(conv.productId)}`);
  };

  return (
    <div className="min-h-screen bg-[#FDFBF5] text-[#2A0F19]">
      <div className="mx-auto w-full max-w-[430px] px-5 pt-6 pb-8">
        {/* 1. Top Header */}
        <header className="flex items-center justify-between gap-3">
          <div>
            <p className="font-sans text-[14px] leading-tight font-normal text-[#5E4A52]">
              Messages
            </p>
            <h1 className="mt-0.5 font-sans text-[28px] leading-tight font-extrabold tracking-tight text-[#2A0F19]">
              Chats
            </h1>
          </div>

          <PansCircleIconButton
            icon={Bell}
            label="Notifications"
            hasUnreadDot={totalUnread > 0}
            onClick={() => navigate("/notifications")}
          />
        </header>

        {/* 2. Search Box */}
        <div className="mt-5 flex h-[52px] items-center gap-3 rounded-[16px] border border-[#D9C9CF] bg-white px-4 focus-within:border-[2px] focus-within:border-[#660D2E]">
          <Search className="h-5 w-5 shrink-0 text-[#5E4A52]" strokeWidth={2} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search conversations"
            aria-label="Search conversations"
            className="h-full w-full bg-transparent font-sans text-[15px] text-[#2A0F19] placeholder:text-[#6B5A60] focus:outline-none"
          />
        </div>

        {/* 3. Filter Chips: All / Buying / Selling / Unread */}
        <div
          role="tablist"
          aria-label="Filter conversations"
          className="mt-4 -mr-5 flex items-center gap-2.5 overflow-x-auto pr-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {FILTER_TABS.map((tab) => (
            <PansChip
              key={tab}
              selected={activeTab === tab}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </PansChip>
          ))}
        </div>

        {/* 4. Conversation List */}
        <div className="mt-4 space-y-2.5">
          {filteredConversations.length === 0 ? (
            <PansEmptyChats
              title={
                conversations.length === 0
                  ? "No chats yet"
                  : activeTab === "Unread"
                  ? "No unread chats"
                  : "No matching chats"
              }
              description={
                conversations.length === 0
                  ? "Message a seller or buyer about a listing and your conversation will appear here."
                  : activeTab === "Unread"
                  ? "You are all caught up on your messages."
                  : "Try clearing your search or switching filter chips."
              }
              actionLabel={
                conversations.length === 0
                  ? "Explore listings"
                  : "Show all chats"
              }
              onAction={
                conversations.length === 0
                  ? () => navigate("/Marketplace")
                  : () => {
                      setActiveTab("All");
                      setSearchQuery("");
                    }
              }
              secondaryLabel={
                conversations.length > 0 ? "Explore listings" : undefined
              }
              onSecondaryAction={
                conversations.length > 0
                  ? () => navigate("/Marketplace")
                  : undefined
              }
            />
          ) : (
            filteredConversations.map((conv) => {
              const initial = (conv.name.trim()[0] || "B").toUpperCase();
              const hasUnread = conv.unreadCount > 0;
              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => handleOpenConversation(conv)}
                  className={cn(
                    "flex w-full items-center gap-3.5 rounded-[20px] border border-[#EFE3E7] p-3.5 text-left transition-colors active:scale-[0.99]",
                    hasUnread
                      ? "bg-[#FBF1F4] hover:bg-[#F8E9EE]"
                      : "bg-white hover:bg-[#FDFBF5]"
                  )}
                >
                  {/* Avatar */}
                  <div className="flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-full bg-[#660D2E] font-sans text-[19px] font-bold text-white">
                    {initial}
                  </div>

                  {/* Conversation Details */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="truncate font-sans text-[16px] font-bold text-[#2A0F19]">
                        {conv.name}
                      </h2>
                      <span
                        className={cn(
                          "shrink-0 font-sans text-[12px]",
                          hasUnread
                            ? "font-bold text-[#660D2E]"
                            : "font-normal text-[#6B5A60]"
                        )}
                      >
                        {conv.time}
                      </span>
                    </div>

                    <p className="mt-0.5 truncate font-sans text-[12px] font-semibold text-[#660D2E]">
                      {conv.role} · {conv.itemTitle}
                    </p>

                    <div className="mt-1 flex items-center justify-between gap-2">
                      <p
                        className={cn(
                          "truncate font-sans text-[14px]",
                          hasUnread
                            ? "font-semibold text-[#2A0F19]"
                            : "font-normal text-[#5E4A52]"
                        )}
                      >
                        {conv.lastMessage}
                      </p>

                      {hasUnread && (
                        <span className="flex h-[22px] min-w-[22px] shrink-0 items-center justify-center rounded-full bg-[#660D2E] px-1.5 font-sans text-[12px] font-bold text-white">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default ChatInbox;
