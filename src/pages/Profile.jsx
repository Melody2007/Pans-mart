import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Bell,
  Bookmark,
  Box,
  ChevronRight,
  HelpCircle,
  LogOut,
  Settings,
  ShieldCheck,
  ShoppingBag,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { pansMart } from "@/api/pansMartClient";
import { useAuth } from "@/lib/auth-context";
import { ProfileEditForm } from "@/components/profile/ProfileEditForm";
import { AvatarUpload } from "@/components/profile/AvatarUpload";
import { SellerStatusCard } from "@/components/profile/SellerStatusCard";
import {
  PansCircleIconButton,
  PansStatusPill,
  PrimaryButton,
} from "@/components/shared/PansMartComponents";

export function Profile() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [showEditModal, setShowEditModal] = useState(false);
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);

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

  const avatarInitial = useMemo(() => {
    if (user?.full_name) {
      const ch = user.full_name.trim()[0];
      if (ch) return ch.toUpperCase();
    }
    return "P";
  }, [user]);

  const displayName = user?.full_name || "Your name";
  const displayFaculty =
    user?.faculty_department || "Faculty of Pharmacy";

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Logged out of Pans Mart.");
      navigate("/login", { replace: true });
    } catch {
      navigate("/login", { replace: true });
    }
  };

  const menuRows = [
    {
      label: "My listings",
      icon: Box,
      onClick: () => navigate("/my-listings"),
    },
    {
      label: "Saved items",
      icon: Bookmark,
      onClick: () => navigate("/Marketplace?wishlist=1"),
    },
    {
      label: "My orders",
      icon: ShoppingBag,
      onClick: () => navigate("/order-history"),
    },
    {
      label: "Notifications",
      icon: Bell,
      onClick: () => navigate("/notifications"),
    },
    {
      label: "Help and support",
      icon: HelpCircle,
      onClick: () => navigate("/contact"),
    },
  ];

  return (
    <div className="min-h-screen bg-[#FDFBF5] text-[#2A0F19]">
      {/* Mobile-first 390px–430px centered artboard container with 20px side padding */}
      <div className="mx-auto w-full max-w-[430px] px-5 pt-5 pb-8">
        {/* 1. Top Cover Illustration Banner (/assets/illustrations/profile-ribbon.jpg) */}
        <div className="relative">
          <div className="h-[154px] w-full overflow-hidden rounded-[24px] bg-[#E3E3E3]">
            <img
              src="/assets/illustrations/profile-ribbon.jpg"
              alt="Profile cover"
              className="h-full w-full object-cover object-center select-none"
            />
          </div>

          <div className="absolute top-3 right-3">
            <PansCircleIconButton
              icon={Settings}
              label="Settings"
              onClick={() => navigate("/settings")}
            />
          </div>

          {/* Overlapping Burgundy Circular Avatar */}
          <div className="-mt-[52px] ml-4 flex items-end">
            <button
              type="button"
              onClick={() => navigate("/edit-profile")}
              aria-label="Edit profile photo"
              className="relative flex h-[88px] w-[88px] items-center justify-center overflow-hidden rounded-full border-[4px] border-[#FDFBF5] bg-[#660D2E] font-sans text-[34px] font-extrabold text-white shadow-xs transition-transform active:scale-95"
            >
              {user?.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt={displayName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>{avatarInitial}</span>
              )}
            </button>
          </div>
        </div>

        {/* 2. User Name & Faculty Subtitle */}
        <div className="mt-3">
          <h1 className="font-sans text-[26px] leading-tight font-extrabold tracking-tight text-[#2A0F19]">
            {displayName}
          </h1>
          <p className="mt-0.5 font-sans text-[15px] font-normal text-[#5E4A52]">
            {displayFaculty}
          </p>
        </div>

        {/* 3. Action Buttons: "Edit profile" + "Buyer dashboard", then "Become a seller" */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => navigate("/edit-profile")}
            className="inline-flex h-[44px] items-center justify-center rounded-[14px] border-[1.5px] border-[#660D2E] bg-transparent px-4 font-sans text-[15px] font-bold text-[#660D2E] transition-colors hover:bg-[#660D2E]/5 active:scale-[0.99]"
          >
            Edit profile
          </button>

          <button
            type="button"
            onClick={() => navigate("/buyer-dashboard")}
            className="inline-flex h-[44px] items-center justify-center rounded-[14px] bg-[#660D2E] px-4 font-sans text-[15px] font-bold text-white transition-opacity hover:opacity-95 active:scale-[0.99]"
          >
            Buyer dashboard
          </button>
        </div>

        <div className="mt-3">
          <PrimaryButton onClick={() => navigate("/become-a-seller")}>
            Become a seller
          </PrimaryButton>
        </div>

        {/* 4. Menu Rows Card */}
        <div className="mt-5 divide-y divide-[#E4D6DB] overflow-hidden rounded-[20px] border border-[#EFE3E7] bg-white">
          {menuRows.map((row) => {
            const Icon = row.icon;
            return (
              <button
                key={row.label}
                type="button"
                onClick={row.onClick}
                className="flex h-[56px] w-full items-center justify-between px-4 text-left transition-colors hover:bg-[#FDFBF5] active:bg-[#F6E7EC]/40"
              >
                <div className="flex items-center gap-3.5">
                  <Icon className="h-5 w-5 text-[#2A0F19]" strokeWidth={1.9} />
                  <span className="font-sans text-[16px] font-semibold text-[#2A0F19]">
                    {row.label}
                  </span>
                </div>
                <ChevronRight
                  className="h-5 w-5 text-[#2A0F19]"
                  strokeWidth={2}
                />
              </button>
            );
          })}

          {user?.role === "admin" && (
            <button
              type="button"
              onClick={() => navigate("/admin")}
              className="flex h-[56px] w-full items-center justify-between px-4 text-left transition-colors hover:bg-[#FDFBF5]"
            >
              <div className="flex items-center gap-3.5">
                <ShieldCheck
                  className="h-5 w-5 text-[#660D2E]"
                  strokeWidth={1.9}
                />
                <span className="font-sans text-[16px] font-semibold text-[#660D2E]">
                  Admin dashboard
                </span>
              </div>
              <ChevronRight
                className="h-5 w-5 text-[#660D2E]"
                strokeWidth={2}
              />
            </button>
          )}
        </div>

        {/* 5. Log Out Card (danger #B3261E) */}
        <div className="mt-4 overflow-hidden rounded-[20px] border border-[#EFE3E7] bg-white">
          <button
            type="button"
            onClick={handleLogout}
            className="flex h-[56px] w-full items-center gap-3.5 px-4 text-left transition-colors hover:bg-[#FBF1F4] active:scale-[0.99]"
          >
            <LogOut className="h-5 w-5 text-[#B3261E]" strokeWidth={2} />
            <span className="font-sans text-[16px] font-semibold text-[#B3261E]">
              Log out
            </span>
          </button>
        </div>
      </div>

      {/* Edit Profile & Seller Verification Modal */}
      {showEditModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 backdrop-blur-[1px] sm:items-center"
          onClick={() => setShowEditModal(false)}
        >
          <div
            className="max-h-[88vh] w-full max-w-[430px] overflow-y-auto rounded-[24px] border border-[#EFE3E7] bg-[#FDFBF5] p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-[#E4D6DB] pb-3">
              <h2 className="font-sans text-[18px] font-bold text-[#2A0F19]">
                Edit Profile
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setShowEditModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D9C9CF] bg-white text-[#2A0F19]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="rounded-[20px] border border-[#EFE3E7] bg-white p-4">
                <p className="mb-3 font-sans text-[14px] font-bold text-[#2A0F19]">
                  Profile Photo
                </p>
                <AvatarUpload />
              </div>

              <ProfileEditForm />

              <SellerStatusCard />
            </div>
          </div>
        </div>
      )}

      {/* Notifications Modal */}
      {showNotificationsModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 backdrop-blur-[1px] sm:items-center"
          onClick={() => setShowNotificationsModal(false)}
        >
          <div
            className="max-h-[80vh] w-full max-w-[430px] overflow-y-auto rounded-[24px] border border-[#EFE3E7] bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E4D6DB] pb-3">
              <h2 className="font-sans text-[18px] font-bold text-[#2A0F19]">
                Notifications
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setShowNotificationsModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D9C9CF] bg-white text-[#2A0F19]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 space-y-2.5">
              {inquiries.length > 0 ? (
                inquiries.map((inq) => (
                  <button
                    key={inq.id}
                    type="button"
                    onClick={() => {
                      setShowNotificationsModal(false);
                      navigate("/order-history");
                    }}
                    className="flex w-full items-center justify-between rounded-[16px] bg-[#FBF1F4] p-3.5 text-left"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="truncate font-sans text-[14px] font-semibold text-[#2A0F19]">
                        {inq.product_name}
                      </p>
                      <p className="truncate font-sans text-[12px] text-[#5E4A52]">
                        Seller: {inq.seller_name}
                      </p>
                    </div>
                    <PansStatusPill status={inq.status}>
                      {inq.status === "purchased"
                        ? "Ready for pickup"
                        : "Pending"}
                    </PansStatusPill>
                  </button>
                ))
              ) : (
                <div className="rounded-[16px] bg-[#FDFBF5] p-5 text-center">
                  <p className="font-sans text-[14px] font-semibold text-[#2A0F19]">
                    You're all caught up
                  </p>
                  <p className="mt-1 font-sans text-[13px] text-[#5E4A52]">
                    Order updates and seller responses will appear here.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Profile;
