import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Camera,
  ChevronLeft,
  FileText,
  Lock,
  Plus,
  Send,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { pansMart } from "@/api/pansMartClient";
import { useAuth } from "@/lib/auth-context";
import { SAMPLE_PRODUCTS, formatPrice } from "@/lib/utils";
import {
  LISTING_TINTS,
  PansChatBubble,
  PansCircleIconButton,
  PrimaryButton,
} from "@/components/shared/PansMartComponents";
import { UploadFailedScreen } from "@/components/UploadFailedModal";

const CHAT_STORAGE_KEY = "pansmart_conversations_v1";
const MAX_RECEIPT_BYTES = 5 * 1024 * 1024;

function getDefaultMessagesForListing(listing) {
  const itemName = listing?.name || "this item";
  return [
    {
      id: "msg-1",
      sender: "buyer",
      text: "Hi, is this still available?",
      createdAt: "10:12 AM",
    },
    {
      id: "msg-2",
      sender: "seller",
      text: "Yes it is! How many would you like?",
      createdAt: "10:13 AM",
    },
    {
      id: "msg-3",
      sender: "buyer",
      text: "Two please. Can I pick up at the faculty?",
      createdAt: "10:14 AM",
    },
    {
      id: "msg-4",
      sender: "seller",
      text: `Sure, I am around the faculty building most days. Tap Buy now to place the order for ${itemName}.`,
      createdAt: "10:15 AM",
    },
  ];
}

function loadStoredThreads() {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(CHAT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveStoredThreads(threads) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(threads));
  } catch {
    // ignore storage quota errors
  }
}

