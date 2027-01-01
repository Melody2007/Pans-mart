import React, { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  ChevronLeft,
  Flag,
  MessageSquare,
  Star,
} from "lucide-react";
import { pansMart } from "@/api/pansMartClient";
import {
  SAMPLE_PRODUCTS,
  buildWhatsappLink,
  formatDate,
} from "@/lib/utils";
import { ReviewDialog } from "@/components/listings/ReviewDialog";
import {
  PansCircleIconButton,
  PansListingCard,
  PrimaryButton,
} from "@/components/shared/PansMartComponents";

export function SellerProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [reviewOpen, setReviewOpen] = useState(false);

  const { data: sellerListings = [], isLoading: loadingListings } = useQuery({
    queryKey: ["seller-listings", id],
    queryFn: async () => {
      try {
        const allApproved = await pansMart.entities.Product.filter({
          status: "approved",
        });
        const source =
          allApproved && allApproved.length > 0 ? allApproved : SAMPLE_PRODUCTS;
        const matched = source.filter(
          (p) =>
            p.seller_id === id ||
            p.created_by === id ||
            p.seller === decodeURIComponent(id || "")
        );
        return matched.length > 0 ? matched : source.slice(0, 2);
      } catch {
        return SAMPLE_PRODUCTS.slice(0, 2);
      }
    },
  });

  const { data: sellerReviews = [], isLoading: loadingReviews } = useQuery({
    queryKey: ["seller-reviews", id],
    queryFn: async () => {
      try {
        const list = await pansMart.entities.Review.filter(
          { seller_id: id },
          "-created_date",
          50,
          0
        );
        return list || [];
      } catch {
        return [];
      }
    },
  });

  const sampleListing = sellerListings[0] || SAMPLE_PRODUCTS[0];
  const sellerName =
    sampleListing?.business_name ||
    sampleListing?.seller ||
    sellerReviews[0]?.seller_name ||
    "Student Seller";
  const sellerInitial = (sellerName.trim()[0] || "S").toUpperCase();
  const isVerified = sampleListing?.seller_status === "verified";

  const averageRating = useMemo(() => {
    if (sellerReviews.length === 0) {
      return sampleListing?.rating
        ? Number(sampleListing.rating).toFixed(1)
        : "5.0";
    }
    const sum = sellerReviews.reduce(
      (acc, r) => acc + (Number(r.rating) || 5),
      0
    );
    return (sum / sellerReviews.length).toFixed(1);
  }, [sellerReviews, sampleListing]);

  const ratingCounts = useMemo(() => {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    sellerReviews.forEach((r) => {
      const star = Math.min(5, Math.max(1, Math.round(Number(r.rating) || 5)));
      counts[star] += 1;
    });
    return counts;
  }, [sellerReviews]);

  const handleWhatsappClick = () => {
    const waUrl = buildWhatsappLink({
      whatsapp: sampleListing?.whatsapp,
      productName: sampleListing?.name || `${sellerName} listings`,
    });
    if (sampleListing?.id) {
      pansMart.functions
        .invoke("logWhatsappClick", {
          product_id: sampleListing.id,
          product_name: sampleListing.name,
          seller_id: sampleListing.seller_id || id,
        })
        .catch(() => null);
    }
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="min-h-screen bg-[#FDFBF5] text-[#2A0F19]">
      <div className="mx-auto w-full max-w-[430px] px-5 pt-5 pb-10">
        {/* 1. Ribbon Banner + Back Button + Overlapping Avatar */}
        <div className="relative">
          <div className="h-[150px] w-full overflow-hidden rounded-[24px] bg-[#E3E3E3]">
            <img
              src="/assets/illustrations/profile-ribbon.jpg"
              alt={sellerName}
              className="h-full w-full object-cover object-center select-none"
            />
          </div>

          <div className="absolute top-3 left-3">
            <PansCircleIconButton
              icon={ChevronLeft}
              label="Go back"
              onClick={() => navigate(-1)}
            />
          </div>

          <div className="-mt-[48px] ml-4 flex items-end justify-between pr-2">
            <div className="flex h-[88px] w-[88px] items-center justify-center rounded-full border-[4px] border-[#FDFBF5] bg-[#660D2E] font-sans text-[34px] font-extrabold text-white shadow-xs">
              {sellerInitial}
            </div>

            {isVerified && (
              <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-[#DDF1E3] px-3 py-1 font-sans text-[12px] font-bold text-[#1B5E20]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Verified seller</span>
              </span>
            )}
          </div>
        </div>

        {/* 2. Seller Name & Faculty Subtitle */}
        <div className="mt-3">
          <h1 className="font-sans text-[24px] leading-tight font-extrabold tracking-tight text-[#2A0F19]">
            {sellerName}
          </h1>
          <p className="mt-0.5 font-sans text-[14px] text-[#5E4A52]">
            Faculty of Pharmacy · {sellerListings.length} active listing
            {sellerListings.length === 1 ? "" : "s"}
          </p>
        </div>

        {/* 3. Chat & WhatsApp Action Buttons */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() =>
              navigate(
                `/chats?productId=${encodeURIComponent(
                  sampleListing?.id || ""
                )}`
              )
            }
            className="inline-flex h-[48px] items-center justify-center gap-2 rounded-[14px] bg-[#660D2E] px-4 font-sans text-[15px] font-bold text-white transition-opacity hover:opacity-95 active:scale-[0.99]"
          >
            <MessageSquare className="h-4 w-4" strokeWidth={2.2} />
            <span>Chat</span>
          </button>

          <button
            type="button"
            onClick={handleWhatsappClick}
            className="inline-flex h-[48px] items-center justify-center rounded-[14px] border-[1.5px] border-[#660D2E] bg-white px-4 font-sans text-[15px] font-bold text-[#660D2E] transition-colors hover:bg-[#660D2E]/5 active:scale-[0.99]"
          >
            WhatsApp
          </button>
        </div>

        {/* 4. Seller Listings */}
        <section className="mt-7">
          <h2 className="font-sans text-[18px] font-bold text-[#2A0F19]">
            Listings
          </h2>

          {loadingListings ? (
            <div className="mt-3 grid grid-cols-2 gap-3.5">
              {[0, 1].map((n) => (
                <div
                  key={n}
                  className="h-[200px] animate-pulse rounded-[20px] border border-[#EFE3E7] bg-white"
                />
              ))}
            </div>
          ) : (
            <div className="mt-3 grid grid-cols-2 gap-3.5">
              {sellerListings.slice(0, 4).map((item, idx) => (
                <PansListingCard
                  key={item.id}
                  product={item}
                  index={idx}
                  showBookmark={true}
                  showPrice={true}
                  onClick={(prod) =>
                    navigate(`/listing/${encodeURIComponent(prod.id)}`)
                  }
                />
              ))}
            </div>
          )}
        </section>

        {/* 5. Rating Breakdown */}
        <section className="mt-7">
          <h2 className="font-sans text-[18px] font-bold text-[#2A0F19]">
            Reviews & ratings
          </h2>

          <div className="mt-3 flex items-center gap-5 rounded-[20px] border border-[#EFE3E7] bg-white p-4">
            <div className="shrink-0 text-center">
              <p className="font-sans text-[34px] leading-none font-extrabold text-[#2A0F19]">
                {averageRating}
              </p>
              <div className="mt-1.5 flex items-center justify-center gap-0.5 text-[#660D2E]">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className="h-3.5 w-3.5 fill-[#660D2E]"
                    strokeWidth={1.5}
                  />
                ))}
              </div>
              <p className="mt-1 font-sans text-[12px] text-[#5E4A52]">
                {sellerReviews.length} review
                {sellerReviews.length === 1 ? "" : "s"}
              </p>
            </div>

            <div className="flex-1 space-y-1.5">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = ratingCounts[star] || 0;
                const pct =
                  sellerReviews.length > 0
                    ? Math.round((count / sellerReviews.length) * 100)
                    : star === 5
                    ? 100
                    : 0;
                return (
                  <div key={star} className="flex items-center gap-2">
                    <span className="w-3 font-sans text-[12px] font-bold text-[#5E4A52]">
                      {star}
                    </span>
                    <div className="h-[6px] flex-1 overflow-hidden rounded-full bg-[#EFE3E7]">
                      <div
                        style={{ width: `${pct}%` }}
                        className="h-full rounded-full bg-[#660D2E]"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6. Review Cards */}
        <section className="mt-4 space-y-3">
          {loadingReviews ? (
            <div className="h-24 animate-pulse rounded-[20px] border border-[#EFE3E7] bg-white" />
          ) : sellerReviews.length === 0 ? (
            <div className="rounded-[20px] border border-[#EFE3E7] bg-white p-5 text-center">
              <p className="font-sans text-[15px] font-semibold text-[#2A0F19]">
                No reviews yet
              </p>
              <p className="mt-1 font-sans text-[13px] text-[#5E4A52]">
                Be the first coursemate to review {sellerName}.
              </p>
            </div>
          ) : (
            sellerReviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-[20px] border border-[#EFE3E7] bg-white p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-sans text-[15px] font-bold text-[#2A0F19]">
                    {rev.reviewer_name || "Coursemate"}
                  </p>
                  <span className="font-sans text-[12px] text-[#6B5A60]">
                    {formatDate(rev.created_date)}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-0.5 text-[#660D2E]">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`h-3.5 w-3.5 ${
                        s <= (Number(rev.rating) || 5)
                          ? "fill-[#660D2E]"
                          : "text-[#D9C9CF]"
                      }`}
                    />
                  ))}
                </div>
                {rev.comment && (
                  <p className="mt-2 font-sans text-[14px] leading-relaxed text-[#5E4A52]">
                    {rev.comment}
                  </p>
                )}
              </div>
            ))
          )}
        </section>

        {/* 7. "Write a review" + Red "Report this seller" */}
        <div className="mt-6 space-y-3">
          <PrimaryButton onClick={() => setReviewOpen(true)}>
            Write a review
          </PrimaryButton>

          <button
            type="button"
            onClick={() => navigate("/contact")}
            className="flex w-full items-center justify-center gap-2 py-2.5 font-sans text-[14px] font-bold text-[#B3261E] transition-opacity hover:opacity-80"
          >
            <Flag className="h-4 w-4" strokeWidth={2} />
            <span>Report this seller</span>
          </button>
        </div>
      </div>

      <ReviewDialog
        open={reviewOpen}
        onOpenChange={setReviewOpen}
        sellerId={id}
        sellerName={sellerName}
        productId={sampleListing?.id}
        productName={sampleListing?.name}
        onReviewSubmitted={() => {
          queryClient.invalidateQueries({ queryKey: ["seller-reviews", id] });
        }}
      />
    </div>
  );
}

export default SellerProfile;
