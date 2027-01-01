import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowRight,
  Clock,
  Heart,
  Home,
  LayoutGrid,
  ShoppingBag,
  Sparkles,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";

const WISHLIST_STORAGE_KEY = "pansmart_shoppe_wishlist_v1";

export function getWishlistIds() {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function toggleWishlistId(productId) {
  if (typeof window === "undefined") return [];
  const current = getWishlistIds();
  const exists = current.includes(productId);
  const next = exists
    ? current.filter((id) => id !== productId)
    : [productId, ...current];
  localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent("pansmart-wishlist-change", { detail: next }));
  return next;
}

export function useWishlist() {
  const [wishlistIds, setWishlistIds] = useState(() => getWishlistIds());

  useEffect(() => {
    const handler = (e) => {
      setWishlistIds(e.detail || getWishlistIds());
    };
    window.addEventListener("pansmart-wishlist-change", handler);
    return () => window.removeEventListener("pansmart-wishlist-change", handler);
  }, []);

  const toggle = (productId) => {
    const updated = toggleWishlistId(productId);
    setWishlistIds(updated);
    return updated.includes(productId);
  };

  return {
    wishlistIds,
    isWishlisted: (productId) => wishlistIds.includes(productId),
    toggle,
  };
}

/**
 * Iconic Shoppe Figma Organic Top & Side SVG Bubbles,
 * rendered in Pans Mart's warm cream, burgundy-tint, and coral-tint palette.
 */
export function ShoppeAuthBlobs({ variant = "login" }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Top-left large organic Shoppe blob */}
      <svg
        viewBox="0 0 420 380"
        fill="none"
        className="absolute -top-20 -left-24 h-80 w-96 text-secondary sm:h-96 sm:w-[440px]"
      >
        <path
          d="M289.5 28.5C368.3 63.7 424.5 148.2 406.8 228.4C389.1 308.6 297.5 384.5 198.4 378.9C99.3 373.3 -7.3 286.2 -19.4 189.4C-31.5 92.6 51.9 -13.9 144.2 -16.8C236.5 -19.7 210.7 -6.7 289.5 28.5Z"
          fill="currentColor"
        />
      </svg>

      {/* Overlapping inner accent bubble */}
      <svg
        viewBox="0 0 320 300"
        fill="none"
        className={cn(
          "absolute -top-16 -left-16 h-64 w-72 sm:h-72 sm:w-80",
          variant === "register" ? "text-cta/15" : "text-primary/12"
        )}
      >
        <path
          d="M225.4 22.1C284.1 52.8 320.2 122.4 303.7 186.9C287.2 251.4 218.1 310.8 140.8 304.2C63.5 297.6 -21.9 225.1 -28.4 148.5C-34.9 71.9 37.5 -8.8 111.4 -11.9C185.3 -15 166.7 -8.6 225.4 22.1Z"
          fill="currentColor"
        />
      </svg>

      {/* Right floating Shoppe bubble */}
      <svg
        viewBox="0 0 220 220"
        fill="none"
        className="absolute top-24 -right-16 h-48 w-48 text-cta/12 sm:h-64 sm:w-64"
      >
        <circle cx="110" cy="110" r="110" fill="currentColor" />
      </svg>

      {/* Bottom-right soft wave blob */}
      <svg
        viewBox="0 0 340 280"
        fill="none"
        className="absolute -right-20 -bottom-20 h-64 w-80 text-secondary/80"
      >
        <path
          d="M242.1 24.8C304.3 58.2 346.2 132.4 328.9 198.1C311.6 263.8 235.1 321 151.4 313.8C67.7 306.6 -23.2 235 -30.1 154.2C-37 73.4 40.1 -16.6 119.5 -19.8C198.9 -23 179.9 -8.6 242.1 24.8Z"
          fill="currentColor"
        />
      </svg>
    </div>
  );
}

/**
 * Iconic Shoppe "See All ->" Section Header Action with circular button
 */
export function ShoppeSeeAllButton({ label = "See All", onClick, to }) {
  const content = (
    <span className="group inline-flex items-center gap-2.5 text-sm font-bold text-foreground transition-colors hover:text-primary">
      <span className="font-heading tracking-tight">{label}</span>
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cta text-cta-foreground shadow-xs transition-transform duration-200 group-hover:translate-x-0.5">
        <ArrowRight className="h-3.5 w-3.5" />
      </span>
    </span>
  );

  if (to) {
    return <Link to={to}>{content}</Link>;
  }

  return (
    <button type="button" onClick={onClick}>
      {content}
    </button>
  );
}

