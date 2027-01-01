import React from "react";

export function ListingGridSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-2 gap-3.5">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-[20px] border border-[#EFE3E7] bg-white"
        >
          <div className="h-[120px] w-full animate-pulse bg-[#F6E7EC]/80" />
          <div className="space-y-2 p-3.5">
            <div className="h-4 w-3/4 animate-pulse rounded-full bg-[#EFE3E7]" />
            <div className="h-3 w-1/2 animate-pulse rounded-full bg-[#F4ECEF]" />
            <div className="h-4 w-2/5 animate-pulse rounded-full bg-[#EFE3E7]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function LoadingSkeleton() {
  return (
    <div className="min-h-screen bg-[#FDFBF5] text-[#2A0F19]">
      <div className="mx-auto w-full max-w-[430px] px-5 pt-6 pb-24">
        {/* 1. Header Skeleton */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="h-[46px] w-[46px] shrink-0 animate-pulse rounded-full bg-[#EFE3E7]" />
            <div className="space-y-2">
              <div className="h-3 w-24 animate-pulse rounded-full bg-[#EFE3E7]" />
              <div className="h-5 w-44 animate-pulse rounded-full bg-[#E4D6DB]" />
            </div>
          </div>
          <div className="h-[44px] w-[44px] shrink-0 animate-pulse rounded-full border border-[#EFE3E7] bg-white" />
        </div>

        {/* 2. Search Bar Skeleton */}
        <div className="mt-5 h-[56px] w-full animate-pulse rounded-[18px] border border-[#EFE3E7] bg-white" />

        {/* 3. Filter Chips Skeleton */}
        <div className="mt-4 flex items-center gap-2.5 overflow-hidden">
          <div className="h-[40px] w-16 shrink-0 animate-pulse rounded-[20px] bg-[#E4D6DB]" />
          <div className="h-[40px] w-28 shrink-0 animate-pulse rounded-[20px] bg-[#EFE3E7]" />
          <div className="h-[40px] w-24 shrink-0 animate-pulse rounded-[20px] bg-[#EFE3E7]" />
          <div className="h-[40px] w-20 shrink-0 animate-pulse rounded-[20px] bg-[#EFE3E7]" />
        </div>

        {/* 4. Hero Banner Skeleton */}
        <div className="mt-5 h-[196px] w-full animate-pulse rounded-[24px] bg-[#FBF1DD]" />

        {/* 5. Section Header + 2-Column Listing Grid Skeleton */}
        <div className="mt-7 space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="h-5 w-32 animate-pulse rounded-full bg-[#E4D6DB]" />
            <div className="h-4 w-14 animate-pulse rounded-full bg-[#EFE3E7]" />
          </div>

          <ListingGridSkeleton count={4} />
        </div>
      </div>
    </div>
  );
}

export default LoadingSkeleton;