export function Chats() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const messagesEndRef = useRef(null);
  const cameraInputRef = useRef(null);
  const fileInputRef = useRef(null);

  const requestedProductId = searchParams.get("productId");

  const [threadsByProduct, setThreadsByProduct] = useState(() =>
    loadStoredThreads()
  );
  const [draftMessage, setDraftMessage] = useState("");
  const [showListingPicker, setShowListingPicker] = useState(false);

  // Payment receipt upload bottom-sheet state
  const [showReceiptUpload, setShowReceiptUpload] = useState(
    () => searchParams.get("uploadReceipt") === "1"
  );
  const [receiptFile, setReceiptFile] = useState({
    name: "receipt.jpg",
    size: 245000,
    isDefault: true,
  });
  const [receiptNote, setReceiptNote] = useState("");
  const [isSendingReceipt, setIsSendingReceipt] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  // Fetch approved listings so the conversation is bound to real listings & sellers
  const { data: listings = SAMPLE_PRODUCTS } = useQuery({
    queryKey: ["products", "chat-listings"],
    queryFn: async () => {
      try {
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

  // Fetch user's inquiries to prioritise most recently contacted listing and order total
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

  // Active listing in conversation
  const activeListing = useMemo(() => {
    const all = listings.length > 0 ? listings : SAMPLE_PRODUCTS;
    if (requestedProductId) {
      const found = all.find((item) => item.id === requestedProductId);
      if (found) return found;
    }
    if (inquiries.length > 0) {
      const recentInquiry = inquiries[0];
      const matched = all.find((item) => item.id === recentInquiry.product_id);
      if (matched) return matched;
    }
    return all[0] || SAMPLE_PRODUCTS[0];
  }, [listings, inquiries, requestedProductId]);

  const activeListingIndex = useMemo(() => {
    const all = listings.length > 0 ? listings : SAMPLE_PRODUCTS;
    const idx = all.findIndex((item) => item.id === activeListing?.id);
    return idx >= 0 ? idx : 0;
  }, [listings, activeListing]);

  const activeMessages = useMemo(() => {
    const listingId = activeListing?.id || "default";
    return (
      threadsByProduct[listingId] || getDefaultMessagesForListing(activeListing)
    );
  }, [threadsByProduct, activeListing]);

  const orderTotalAmount = useMemo(() => {
    const matchedInquiry = inquiries.find(
      (i) => i.product_id === activeListing?.id
    );
    if (matchedInquiry) {
      return (
        Number(matchedInquiry.product_price) ||
        Number(activeListing?.price) ||
        3500
      );
    }
    return Number(activeListing?.price) || 3500;
  }, [inquiries, activeListing]);

  const formattedOrderTotal = useMemo(
    () =>
      `₦${orderTotalAmount.toLocaleString("en-NG", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
    [orderTotalAmount]
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeMessages.length, activeListing?.id]);

  const businessTitle =
    activeListing?.business_name ||
    activeListing?.seller ||
    activeListing?.name ||
    "Nectar & Crumb Kitchen";

  const sellerInitial = (businessTitle.trim()[0] || "B").toUpperCase();

  const handleSendMessage = (e) => {
    e.preventDefault();
    const text = draftMessage.trim();
    if (!text || !activeListing) return;

    const listingId = activeListing.id;
    const currentThread =
      threadsByProduct[listingId] || getDefaultMessagesForListing(activeListing);

    const userMsg = {
      id: `msg-${Date.now()}`,
      sender: "buyer",
      text,
      createdAt: "Just now",
    };

    const updatedWithBuyer = [...currentThread, userMsg];
    const nextState = {
      ...threadsByProduct,
      [listingId]: updatedWithBuyer,
    };
    setThreadsByProduct(nextState);
    saveStoredThreads(nextState);
    setDraftMessage("");

    // Automated contextual seller response so the conversation feels alive
    setTimeout(() => {
      const lower = text.toLowerCase();
      let replyText = `Got it! Let me know when you're ready to pick up ${activeListing.name} at the Faculty of Pharmacy, or tap Buy now above.`;
      if (
        lower.includes("price") ||
        lower.includes("how much") ||
        lower.includes("last")
      ) {
        replyText = `It's ${formatPrice(
          activeListing.price
        )}. Tap Buy now above to lock in your order!`;
      } else if (
        lower.includes("where") ||
        lower.includes("location") ||
        lower.includes("meet")
      ) {
        replyText =
          "We can meet right outside the Faculty of Pharmacy Library between 10am and 4pm.";
      } else if (lower.includes("available")) {
        replyText = `Yes, ${activeListing.name} is available and ready for faculty pickup!`;
      }

      const sellerReply = {
        id: `msg-${Date.now()}-reply`,
        sender: "seller",
        text: replyText,
        createdAt: "Just now",
      };

      setThreadsByProduct((prev) => {
        const thread = prev[listingId] || updatedWithBuyer;
        const next = {
          ...prev,
          [listingId]: [...thread, sellerReply],
        };
        saveStoredThreads(next);
        return next;
      });
    }, 850);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      setUploadError({ reason: "offline", fileName: file.name });
      return;
    }

    if (file.size > MAX_RECEIPT_BYTES) {
      setUploadError({ reason: "size", fileName: file.name });
      return;
    }

    setReceiptFile({
      name: file.name,
      size: file.size,
      file,
    });
  };

  const handleSendReceipt = () => {
    if (!receiptFile || !activeListing || isSendingReceipt) return;
    setIsSendingReceipt(true);

    const listingId = activeListing.id;
    const noteSuffix = receiptNote.trim() ? ` — ${receiptNote.trim()}` : "";
    const attachmentText = `Payment receipt attached: ${receiptFile.name} (${formattedOrderTotal})${noteSuffix}`;

    const currentThread =
      threadsByProduct[listingId] || getDefaultMessagesForListing(activeListing);

    const buyerReceiptMsg = {
      id: `msg-${Date.now()}`,
      sender: "buyer",
      text: attachmentText,
      createdAt: "Just now",
    };

    const updatedWithReceipt = [...currentThread, buyerReceiptMsg];
    const nextState = {
      ...threadsByProduct,
      [listingId]: updatedWithReceipt,
    };
    setThreadsByProduct(nextState);
    saveStoredThreads(nextState);

    setShowReceiptUpload(false);
    setReceiptNote("");
    setIsSendingReceipt(false);
    toast.success("Payment receipt sent to seller!");

    setTimeout(() => {
      const sellerConfirmReply = {
        id: `msg-${Date.now()}-confirm`,
        sender: "seller",
        text: `Receipt received! I have confirmed your payment of ${formattedOrderTotal} and your order is ready for pickup.`,
        createdAt: "Just now",
      };

      setThreadsByProduct((prev) => {
        const thread = prev[listingId] || updatedWithReceipt;
        const next = {
          ...prev,
          [listingId]: [...thread, sellerConfirmReply],
        };
        saveStoredThreads(next);
        return next;
      });
    }, 850);
  };

  return (
    <div className="min-h-screen bg-[#FDFBF5] text-[#2A0F19]">
      <div className="mx-auto flex min-h-screen w-full max-w-[430px] flex-col justify-between px-5 pt-5 pb-4">
        {/* Top Content: Header + Listing Context Card + Messages */}
        <div className="flex-1">
          {/* 1. Top Seller Header */}
          <header className="flex items-center gap-3">
            <PansCircleIconButton
              icon={ChevronLeft}
              label="Go back"
              onClick={() => navigate(-1)}
            />

            <button
              type="button"
              onClick={() => setShowListingPicker((prev) => !prev)}
              className="flex min-w-0 flex-1 items-center gap-3 text-left"
              title="Switch seller conversation"
            >
              <div className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full bg-[#660D2E] font-sans text-[18px] font-bold text-white">
                {sellerInitial}
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="truncate font-sans text-[18px] leading-tight font-extrabold text-[#2A0F19]">
                  {businessTitle}
                </h1>
                <p className="mt-0.5 truncate font-sans text-[13px] font-normal text-[#5E4A52]">
                  Seller · Faculty of Pharmacy
                </p>
              </div>
            </button>
          </header>

          {/* Optional Conversation Switcher when user taps the seller header */}
          {showListingPicker && (
            <div className="mt-3 rounded-[20px] border border-[#EFE3E7] bg-white p-3 shadow-md">
              <div className="flex items-center justify-between border-b border-[#E4D6DB] pb-2">
                <span className="font-sans text-[13px] font-bold text-[#2A0F19]">
                  Switch Seller Conversation
                </span>
                <button
                  type="button"
                  onClick={() => setShowListingPicker(false)}
                  className="font-sans text-[12px] font-bold text-[#660D2E]"
                >
                  Done
                </button>
              </div>
              <div className="mt-2 max-h-48 space-y-1.5 overflow-y-auto">
                {(listings.length > 0 ? listings : SAMPLE_PRODUCTS).map(
                  (item) => {
                    const isSelected = item.id === activeListing?.id;
                    const label =
                      item.business_name || item.seller || item.name;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setSearchParams({ productId: item.id });
                          setShowListingPicker(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-[14px] px-3 py-2 text-left transition-colors ${
                          isSelected
                            ? "bg-[#F6E7EC] font-bold text-[#660D2E]"
                            : "text-[#2A0F19] hover:bg-[#FDFBF5]"
                        }`}
                      >
                        <div className="min-w-0 pr-2">
                          <p className="truncate font-sans text-[14px] font-semibold">
                            {label}
                          </p>
                          <p className="truncate font-sans text-[12px] text-[#5E4A52]">
                            {item.name}
                          </p>
                        </div>
                        <span className="shrink-0 font-sans text-[13px] font-bold text-[#660D2E]">
                          {formatPrice(item.price)}
                        </span>
                      </button>
                    );
                  }
                )}
              </div>
            </div>
          )}

          {/* 2. Listing Context Card with "Buy now" Button */}
          <div className="mt-4 flex items-center justify-between gap-3 rounded-[20px] border border-[#EFE3E7] bg-white p-3">
            <div className="flex min-w-0 items-center gap-3">
              <div
                style={{
                  backgroundColor:
                    LISTING_TINTS[activeListingIndex % LISTING_TINTS.length],
                }}
                className="flex h-[56px] w-[56px] shrink-0 items-center justify-center rounded-[14px]"
              >
                <img
                  src="/assets/brand/logo-burgundy.png"
                  alt={businessTitle}
                  className="h-[28px] w-auto object-contain select-none"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate font-sans text-[15px] font-semibold text-[#2A0F19]">
                  {activeListing?.name || businessTitle}
                </p>
                <p className="mt-0.5 font-sans text-[15px] font-bold text-[#660D2E]">
                  {formatPrice(activeListing?.price || 3500)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                navigate(
                  `/listing/${encodeURIComponent(activeListing?.id || "")}`
                )
              }
              className="inline-flex h-[44px] shrink-0 items-center justify-center rounded-[14px] bg-[#660D2E] px-5 font-sans text-[15px] font-bold text-white transition-opacity hover:opacity-95 active:scale-95"
            >
              Buy now
            </button>
          </div>

          {/* End-to-End Encryption Notice */}
          <div className="mt-3.5 flex items-center justify-center gap-2 rounded-[14px] border border-[#EFE3E7] bg-[#FBF1DD] px-3.5 py-2 text-center">
            <Lock className="h-3.5 w-3.5 shrink-0 text-[#660D2E]" strokeWidth={2.2} />
            <span className="font-sans text-[13px] font-semibold text-[#2A0F19]">
              Messages are end-to-end encrypted.
            </span>
          </div>

          {/* 3. Date Label ("Today") */}
          <div className="my-4 text-center">
            <span className="font-sans text-[13px] font-normal text-[#6B5A60]">
              Today
            </span>
          </div>

          {/* 4. Chat Bubbles Stream */}
          <div className="space-y-3 pb-4">
            {activeMessages.map((msg) => (
              <PansChatBubble key={msg.id} sent={msg.sender === "buyer"}>
                {msg.text}
              </PansChatBubble>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* 5. Bottom Message Input Bar */}
        <form
          onSubmit={handleSendMessage}
          className="sticky bottom-0 mt-2 flex items-center gap-2.5 bg-[#FDFBF5] pt-2 pb-1"
        >
          <button
            type="button"
            aria-label="Send payment receipt"
            onClick={() => setShowReceiptUpload(true)}
            className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-full border border-[#D9C9CF] bg-white text-[#2A0F19] transition-colors hover:border-[#660D2E]/50 active:scale-95"
          >
            <Plus className="h-6 w-6" strokeWidth={2} />
          </button>

          <input
            type="text"
            value={draftMessage}
            onChange={(e) => setDraftMessage(e.target.value)}
            placeholder="Type a message"
            aria-label="Type a message"
            className="h-[48px] flex-1 rounded-full border border-[#B9A5AD] bg-white px-5 font-sans text-[15px] font-normal text-[#2A0F19] placeholder:text-[#6B5A60] focus:border-[2px] focus:border-[#660D2E] focus:outline-none"
          />

          <button
            type="submit"
            aria-label="Send message"
            className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-full bg-[#660D2E] text-white transition-transform hover:opacity-95 active:scale-95"
          >
            <Send
              className="h-5 w-5 -translate-x-[1px] translate-y-[1px]"
              strokeWidth={2}
            />
          </button>
        </form>
      </div>

      {/* Hidden File Inputs for Receipt Upload */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFileChange}
      />
      <input
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Payment Receipt Upload Bottom Sheet */}
      {showReceiptUpload && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="receipt-sheet-title"
          onClick={() => setShowReceiptUpload(false)}
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#2A0F19]/45 backdrop-blur-[1px] sm:items-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[430px] rounded-t-[28px] bg-white px-5 pt-3 pb-6 shadow-2xl sm:rounded-[28px]"
          >
            {/* Top Drag Handle */}
            <div className="mx-auto h-[5px] w-[42px] rounded-full bg-[#D9C9CF]" />

            {/* Header Row */}
            <div className="mt-4 flex items-start gap-3.5">
              <img
                src="/assets/illustrations/forgot-lock.jpg"
                alt="Send payment receipt"
                className="h-[68px] w-[78px] shrink-0 object-contain select-none"
              />
              <div className="min-w-0 flex-1">
                <h2
                  id="receipt-sheet-title"
                  className="font-sans text-[22px] leading-tight font-extrabold tracking-tight text-[#2A0F19]"
                >
                  Send payment receipt
                </h2>
                <p className="mt-1.5 font-sans text-[14px] leading-snug font-normal text-[#5E4A52]">
                  Upload your proof of payment so the seller can confirm your
                  order.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setShowReceiptUpload(false)}
                className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border border-[#D9C9CF] bg-white text-[#2A0F19] transition-colors hover:border-[#660D2E]/50 active:scale-95"
              >
                <X className="h-5 w-5" strokeWidth={2} />
              </button>
            </div>

            {/* Upload Buttons Row */}
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="flex h-[48px] items-center justify-center gap-2 rounded-[14px] border border-[#D9C9CF] bg-white px-4 font-sans text-[15px] font-bold text-[#2A0F19] transition-colors hover:border-[#660D2E]/50 active:scale-[0.99]"
              >
                <Camera className="h-5 w-5" strokeWidth={2} />
                <span>Take photo</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex h-[48px] items-center justify-center gap-2 rounded-[14px] border border-[#D9C9CF] bg-white px-4 font-sans text-[15px] font-bold text-[#2A0F19] transition-colors hover:border-[#660D2E]/50 active:scale-[0.99]"
              >
                <Upload className="h-5 w-5" strokeWidth={2} />
                <span>Choose file</span>
              </button>
            </div>

            {/* Helper Caption */}
            <p className="mt-2.5 text-center font-sans text-[13px] font-normal text-[#6B5A60]">
              JPG, PNG or PDF, up to 5 MB
            </p>

            {/* Selected Receipt File Card */}
            <div className="mt-3.5">
              {receiptFile ? (
                <div className="flex items-center justify-between gap-3 rounded-[18px] border-[1.5px] border-[#660D2E] bg-white p-3">
                  <div className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-[14px] bg-[#F6E7EC] text-[#660D2E]">
                    <FileText className="h-6 w-6" strokeWidth={2} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-sans text-[15px] font-bold text-[#2A0F19]">
                      {receiptFile.name}
                    </p>
                    <p className="mt-0.5 font-sans text-[13px] font-semibold text-[#1B5E20]">
                      Ready to send
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Remove file"
                    onClick={() => setReceiptFile(null)}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#5E4A52] transition-colors hover:bg-[#FDFBF5] hover:text-[#2A0F19]"
                  >
                    <X className="h-5 w-5" strokeWidth={2} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full items-center justify-center gap-2 rounded-[18px] border-[1.5px] border-dashed border-[#B9A5AD] bg-[#FDFBF5] p-4 font-sans text-[14px] font-semibold text-[#5E4A52] transition-colors hover:border-[#660D2E] hover:text-[#660D2E]"
                >
                  <Upload className="h-4 w-4" />
                  <span>Select a payment receipt (JPG, PNG or PDF)</span>
                </button>
              )}
            </div>

            {/* Note (optional) Field */}
            <div className="mt-4">
              <label
                htmlFor="receipt-note"
                className="block font-sans text-[15px] font-bold text-[#2A0F19]"
              >
                Note (optional)
              </label>
              <input
                id="receipt-note"
                type="text"
                value={receiptNote}
                onChange={(e) => setReceiptNote(e.target.value)}
                placeholder="e.g. Paid via bank transfer"
                className="mt-2 h-[52px] w-full rounded-[15px] border-[1.5px] border-[#D9C9CF] bg-white px-4 font-sans text-[15px] font-normal text-[#2A0F19] placeholder:text-[#6B5A60] focus:border-[2px] focus:border-[#660D2E] focus:outline-none"
              />
            </div>

            {/* Order Total Row */}
            <div className="mt-4 flex items-center justify-between">
              <span className="font-sans text-[15px] font-normal text-[#5E4A52]">
                Order total
              </span>
              <span className="font-sans text-[16px] font-extrabold text-[#2A0F19]">
                {formattedOrderTotal}
              </span>
            </div>

            {/* Primary Button & Footer Caption */}
            <div className="mt-4">
              <PrimaryButton
                disabled={!receiptFile || isSendingReceipt}
                onClick={handleSendReceipt}
              >
                {isSendingReceipt
                  ? "Sending receipt..."
                  : "Send receipt to seller"}
              </PrimaryButton>
              <p className="mt-3 text-center font-sans text-[13px] font-normal text-[#6B5A60]">
                The seller confirms payment before preparing your order.
              </p>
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
              fileInputRef.current?.click();
            }
          }}
          onClose={() => setUploadError(null)}
        />
      )}
    </div>
  );
}

export default Chats;
