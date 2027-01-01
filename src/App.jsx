import React, { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/lib/theme-provider";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import { Layout } from "@/components/Layout";
import { Splash } from "@/components/Splash";
import { NoInternetScreen } from "@/components/NoInternetScreen";
import { UploadFailedScreen } from "@/components/UploadFailedModal";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";

import Login from "@/pages/Login";
import Register from "@/pages/Register";
import VerifyEmail from "@/pages/VerifyEmail";
import ForgotPassword from "@/pages/ForgotPassword";
import ResetPassword from "@/pages/ResetPassword";
import ChangePassword from "@/pages/ChangePassword";
import Mfa from "@/pages/Mfa";
import Welcome, { WELCOME_SEEN_KEY } from "@/pages/Welcome";
import Home from "@/pages/Home";
import Marketplace from "@/pages/Marketplace";
import ListingDetails from "@/pages/ListingDetails";
import Sell from "@/pages/Sell";
import SellerProfile from "@/pages/SellerProfile";
import MyListings from "@/pages/MyListings";
import OrderHistory from "@/pages/OrderHistory";
import MyOrders from "@/pages/MyOrders";
import OrderConfirmed from "@/pages/OrderConfirmed";
import Chats from "@/pages/Chats";
import ChatInbox from "@/pages/ChatInbox";
import BuyerDashboard from "@/pages/BuyerDashboard";
import Notifications from "@/pages/Notifications";
import SellerDashboard from "@/pages/SellerDashboard";
import BecomeSeller from "@/pages/BecomeSeller";
import BecomeSellerStep2 from "@/pages/BecomeSellerStep2";
import SellerConfirmPayment from "@/pages/SellerConfirmPayment";
import Profile from "@/pages/Profile";
import EditProfile from "@/pages/EditProfile";
import Settings from "@/pages/Settings";
import Admin from "@/pages/Admin";
import About from "@/pages/About";
import Contact from "@/pages/Contact";
import TermsOfService from "@/pages/TermsOfService";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import Pricing from "@/pages/Pricing";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

/**
 * Every app page sits behind login (including the 404 fallback).
 * Any signed-in account whose email is not yet confirmed is gated to /verify-email.
 */
function ProtectedRoute() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <Splash />;
  }

  if (!user) {
    // First-time visitors see the welcome screen; everyone else goes straight to login
    let hasSeenWelcome = false;
    try {
      hasSeenWelcome = localStorage.getItem(WELCOME_SEEN_KEY) === "1";
    } catch {
      hasSeenWelcome = true;
    }
    return (
      <Navigate
        to={hasSeenWelcome ? "/login" : "/welcome"}
        state={{ returnTo: location.pathname }}
        replace
      />
    );
  }

  if (user.is_verified === false) {
    return <Navigate to="/verify-email" replace />;
  }

  return <Outlet />;
}

/**
 * Auth screen wrapper: redirects already-verified signed-in members into the app.
 */
function PublicAuthRoute({ children }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <Splash />;
  }

  if (user) {
    if (user.is_verified === false) {
      return <Navigate to="/verify-email" replace />;
    }
    return <Navigate to="/" replace />;
  }

  return children;
}

function ChatsRouteGate() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  if (params.get("productId")) {
    return <Chats />;
  }
  return <ChatInbox />;
}

