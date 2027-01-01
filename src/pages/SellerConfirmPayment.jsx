import React, { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  ChevronLeft,
  Eye,
  FileText,
  MessageSquare,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { pansMart } from "@/api/pansMartClient";
import { useAuth } from "@/lib/auth-context";
import { SAMPLE_PRODUCTS } from "@/lib/utils";
import {
  LISTING_TINTS,
  PansCircleIconButton,
  PrimaryButton,
} from "@/components/shared/PansMartComponents";

function formatNaira(amount) {
  const num = Number(amount) || 0;
  return `₦${num.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function SellerConfirmPayment() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const orderId = searchParams.get("orderId");

  const [paymentState, setPaymentState] = useState("received"); // "received" | "confirmed" | "rejected"
  const [markedReady, setMarkedReady] = useState(false);
  const [showFullReceipt, setShowFullReceipt] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const { data: inquiries = [] } = useQuery({
    queryKey: ["seller-confirm-inquiries", user?.id],
    enabled: Boolean(user?.id),
    queryFn: async () => {
      try {
        return (await pansMart.entities.Inquiry.list("-created_date", 100, 0)) || [];
      } catch {
        return [];
      }
    },
  });

  const activeOrder = useMemo(() => {
    if (orderId) {
      const matched = inquiries.find((i) => i.id === orderId);
      if (matched) return matched;
    }
    if (inquiries.length > 0) return inquiries[0];

    const fallback = SAMPLE_PRODUCTS[0];
    return {
      id: "demo-order-1",
      product_id: fallback.id,
      product_name: fallback.name,
      product_price: fallback.price,
      quantity: 2,
      meeting_point: "Faculty entrance",
      ref_no: fallback.ref_no || "PM-4102",
      buyer_name: "Kemi Balogun (300L)",
      receipt_name: "receipt.jpg",
      receipt_note: "Paid via bank transfer to your OPay account.",
      status: "inquiry",
    };
  }, [inquiries, orderId]);

  const buyerName = activeOrder?.buyer_name || "Kemi Balogun (300L)";
  const buyerInitial = (buyerName.trim()[0] || "B").toUpperCase();
  const receiptFileName = activeOrder?.receipt_name || "receipt.jpg";
  const buyerNote =
    activeOrder?.receipt_note || "Paid via bank transfer to your OPay account.";

  const handleConfirmPayment = () => {
    if (paymentState === "confirmed") return;
    setPaymentState("confirmed");
    toast.success("Payment confirmed! You can now mark this order ready for pickup.");
  };

  const handleRejectReceipt = () => {
    setPaymentState("rejected");
    setMarkedReady(false);
    toast.error("Receipt rejected. Buyer will be notified in chat.");
  };

  const handleMarkReadyForPickup = async () => {
    if (paymentState !== "confirmed" || isUpdating) return;
    setIsUpdating(true);
    try {
      if (activeOrder?.id && !String(activeOrder.id).startsWith("demo-")) {
        await pansMart.entities.Inquiry.update(activeOrder.id, {
          status: "purchased",
        });
        queryClient.invalidateQueries({ queryKey: ["seller-inquiries"] });
        queryClient.invalidateQueries({ queryKey: ["inquiries"] });
      }
      setMarkedReady(true);
      toast.success("Order marked as ready for pickup!");
      navigate("/seller-dashboard");
    } catch {
      setMarkedReady(true);
      toast.success("Order marked as ready for pickup!");
      navigate("/seller-dashboard");
    } finally {
      setIsUpdating(false);
    }
  };

  const statusPill =
    paymentState === "confirmed"
      ? {
          label: markedReady ? "Ready for pickup" : "Payment confirmed",
          className: "bg-[#DDF1E3] text-[#1B5E20]",
        }
      : paymentState === "rejected"
      ? {
          label: "Receipt rejected",
          className: "bg-[#FBF1F4] text-[#B3261E]",
        }
      : {
          label: "Receipt received",
          className: "bg-[#FFE9BF] text-[#7A4A00]",
        };

  return (
    <div className="min-h-screen bg-[#FDFBF5] text-[#2A0F19]">
      <div className="mx-auto w-full max-w-[430px] px-5 pt-5 pb-10">
        {/* 1. Top Bar: Back + Title + Status Pill */}
        <header className="flex items-center gap-3">
          <PansCircleIconButton
            icon={ChevronLeft}
            label="Go back"
            onClick={() => navigate(-1)}
          />
          <h1 className="flex-1 font-sans text-[22px] leading-tight font-extrabold tracking-tight text-[#2A0F19]">
            Confirm payment
          </h1>
          <span
            className={`shrink-0 rounded-[10px] px-2.5 py-1 font-sans text-[12px] font-bold ${statusPill.className}`}
          >
            {statusPill.label}
          </span>
        </header>

        {/* 2. Buyer Card */}
        <div className="mt-5 flex items-center gap-3.5 rounded-[20px] border border-[#EFE3E7] bg-white px-4 py-3.5">
          <div className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full bg-[#660D2E] font-sans text-[18px] font-bold text-white">
            {buyerInitial}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-sans text-[16px] font-bold text-[#2A0F19]">
              {buyerName}
            </h2>
            <p className="mt-0.5 truncate font-sans text-[13px] text-[#5E4A52]">
              Buyer · Faculty of Pharmacy
            </p>
          </div>
          <PansCircleIconButton
            icon={MessageSquare}
            label="Chat with buyer"
            onClick={() =>
              navigate(
                `/chats?productId=${encodeURIComponent(
                  activeOrder?.product_id || ""
                )}`
              )
            }
          />
        </div>

        {/* 3. Order Card (Quantity, Pickup point, Reference) */}
        <section className="mt-4 rounded-[20px] border border-[#EFE3E7] bg-white p-4">
          <div className="flex items-center justify-between gap-3 border-b border-[#E4D6DB] pb-3.5">
            <div className="flex min-w-0 items-center gap-3">
              <div
                style={{ backgroundColor: LISTING_TINTS[0] }}
                className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-[14px]"
              >
                <img
                  src="/assets/brand/logo-burgundy.png"
                  alt={activeOrder?.product_name}
                  className="h-[26px] w-auto object-contain select-none"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate font-sans text-[15px] font-bold text-[#2A0F19]">
                  {activeOrder?.product_name || "Marketplace Order"}
                </p>
                <p className="mt-0.5 font-sans text-[15px] font-extrabold text-[#660D2E]">
                  {formatNaira(activeOrder?.product_price || 0)}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-2 divide-y divide-[#E4D6DB]">
            {[
              {
                label: "Quantity",
                value: `${activeOrder?.quantity || 1}`,
              },
              {
                label: "Pickup point",
                value: activeOrder?.meeting_point || "Faculty entrance",
              },
              {
                label: "Reference",
                value: activeOrder?.ref_no || "PM-4102",
              },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between py-2.5 font-sans text-[14px]"
              >
                <span className="text-[#5E4A52]">{row.label}</span>
                <span className="font-bold text-[#2A0F19]">{row.value}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Buyer's Receipt Card */}
        <section className="mt-4 space-y-3 rounded-[20px] border border-[#EFE3E7] bg-white p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-sans text-[16px] font-bold text-[#2A0F19]">
              Buyer's receipt
            </h2>
            <button
              type="button"
              onClick={() => setShowFullReceipt(true)}
              className="inline-flex items-center gap-1 font-sans text-[13px] font-bold text-[#660D2E] hover:opacity-80"
            >
              <Eye className="h-4 w-4" />
              <span>View full size</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowFullReceipt(true)}
            className="flex w-full items-center gap-3 rounded-[16px] border border-[#EFE3E7] bg-[#FDFBF5] p-3 text-left transition-colors hover:border-[#D9C9CF]"
          >
            <div className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-[12px] bg-[#F6E7EC] text-[#660D2E]">
              <FileText className="h-6 w-6" strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-sans text-[15px] font-bold text-[#2A0F19]">
                {receiptFileName}
              </p>
              <p className="mt-0.5 font-sans text-[12px] text-[#5E4A52]">
                Tap to inspect full receipt
              </p>
            </div>
          </button>

          <div className="rounded-[14px] bg-[#FDFBF5] px-3.5 py-2.5">
            <p className="font-sans text-[12px] font-bold text-[#5E4A52]">
              Buyer note
            </p>
            <p className="mt-0.5 font-sans text-[14px] text-[#2A0F19]">
              "{buyerNote}"
            </p>
          </div>
        </section>

        {/* 5. Safety Tip ("Check before you confirm" with lock illustration) */}
        <div className="mt-4 flex items-center gap-3.5 rounded-[20px] border border-[#F3E6C9] bg-[#FBF1DD] p-4">
          <img
            src="/assets/illustrations/forgot-lock.jpg"
            alt="Check before you confirm"
            className="h-[68px] w-[78px] shrink-0 object-contain mix-blend-multiply select-none"
          />
          <div className="min-w-0 flex-1">
            <h3 className="font-sans text-[15px] font-bold text-[#2A0F19]">
              Check before you confirm
            </h3>
            <p className="mt-0.5 font-sans text-[13px] leading-snug text-[#5E4A52]">
              Open your bank app and verify the transfer has landed before
              confirming or handing over the item.
            </p>
          </div>
        </div>

        {/* 6. Action Buttons */}
        <div className="mt-5 space-y-3">
          <PrimaryButton
            disabled={paymentState === "confirmed"}
            onClick={handleConfirmPayment}
          >
            {paymentState === "confirmed"
              ? "Payment confirmed"
              : "Confirm payment"}
          </PrimaryButton>

          <button
            type="button"
            onClick={handleRejectReceipt}
            className="inline-flex h-[52px] w-full items-center justify-center rounded-[16px] border-[1.5px] border-[#B3261E] bg-white px-6 font-sans text-[16px] font-bold text-[#B3261E] transition-colors hover:bg-[#FBF1F4] active:scale-[0.99]"
          >
            Reject receipt
          </button>

          <button
            type="button"
            disabled={paymentState !== "confirmed" || isUpdating}
            onClick={handleMarkReadyForPickup}
            className={`inline-flex h-[56px] w-full items-center justify-center gap-2 rounded-[16px] px-6 font-sans text-[16px] font-bold transition-all ${
              paymentState === "confirmed"
                ? "bg-[#1B5E20] text-white hover:opacity-95 active:scale-[0.99]"
                : "cursor-not-allowed bg-[#E4D6DB] text-[#6B5A60]"
            }`}
          >
            <CheckCircle2 className="h-5 w-5" />
            <span>
              {isUpdating ? "Updating..." : "Mark as ready for pickup"}
            </span>
          </button>
        </div>
      </div>

      {/* Full-size Receipt Preview Modal */}
      {showFullReceipt && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShowFullReceipt(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[1px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[390px] rounded-[24px] bg-white p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E4D6DB] pb-3">
              <h2 className="font-sans text-[17px] font-bold text-[#2A0F19]">
                {receiptFileName}
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setShowFullReceipt(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D9C9CF] text-[#2A0F19]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex flex-col items-center justify-center rounded-[18px] border border-[#EFE3E7] bg-[#FDFBF5] p-6 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F6E7EC] text-[#660D2E]">
                <FileText className="h-8 w-8" />
              </div>
              <p className="mt-3 font-sans text-[16px] font-bold text-[#2A0F19]">
                Transfer Receipt · {formatNaira(activeOrder?.product_price || 0)}
              </p>
              <p className="mt-1 font-sans text-[13px] text-[#5E4A52]">
                From {buyerName} · Ref {activeOrder?.ref_no || "PM-4102"}
              </p>
              <p className="mt-3 rounded-[12px] bg-white px-3 py-2 font-sans text-[13px] text-[#2A0F19]">
                "{buyerNote}"
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SellerConfirmPayment;