/**
 * Iconic Shoppe 2x2 Thumbnail Grid Category Card
 */
export function ShoppeCategoryGridCard({
  name,
  count = 0,
  images = [],
  onClick,
  badgeText,
}) {
  const paddedImages = [
    images[0] ||
      "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80",
    images[1] ||
      "https://images.unsplash.com/photo-1584982751601-97dcc096659c?auto=format&fit=crop&w=400&q=80",
    images[2] ||
      "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=400&q=80",
    images[3] ||
      "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=400&q=80",
  ];

  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex flex-col rounded-2xl border border-border/80 bg-card p-2.5 text-left shadow-shoppe-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-shoppe"
    >
      <div className="grid grid-cols-2 gap-1.5 overflow-hidden rounded-xl">
        {paddedImages.map((src, idx) => (
          <div
            key={idx}
            className="aspect-square w-full overflow-hidden rounded-lg bg-muted"
          >
            <img
              src={src}
              alt={`${name} ${idx + 1}`}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </div>
        ))}
      </div>

      <div className="mt-2.5 flex w-full items-center justify-between gap-2 px-0.5 pb-0.5">
        <span className="line-clamp-1 font-heading text-sm font-bold text-foreground group-hover:text-primary">
          {name}
        </span>
        <span className="shrink-0 rounded-full bg-secondary px-2.5 py-0.5 font-heading text-xs font-bold text-foreground">
          {badgeText || count}
        </span>
      </div>
    </button>
  );
}

/**
 * Iconic Shoppe Flash Sale Countdown Timer Boxes ([02] [36] [58])
 */
export function ShoppeFlashTimer() {
  const [secondsLeft, setSecondsLeft] = useState(2 * 3600 + 36 * 60 + 58);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 2 * 3600 + 36 * 60 + 58));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, "0");
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="inline-flex items-center gap-1.5">
      <Clock className="h-4 w-4 text-primary" />
      <div className="flex items-center gap-1 font-heading text-xs font-bold">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-secondary text-foreground shadow-2xs">
          {hrs}
        </span>
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-secondary text-foreground shadow-2xs">
          {mins}
        </span>
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-secondary text-foreground shadow-2xs">
          {secs}
        </span>
      </div>
    </div>
  );
}

/**
 * Shoppe Mobile & Tablet Floating Bottom Navigation Bar
 */
export function ShoppeBottomNav() {
  const location = useLocation();
  const { wishlistIds } = useWishlist();

  const items = [
    { to: "/", label: "Shop", icon: Home, match: (p) => p === "/" },
    {
      to: "/Marketplace?wishlist=1",
      label: "Wishlist",
      icon: Heart,
      badge: wishlistIds.length || 0,
      match: (p, s) => s.includes("wishlist=1"),
    },
    {
      to: "/Marketplace",
      label: "Catalog",
      icon: LayoutGrid,
      match: (p, s) => p.toLowerCase() === "/marketplace" && !s.includes("wishlist=1"),
    },
    {
      to: "/order-history",
      label: "Inquiries",
      icon: ShoppingBag,
      match: (p) => p === "/order-history",
    },
    {
      to: "/profile",
      label: "Profile",
      icon: User,
      match: (p) => p === "/profile" || p === "/seller-dashboard",
    },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed right-0 bottom-0 left-0 z-40 border-t border-border bg-card/95 px-2 py-1.5 backdrop-blur-md md:hidden"
    >
      <div className="mx-auto flex max-w-md items-center justify-around">
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.match(location.pathname, location.search);
          return (
            <Link
              key={item.label}
              to={item.to}
              className={cn(
                "relative flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-semibold transition-colors",
                active ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <div className="relative">
                <Icon
                  className={cn(
                    "h-5 w-5 transition-transform",
                    active && "scale-105 stroke-[2.25]"
                  )}
                />
                {item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-cta px-1 text-[9px] font-bold text-cta-foreground">
                    {item.badge}
                  </span>
                )}
              </div>
              <span>{item.label}</span>
              {active && (
                <span className="mt-0.5 h-1 w-3 rounded-full bg-primary" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