export function App() {
  const [showBootSplash, setShowBootSplash] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.location.pathname.toLowerCase() !== "/splash";
  });

  const [networkState, setNetworkState] = useState(() => {
    if (typeof navigator === "undefined") {
      return { offline: false, slow: false };
    }
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const effective = conn?.effectiveType || "";
    return {
      offline: navigator.onLine === false,
      slow: effective === "slow-2g" || effective === "2g",
    };
  });
  const [dismissedOffline, setDismissedOffline] = useState(false);

  useEffect(() => {
    const updateNetwork = () => {
      const conn =
        navigator.connection ||
        navigator.mozConnection ||
        navigator.webkitConnection;
      const effective = conn?.effectiveType || "";
      const offline = navigator.onLine === false;
      const slow = effective === "slow-2g" || effective === "2g";
      setNetworkState({ offline, slow });
      if (!offline && !slow) {
        setDismissedOffline(false);
      }
    };

    window.addEventListener("online", updateNetwork);
    window.addEventListener("offline", updateNetwork);
    const conn =
      navigator.connection ||
      navigator.mozConnection ||
      navigator.webkitConnection;
    conn?.addEventListener?.("change", updateNetwork);

    return () => {
      window.removeEventListener("online", updateNetwork);
      window.removeEventListener("offline", updateNetwork);
      conn?.removeEventListener?.("change", updateNetwork);
    };
  }, []);

  useEffect(() => {
    if (!showBootSplash) return;
    const timer = setTimeout(() => {
      setShowBootSplash(false);
    }, 1400);
    return () => clearTimeout(timer);
  }, [showBootSplash]);

  const showNoInternet =
    (networkState.offline || networkState.slow) && !dismissedOffline;

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light">
        <AuthProvider>
          {showBootSplash ? (
            <Splash onClick={() => setShowBootSplash(false)} />
          ) : showNoInternet ? (
            <NoInternetScreen
              isSlowConnection={!networkState.offline && networkState.slow}
              onRetry={() => {
                const conn =
                  navigator.connection ||
                  navigator.mozConnection ||
                  navigator.webkitConnection;
                const effective = conn?.effectiveType || "";
                const offline = navigator.onLine === false;
                const slow = effective === "slow-2g" || effective === "2g";
                setNetworkState({ offline, slow });
                if (!offline && !slow) {
                  setDismissedOffline(false);
                }
              }}
              onDismiss={() => setDismissedOffline(true)}
            />
          ) : (
            <BrowserRouter>
              <Routes>
                <Route path="/splash" element={<Splash />} />
                <Route path="/no-internet" element={<NoInternetScreen />} />
                <Route path="/upload-failed" element={<UploadFailedScreen />} />
                <Route path="/loading" element={<LoadingSkeleton />} />
                <Route path="/terms" element={<TermsOfService />} />
                <Route path="/terms-of-service" element={<TermsOfService />} />
                <Route path="/privacy" element={<PrivacyPolicy />} />
                <Route path="/privacy-policy" element={<PrivacyPolicy />} />

                {/* Platform-owned authentication routes */}
              <Route
                path="/welcome"
                element={
                  <PublicAuthRoute>
                    <Welcome />
                  </PublicAuthRoute>
                }
              />
              <Route
                path="/login"
                element={
                  <PublicAuthRoute>
                    <Login />
                  </PublicAuthRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <PublicAuthRoute>
                    <Register />
                  </PublicAuthRoute>
                }
              />
              <Route
                path="/forgot-password"
                element={
                  <PublicAuthRoute>
                    <ForgotPassword />
                  </PublicAuthRoute>
                }
              />
              <Route
                path="/reset-password"
                element={
                  <PublicAuthRoute>
                    <ResetPassword />
                  </PublicAuthRoute>
                }
              />
              <Route path="/mfa" element={<Mfa />} />
              <Route path="/verify-email" element={<VerifyEmail />} />

              {/* Session-protected routes (all app pages + 404) */}
              <Route element={<ProtectedRoute />}>
                <Route element={<Layout />}>
                  <Route path="/" element={<Home />} />
                  <Route path="/Marketplace" element={<Marketplace />} />
                  <Route path="/marketplace" element={<Navigate to="/Marketplace" replace />} />
                  <Route path="/explore" element={<Marketplace />} />
                  <Route path="/Explore" element={<Navigate to="/Marketplace" replace />} />
                  <Route path="/listing/:id" element={<ListingDetails />} />
                  <Route path="/Sell" element={<Sell />} />
                  <Route path="/sell" element={<Navigate to="/Sell" replace />} />
                  <Route path="/seller/:id" element={<SellerProfile />} />
                  <Route path="/my-listings" element={<MyListings />} />
                  <Route path="/buyer-dashboard" element={<BuyerDashboard />} />
                  <Route path="/notifications" element={<Notifications />} />
                  <Route path="/Notifications" element={<Navigate to="/notifications" replace />} />
                  <Route path="/chats" element={<ChatsRouteGate />} />
                  <Route path="/chat" element={<Chats />} />
                  <Route path="/Chats" element={<Navigate to="/chats" replace />} />
                  <Route path="/order-history" element={<MyOrders />} />
                  <Route path="/my-orders" element={<MyOrders />} />
                  <Route path="/order-confirmed" element={<OrderConfirmed />} />
                  <Route path="/purchase" element={<OrderHistory />} />
                  <Route path="/checkout" element={<OrderHistory />} />
                  <Route path="/seller-dashboard" element={<SellerDashboard />} />
                  <Route path="/become-a-seller" element={<BecomeSeller />} />
                  <Route path="/become-a-seller/step-2" element={<BecomeSellerStep2 />} />
                  <Route path="/seller-confirm-payment" element={<SellerConfirmPayment />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/edit-profile" element={<EditProfile />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="/change-password" element={<ChangePassword />} />
                  <Route path="/admin" element={<Admin />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/help" element={<Contact />} />
                  <Route path="/support" element={<Contact />} />
                  <Route path="/pricing" element={<Pricing />} />
                  <Route path="*" element={<NotFound />} />
                </Route>
              </Route>
              </Routes>
            </BrowserRouter>
          )}
          <Toaster position="top-right" richColors closeButton />
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
