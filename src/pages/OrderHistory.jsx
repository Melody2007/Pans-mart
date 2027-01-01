import React, { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, ChevronDown, ChevronLeft, Copy, Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { pansMart } from "@/api/pansMartClient";
import { useAuth } from "@/lib/auth-context";
import { SAMPLE_PRODUCTS, buildWhatsappLink, generateRefNo } from "@/lib/utils";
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

function getSellerBankDetails(item, businessTitle) {
  if (item?.bank_name && item?.account_number && item?.account_name) {
    return {
      bankName: item.bank_name,
      accountNumber: item.account_number,
      accountName: item.account_name,
    };
  }

  const sellerKey = String(
    item?.seller_id || item?.seller || businessTitle || ""
  ).toLowerCase();
  const rawDigits = String(item?.whatsapp || "8034521980").replace(/\D/g, "");
  const fallbackAcctNo =
    rawDigits.length >= 10 ? rawDigits.slice(-10) : "8034521980";

  if (
    sellerKey.includes("tunde") ||
    sellerKey.includes("usr_seller_2") ||
    sellerKey.includes("medstyle")
  ) {
    return {
      bankName: "GTBank",
      accountNumber: fallbackAcctNo,
      accountName: item?.seller || businessTitle || "Tunde Adeyemi",
    };
  }

  if (sellerKey.includes("halima") || sellerKey.includes("usr_seller_3")) {
    return {
      bankName: "Access Bank",
      accountNumber: fallbackAcctNo,
      accountName: item?.seller || businessTitle || "Halima Yusuf",
    };
  }

  return {
    bankName: "OPay",
    accountNumber: fallbackAcctNo,
    accountName: item?.seller || businessTitle || "Chidinma Okafor",
  };
}

export function OrderHistory() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const requestedProductId = searchParams.get("productId");

  const [quantity, setQuantity] = useState(2);
  const [fulfillment, setFulfillment] = useState("pickup");
  const [meetingPoint, setMeetingPoint] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("pickup_pay");
  const [showBankDetails, setShowBankDetails] = useState(true);
  const [copiedField, setCopiedField] = useState("");
  const [showItemPicker, setShowItemPicker] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  // Fetch approved marketplace listings
  const { data: products = SAMPLE_PRODUCTS } = useQuery({
    queryKey: ["products", "checkout-products"],
    queryFn: async () => {
      try {
        const list = await pansMart.entities.Product.filter(
          { status: "approved" },
          "-created_date",
          100,
          0
        );
        return list && list.length > 0 ? list : SAMPLE_PRODUCTS;
      } catch {
        return SAMPLE_PRODUCTS;
      }
    },
  });

  // Fetch buyer's past/active inquiries
  const { data: inquiries = [] } = useQuery({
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

  // Resolve the active listing/order item
  const activeItem = useMemo(() => {
    const catalog = products.length > 0 ? products : SAMPLE_PRODUCTS;

    if (requestedProductId) {
      const fromCatalog = catalog.find((p) => p.id === requestedProductId);
      if (fromCatalog) return fromCatalog;

      const fromInquiry = inquiries.find(
        (i) => i.product_id === requestedProductId
      );
      if (fromInquiry) {
        return {
          id: fromInquiry.product_id,
          name: fromInquiry.product_name,
          business_name: fromInquiry.seller_name,
          seller: fromInquiry.seller_name,
          seller_id: fromInquiry.seller_id,
          whatsapp: fromInquiry.seller_whatsapp,
          price: Number(fromInquiry.product_price) || 0,
          category: "Marketplace Order",
          image_url: fromInquiry.product_image || "",
        };
      }
    }

    if (inquiries.length > 0) {
      const recent = inquiries[0];
      const matched = catalog.find((p) => p.id === recent.product_id);
      if (matched) return matched;
      return {
        id: recent.product_id || "inquiry-item",
        name: recent.product_name,
        business_name: recent.seller_name,
        seller: recent.seller_name,
        seller_id: recent.seller_id,
        whatsapp: recent.seller_whatsapp,
        price: Number(recent.product_price) || 0,
        category: "Recent Order",
        image_url: recent.product_image || "",
      };
    }

    return catalog[0] || SAMPLE_PRODUCTS[0];
  }, [products, inquiries, requestedProductId]);

  const activeIndex = useMemo(() => {
    const catalog = products.length > 0 ? products : SAMPLE_PRODUCTS;
    const idx = catalog.findIndex((p) => p.id === activeItem?.id);
    return idx >= 0 ? idx : 0;
  }, [products, activeItem]);

  const businessTitle =
    activeItem?.business_name ||
    activeItem?.seller ||
    activeItem?.name ||
    "Nectar & Crumb Kitchen";
  const categoryLabel = activeItem?.category || "Food & Snacks";

  const unitPrice = Number(activeItem?.price) || 0;
  const itemsSubtotal = unitPrice * quantity;
  const deliveryFee = fulfillment === "delivery" ? 500 : 0;
  const totalAmount = itemsSubtotal + deliveryFee;
  const bankDetails = useMemo(
    () => getSellerBankDetails(activeItem, businessTitle),
    [activeItem, businessTitle]
  );

  const handleCopyBankField = async (fieldKey, label, value) => {
    try {
      await navigator.clipboard.writeText(String(value));
      setCopiedField(fieldKey);
      toast.success(`${label} copied`);
      setTimeout(() => {
        setCopiedField((prev) => (prev === fieldKey ? "" : prev));
      }, 1800);
    } catch {
      toast.error("Could not copy to clipboard.");
    }
  };

  const handlePlaceOrder = async () => {
    if (!activeItem || isPlacingOrder) return;
    setIsPlacingOrder(true);

    const fulfillmentLabel =
      fulfillment === "pickup" ? "Pick up on campus" : "Delivery";
    const paymentLabel =
      paymentMethod === "pickup_pay" ? "Pay on pickup" : "Bank transfer";
    const locationNote = meetingPoint.trim()
      ? `, Location: ${meetingPoint.trim()}`
      : "";

    const whatsappUrl = buildWhatsappLink({
      whatsapp: activeItem.whatsapp,
      productName: `${activeItem.name} (Qty: ${quantity}, ${fulfillmentLabel}${locationNote}, ${paymentLabel}, Total: ${formatNaira(
        totalAmount
      )})`,
    });

    try {
      await Promise.allSettled([
        pansMart.functions.invoke("logWhatsappClick", {
          product_id: activeItem.id,
          product_name: activeItem.name,
          seller_id:
            activeItem.seller_id ||
            activeItem.created_by ||
            activeItem.seller,
        }),
        pansMart.functions.invoke("notifySellerContact", {
          product_id: activeItem.id,
          product_name: activeItem.name,
          seller_id:
            activeItem.seller_id ||
            activeItem.created_by ||
            activeItem.seller,
          buyer_name: user?.full_name || user?.email || "Student Buyer",
        }),
        pansMart.entities.Inquiry.create({
          product_id: activeItem.id,
          product_name: activeItem.name,
          product_image: activeItem.image_url || "",
          product_price: totalAmount,
          quantity,
          fulfillment,
          meeting_point: meetingPoint.trim(),
          payment_method: paymentMethod,
          seller_name: businessTitle,
          seller_id: activeItem.seller_id || "",
          seller_whatsapp: activeItem.whatsapp || "",
          status: "inquiry",
          buyer_id: user?.id,
          created_date: new Date().toISOString(),
        }),
      ]);

      queryClient.invalidateQueries({ queryKey: ["inquiries"] });
      toast.success("Order placed!");
      navigate("/order-confirmed", {
        state: {
          order: {
            productId: activeItem.id,
            productName: activeItem.name,
            sellerName: businessTitle,
            totalAmount,
            quantity,
            fulfillment,
            meetingPoint: meetingPoint.trim(),
            paymentMethod,
            refNo: generateRefNo(),
          },
        },
      });
    } catch {
      navigate("/order-confirmed");
    } finally {
      setIsPlacingOrder(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF5] text-[#2A0F19]">
      <div className="mx-auto w-full max-w-[430px] px-5 pt-5 pb-10">
        {/* 1. Top Bar: Back Button + "Checkout" Title */}
        <header className="flex items-center gap-3.5">
          <PansCircleIconButton
            icon={ChevronLeft}
            label="Go back"
            onClick={() => navigate(-1)}
          />
          <h1 className="font-sans text-[24px] leading-tight font-extrabold tracking-tight text-[#2A0F19]">
            Checkout
          </h1>
        </header>

        {/* 2. Illustration Banner (banner-cream #FBF1DD + purchase-cart.jpg) */}
        <div className="mt-5 flex h-[156px] w-full items-center justify-center overflow-hidden rounded-[24px] bg-[#FBF1DD] p-3">
          <img
            src="/assets/illustrations/purchase-cart.jpg"
            alt="Checkout illustration"
            className="h-full w-auto object-contain mix-blend-multiply select-none"
          />
        </div>

        {/* 3. Order Item Card with Quantity Stepper */}
        <div className="mt-5 rounded-[20px] border border-[#EFE3E7] bg-white p-3.5">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setShowItemPicker((prev) => !prev)}
              className="flex min-w-0 flex-1 items-center gap-3 text-left"
              title="Switch item"
            >
              <div
                style={{
                  backgroundColor:
                    LISTING_TINTS[activeIndex % LISTING_TINTS.length],
                }}
                className="flex h-[56px] w-[56px] shrink-0 items-center justify-center rounded-[14px]"
              >
                <img
                  src="/assets/brand/logo-burgundy.png"
                  alt={businessTitle}
                  className="h-[28px] w-auto object-contain select-none"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1">
                  <p className="truncate font-sans text-[16px] font-bold text-[#2A0F19]">
                    {businessTitle}
                  </p>
                  <ChevronDown className="h-4 w-4 shrink-0 text-[#5E4A52]" />
                </div>
                <p className="mt-0.5 truncate font-sans text-[13px] font-normal text-[#5E4A52]">
                  {categoryLabel}
                </p>
              </div>
            </button>

            {/* Quantity Stepper */}
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#660D2E] transition-colors hover:bg-[#F6E7EC] active:scale-95"
              >
                <Minus className="h-4 w-4" strokeWidth={2.5} />
              </button>
              <span className="min-w-[20px] text-center font-sans text-[16px] font-bold text-[#2A0F19]">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => q + 1)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#660D2E] transition-colors hover:bg-[#F6E7EC] active:scale-95"
              >
                <Plus className="h-4 w-4" strokeWidth={2.5} />
              </button>
            </div>
          </div>

          {/* Expandable Item Switcher */}
          {showItemPicker && (
            <div className="mt-3 border-t border-[#E4D6DB] pt-2.5">
              <p className="mb-1.5 font-sans text-[12px] font-bold text-[#5E4A52]">
                Select listing to order
              </p>
              <div className="max-h-44 space-y-1 overflow-y-auto">
                {(products.length > 0 ? products : SAMPLE_PRODUCTS).map(
                  (item) => {
                    const isSelected = item.id === activeItem?.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setSearchParams({ productId: item.id });
                          setShowItemPicker(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-[12px] px-3 py-2 text-left text-[13px] transition-colors ${
                          isSelected
                            ? "bg-[#F6E7EC] font-bold text-[#660D2E]"
                            : "text-[#2A0F19] hover:bg-[#FDFBF5]"
                        }`}
                      >
                        <div className="min-w-0 pr-2">
                          <p className="truncate font-semibold">{item.name}</p>
                          <p className="truncate text-[12px] text-[#5E4A52]">
                            {item.business_name || item.seller}
                          </p>
                        </div>
                        <span className="shrink-0 font-bold text-[#660D2E]">
                          {formatNaira(item.price)}
                        </span>
                      </button>
                    );
                  }
                )}
              </div>
            </div>
          )}
        </div>

        {/* 4. "How do you want it?" Fulfillment Selector */}
        <section className="mt-6">
          <h2 className="font-sans text-[18px] font-bold text-[#2A0F19]">
            How do you want it?
          </h2>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setFulfillment("pickup")}
              className={`h-[50px] rounded-[14px] px-3 font-sans text-[15px] transition-colors ${
                fulfillment === "pickup"
                  ? "border-[2px] border-[#660D2E] bg-white font-bold text-[#660D2E]"
                  : "border border-[#D9C9CF] bg-white font-semibold text-[#2A0F19]"
              }`}
            >
              Pick up on campus
            </button>
            <button
              type="button"
              onClick={() => setFulfillment("delivery")}
              className={`h-[50px] rounded-[14px] px-3 font-sans text-[15px] transition-colors ${
                fulfillment === "delivery"
                  ? "border-[2px] border-[#660D2E] bg-white font-bold text-[#660D2E]"
                  : "border border-[#D9C9CF] bg-white font-semibold text-[#2A0F19]"
              }`}
            >
              Delivery
            </button>
          </div>
        </section>

        {/* 5. "Meeting point" Input */}
        <section className="mt-5">
          <label
            htmlFor="meeting-point"
            className="block font-sans text-[15px] font-bold text-[#2A0F19]"
          >
            Meeting point
          </label>
          <input
            id="meeting-point"
            type="text"
            value={meetingPoint}
            onChange={(e) => setMeetingPoint(e.target.value)}
            placeholder="e.g. Faculty entrance"
            className="mt-2 h-[52px] w-full rounded-[15px] border-[1.5px] border-[#D9C9CF] bg-white px-4 font-sans text-[15px] font-normal text-[#2A0F19] placeholder:text-[#6B5A60] focus:border-[2px] focus:border-[#660D2E] focus:outline-none"
          />
        </section>

        {/* 6. "Payment" Radio Cards */}
        <section className="mt-6">
          <h2 className="font-sans text-[18px] font-bold text-[#2A0F19]">
            Payment
          </h2>
          <div className="mt-3 space-y-2.5">
            {[
              { id: "pickup_pay", label: "Pay on pickup" },
              { id: "transfer", label: "Bank transfer" },
            ].map((option) => {
              const selected = paymentMethod === option.id;
              const isTransfer = option.id === "transfer";
              return (
                <div
                  key={option.id}
                  className={`overflow-hidden rounded-[16px] border bg-white transition-colors ${
                    selected && isTransfer
                      ? "border-[#660D2E]"
                      : "border-[#EFE3E7] hover:border-[#D9C9CF]"
                  }`}
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => {
                      if (isTransfer) {
                        if (selected) {
                          setShowBankDetails((prev) => !prev);
                        } else {
                          setPaymentMethod("transfer");
                          setShowBankDetails(true);
                        }
                      } else {
                        setPaymentMethod(option.id);
                      }
                    }}
                    className="flex h-[56px] w-full items-center justify-between gap-3.5 px-4 text-left"
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full ${
                          selected
                            ? "border-[2px] border-[#660D2E]"
                            : "border-[1.75px] border-[#8C7A82]"
                        }`}
                      >
                        {selected && (
                          <span className="h-[12px] w-[12px] rounded-full bg-[#660D2E]" />
                        )}
                      </span>
                      <span className="font-sans text-[16px] font-medium text-[#2A0F19]">
                        {option.label}
                      </span>
                    </div>

                    {isTransfer && (
                      <ChevronDown
                        className={`h-5 w-5 text-[#5E4A52] transition-transform duration-200 ${
                          selected && showBankDetails ? "rotate-180 text-[#660D2E]" : ""
                        }`}
                      />
                    )}
                  </button>

                  {isTransfer && selected && showBankDetails && (
                    <div className="space-y-2.5 border-t border-[#E4D6DB] bg-[#FDFBF5] px-4 py-3.5">
                      {[
                        {
                          key: "accountName",
                          label: "Account name",
                          value: bankDetails.accountName,
                        },
                        {
                          key: "accountNumber",
                          label: "Account number",
                          value: bankDetails.accountNumber,
                          mono: true,
                        },
                        {
                          key: "bankName",
                          label: "Bank name",
                          value: bankDetails.bankName,
                        },
                      ].map((row) => {
                        const isCopied = copiedField === row.key;
                        return (
                          <div
                            key={row.key}
                            className="flex items-center justify-between gap-3 rounded-[12px] border border-[#EFE3E7] bg-white px-3 py-2.5"
                          >
                            <div className="min-w-0">
                              <p className="font-sans text-[12px] font-medium text-[#5E4A52]">
                                {row.label}
                              </p>
                              <p
                                className={`mt-0.5 truncate text-[14px] font-bold text-[#2A0F19] ${
                                  row.mono ? "font-mono tracking-wide" : "font-sans"
                                }`}
                              >
                                {row.value}
                              </p>
                            </div>
                            <button
                              type="button"
                              aria-label={`Copy ${row.label}`}
                              onClick={() =>
                                handleCopyBankField(row.key, row.label, row.value)
                              }
                              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[10px] border border-[#D9C9CF] bg-[#FDFBF5] px-2.5 font-sans text-[12px] font-bold text-[#660D2E] transition-colors hover:bg-[#F6E7EC] active:scale-95"
                            >
                              {isCopied ? (
                                <>
                                  <Check className="h-3.5 w-3.5 text-[#1B5E20]" />
                                  <span className="text-[#1B5E20]">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                        );
                      })}
                      <p className="font-sans text-[12px] text-[#5E4A52]">
                        Transfer the total amount and share your receipt with the seller.
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* 7. Summary Totals Card */}
        <section className="mt-5 space-y-2.5 rounded-[20px] border border-[#EFE3E7] bg-white p-4">
          <div className="flex items-center justify-between font-sans text-[15px] text-[#5E4A52]">
            <span>Items ({quantity})</span>
            <span className="font-medium text-[#2A0F19]">
              {formatNaira(itemsSubtotal)}
            </span>
          </div>

          <div className="flex items-center justify-between font-sans text-[15px] text-[#5E4A52]">
            <span>Delivery</span>
            <span className="font-medium text-[#2A0F19]">
              {formatNaira(deliveryFee)}
            </span>
          </div>

          <div className="flex items-center justify-between border-t border-[#E4D6DB] pt-2.5 font-sans text-[17px] font-extrabold text-[#2A0F19]">
            <span>Total</span>
            <span>{formatNaira(totalAmount)}</span>
          </div>
        </section>

        {/* 8. Primary CTA Button */}
        <div className="mt-5">
          <PrimaryButton disabled={isPlacingOrder} onClick={handlePlaceOrder}>
            {isPlacingOrder ? "Placing order..." : "Place order"}
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}

export default OrderHistory;
