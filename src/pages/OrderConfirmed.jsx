import React, { useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Check } from "lucide-react";
import { pansMart } from "@/api/pansMartClient";
import { useAuth } from "@/lib/auth-context";
import { SAMPLE_PRODUCTS, generateRefNo } from "@/lib/utils";
import {
  GhostButton,
  LISTING_TINTS,
  PrimaryButton,
} from "@/components/shared/PansMartComponents";

function formatNaira(amount) {
  const num = Number(amount) || 0;
  return `₦${num.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

const PROGRESS_STEPS = [
  {
    title: "Order placed",
    subtitle: "Waiting for your receipt",
    done: true,
  },
  {
    title: "Seller confirms payment",
    subtitle: "After you send your receipt",
    done: false,
  },
  {
    title: "Ready for pickup",
    subtitle: "The seller will message you",
    done: false,
  },
  {
    title: "Completed",
    subtitle: "Meet the seller and collect your order",
    done: false,
  },
];

export function OrderConfirmed() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const passedOrder = location.state?.order || null;

  const { data: inquiries = [] } = useQuery({
    queryKey: ["inquiries", user?.id],
    enabled: Boolean(user?.id) && !passedOrder,
    queryFn: async () => {
      try {
        return (await pansMart.entities.Inquiry.list("-created_date", 20, 0)) || [];
      } catch {
        return [];
      }
    },
  });

  const order = useMemo(() => {
    if (passedOrder) return passedOrder;
    if (inquiries.length > 0) {
      const latest = inquiries[0];
      return {
        productId: latest.product_id,
        productName: latest.product_name,
        sellerName: latest.seller_name,
        totalAmount: latest.product_price,
        quantity: latest.quantity || 2,
        fulfillment: latest.fulfillment || "pickup",
        meetingPoint: latest.meeting_point || "",
        paymentMethod: latest.payment_method || "pickup_pay",
        refNo: latest.ref_no || generateRefNo(),
      };
    }
    const fallback = SAMPLE_PRODUCTS[0];
    return {
      productId: fallback.id,
      productName: fallback.name,
      sellerName: fallback.business_name || fallback.seller,
      totalAmount: fallback.price,
      quantity: 2,
      fulfillment: "pickup",
      meetingPoint: "Faculty entrance",
      paymentMethod: "pickup_pay",
      refNo: "PM-4102",
    };
  }, [passedOrder, inquiries]);

  const chatTarget = `/chats?productId=${encodeURIComponent(
    order.productId || ""
  )}`;
  const receiptTarget = `/chats?productId=${encodeURIComponent(
    order.productId || ""
  )}&uploadReceipt=1`;

  const qty = order.quantity || 2;

  return (
    <div className="min-h-screen bg-[#FDFBF5] text-[#2A0F19]">
      <div className="mx-auto w-full max-w-[430px] px-5 pt-5 pb-10">
        {/* 1. Top Right Close Link */}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="font-sans text-[15px] font-bold text-[#660D2E] transition-opacity hover:opacity-80"
          >
            Close
          </button>
        </div>

        {/* 2. Illustration & "Order placed!" Heading */}
        <div className="mt-2 text-center">
          <div className="mx-auto flex h-[156px] w-[156px] items-center justify-center overflow-hidden rounded-[16px] bg-white p-2">
            <img
              src="/assets/illustrations/dashboard-highfive.jpg"
              alt="Order placed"
              className="h-full w-full object-contain select-none"
            />
          </div>

          <h1 className="mt-4 font-sans text-[28px] leading-tight font-extrabold tracking-tight text-[#2A0F19]">
            Order placed!
          </h1>
          <p className="mx-auto mt-2 max-w-[310px] font-sans text-[15px] leading-snug font-normal text-[#5E4A52]">
            We sent your order to the seller. Send your payment receipt so they
            can confirm it.
          </p>
        </div>

        {/* 3. Order Summary Card */}
        <div className="mt-5 rounded-[20px] border border-[#EFE3E7] bg-white p-4">
          <div className="flex items-center justify-between gap-3 pb-3.5">
            <div className="flex min-w-0 items-center gap-3">
              <div
                style={{ backgroundColor: LISTING_TINTS[0] }}
                className="flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-[14px]"
              >
                <img
                  src="/assets/brand/logo-burgundy.png"
                  alt={order.sellerName}
                  className="h-[26px] w-auto object-contain select-none"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate font-sans text-[15px] font-bold text-[#2A0F19]">
                  {order.sellerName || order.productName}
                </p>
                <p className="mt-0.5 truncate font-sans text-[13px] text-[#5E4A52]">
                  {qty} {qty === 1 ? "item" : "items"} ·{" "}
                  {order.fulfillment === "delivery"
                    ? "Delivery"
                    : "Pick up on campus"}
                </p>
              </div>
            </div>

            <span className="shrink-0 font-sans text-[16px] font-extrabold text-[#2A0F19]">
              {formatNaira(order.totalAmount)}
            </span>
          </div>

          <div className="flex items-center justify-between border-t border-[#E4D6DB] pt-3 font-sans text-[14px]">
            <span className="text-[#5E4A52]">Order reference</span>
            <span className="font-bold text-[#2A0F19]">
              {order.refNo || "PM-4102"}
            </span>
          </div>
        </div>

        {/* 4. Four-Step Vertical Progress Tracker */}
        <section className="mt-6 px-1">
          {PROGRESS_STEPS.map((step, idx) => {
            const isLast = idx === PROGRESS_STEPS.length - 1;
            return (
              <div key={step.title} className="flex gap-3.5">
                <div className="flex flex-col items-center">
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                      step.done
                        ? "bg-[#660D2E] text-white"
                        : "border-[1.75px] border-[#D9C9CF] bg-white"
                    }`}
                  >
                    {step.done && <Check className="h-4 w-4" strokeWidth={3} />}
                  </div>
                  {!isLast && (
                    <div
                      className={`my-0.5 h-8 w-[2px] ${
                        step.done ? "bg-[#660D2E]" : "bg-[#E4D6DB]"
                      }`}
                    />
                  )}
                </div>

                <div className={isLast ? "pb-0" : "pb-4"}>
                  <p className="font-sans text-[15px] font-bold text-[#2A0F19]">
                    {step.title}
                  </p>
                  <p className="mt-0.5 font-sans text-[13px] text-[#5E4A52]">
                    {step.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </section>

        {/* 5. Bottom Actions */}
        <div className="mt-6 space-y-3">
          <PrimaryButton onClick={() => navigate(receiptTarget)}>
            Send payment receipt
          </PrimaryButton>

          <GhostButton onClick={() => navigate(chatTarget)}>
            Chat with seller
          </GhostButton>

          <button
            type="button"
            onClick={() => navigate("/")}
            className="block w-full py-2.5 text-center font-sans text-[15px] font-bold text-[#660D2E] transition-opacity hover:opacity-80"
          >
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}

export default OrderConfirmed;
