import React from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PansBottomNav } from "@/components/shared/PansMartComponents";

export function Layout({ children }) {
  const location = useLocation();
  const pathname = location.pathname.toLowerCase();
  const isWelcomeScreen = pathname === "/welcome";
  const hasProductParam = location.search.includes("productId=");
  const isChatThreadScreen =
    pathname === "/chat" || (pathname === "/chats" && hasProductParam);
  const isChatInboxScreen = pathname === "/chats" && !hasProductParam;
  const isNotificationsScreen = pathname === "/notifications";
  const isOrderScreen =
    pathname === "/order-confirmed" ||
    pathname === "/seller-confirm-payment" ||
    pathname === "/purchase" ||
    pathname === "/checkout";
  const isEditProfileScreen =
    pathname === "/edit-profile" || pathname === "/settings";
  const isSellScreen = pathname === "/sell";
  const isSupportScreen =
    pathname === "/contact" || pathname === "/help" || pathname === "/support";
  const isListingDetailsScreen =
    pathname.startsWith("/listing/") || pathname.startsWith("/seller/");
  const isExploreScreen = pathname === "/marketplace" || pathname === "/explore";
  const isProfileScreen =
    pathname === "/profile" ||
    pathname === "/buyer-dashboard" ||
    pathname === "/seller-dashboard" ||
    pathname.startsWith("/become-a-seller") ||
    pathname === "/my-listings" ||
    pathname === "/order-history" ||
    pathname === "/my-orders" ||
    isEditProfileScreen;
  const isCustomHeaderScreen =
    pathname === "/" ||
    isWelcomeScreen ||
    isChatThreadScreen ||
    isChatInboxScreen ||
    isNotificationsScreen ||
    isOrderScreen ||
    isSellScreen ||
    isSupportScreen ||
    isListingDetailsScreen ||
    isExploreScreen ||
    isProfileScreen;
  const hideBottomNav =
    isWelcomeScreen ||
    isChatThreadScreen ||
    isNotificationsScreen ||
    isOrderScreen ||
    isSellScreen ||
    isSupportScreen ||
    isListingDetailsScreen ||
    pathname.startsWith("/become-a-seller") ||
    isEditProfileScreen;

  return (
    <div
      className={
        hideBottomNav
          ? "flex min-h-screen flex-col bg-[#FDFBF5] text-[#2A0F19]"
          : "flex min-h-screen flex-col bg-[#FDFBF5] pb-[96px] text-[#2A0F19]"
      }
    >
      {!isCustomHeaderScreen && <Header />}
      <main className="flex-1">{children || <Outlet />}</main>
      {!isCustomHeaderScreen && <Footer />}
      {!hideBottomNav && <PansBottomNav />}
    </div>
  );
}

export default Layout;
