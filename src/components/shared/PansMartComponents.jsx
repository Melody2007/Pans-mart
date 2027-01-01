import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Bell,
  Bookmark,
  ChevronLeft,
  Compass,
  Home,
  MessageSquare,
  Plus,
  Search,
  SlidersHorizontal,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useWishlist } from "@/components/ui/shoppe-assets";

export const LISTING_TINTS = [
  "#F6E7EC", // tint-pink
  "#FFF1D9", // tint-amber
  "#E8E4FA", // tint-lilac
  "#E3F1E6", // tint-mint
];

/**
 * Brand Logo & Wordmark
 * Logo: burgundy "P" mark in /assets/brand/logo-burgundy.png (or white for dark surfaces)
 * Wordmark: "Pans Mart", Inter 800, burgundy (#660D2E)
 */
export function PansMartLogo({
  variant = "burgundy",
  showWordmark = true,
  size = "md",
  className,
}) {
  const src =
    variant === "white"
      ? "/assets/brand/logo-white.png"
      : "/assets/brand/logo-burgundy.png";

  const imgSizes = {
    sm: "h-7 w-auto",
    md: "h-9 w-auto",
    lg: "h-11 w-auto",
  };

  return (
    <div className={cn("inline-flex items-center gap-2.5", className)}>
      <img
        src={src}
        alt="Pans Mart"
        className={cn("object-contain select-none", imgSizes[size] || imgSizes.md)}
      />
      {showWordmark && (
        <span
          className={cn(
            "font-sans text-[22px] font-extrabold tracking-tight",
            variant === "white" ? "text-white" : "text-[#660D2E]"
          )}
        >
          Pans Mart
        </span>
      )}
    </div>
  );
}

/**
 * Primary button: burgundy fill (#660D2E), white label, 56 high, full width, 16/700
 */
export function PrimaryButton({
  children,
  className,
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex h-[56px] w-full items-center justify-center gap-2 rounded-[16px] bg-[#660D2E] px-6 font-sans text-[16px] font-bold text-white transition-opacity hover:opacity-95 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-50",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

/**
 * Ghost button: transparent, 1.5 px burgundy border (#D9C9CF or #660D2E) and burgundy label, 56 high, full width
 */
export function GhostButton({
  children,
  className,
  borderVariant = "burgundy",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex h-[56px] w-full items-center justify-center gap-2 rounded-[16px] border-[1.5px] bg-transparent px-6 font-sans text-[16px] font-bold text-[#660D2E] transition-colors hover:bg-[#660D2E]/5 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-50",
        borderVariant === "subtle" ? "border-[#B9A5AD]" : "border-[#660D2E]",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

/**
 * Small button: 44 high, 14/700 label
 */
export function SmallButton({
  children,
  variant = "primary",
  className,
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex h-[44px] items-center justify-center gap-2 rounded-[22px] px-5 font-sans text-[14px] font-bold transition-all active:scale-[0.99] disabled:pointer-events-none disabled:opacity-50",
        variant === "white"
          ? "bg-white text-[#660D2E] shadow-xs hover:bg-white/95"
          : variant === "outline"
          ? "border-[1.5px] border-[#D9C9CF] bg-white text-[#2A0F19] hover:border-[#660D2E]"
          : "bg-[#660D2E] text-white hover:opacity-95",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

/**
 * Text field: 52 high, 1.5 px #B9A5AD border, leading 20 px outline icon, label above.
 * Focus: 2 px burgundy border and icon.
 */
export function PansTextField({
  label,
  icon: Icon,
  trailing,
  className,
  inputClassName,
  id,
  defaultFocused = false,
  ...props
}) {
  const [focused, setFocused] = useState(
    Boolean(defaultFocused || props.autoFocus)
  );

  return (
    <div className={cn("w-full space-y-2", className)}>
      {label && (
        <label
          htmlFor={id}
          className="block font-sans text-[15px] font-bold text-[#2A0F19]"
        >
          {label}
        </label>
      )}
      <div
        className={cn(
          "flex h-[52px] w-full items-center gap-3 rounded-[15px] bg-white px-4 transition-colors",
          focused
            ? "border-[2px] border-[#660D2E]"
            : "border-[1.5px] border-[#B9A5AD]"
        )}
      >
        {Icon && (
          <Icon
            className={cn(
              "h-5 w-5 shrink-0 transition-colors",
              focused ? "text-[#660D2E]" : "text-[#5E4A52]"
            )}
          />
        )}
        <input
          id={id}
          onFocus={(e) => {
            setFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            props.onBlur?.(e);
          }}
          className={cn(
            "h-full w-full bg-transparent font-sans text-[15px] font-normal text-[#2A0F19] placeholder:text-[#6B5A60] focus:outline-none",
            inputClassName
          )}
          {...props}
        />
        {trailing && <div className="shrink-0">{trailing}</div>}
      </div>
    </div>
  );
}

/**
 * Search + Filter bar matching screens/Home.png & screens/Explore.png
 */
export function PansSearchBar({
  value,
  onChange,
  onSubmit,
  onFilterClick,
  placeholder = "Search your faculty's listings",
  className,
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit?.(value);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "flex h-[56px] w-full items-center gap-3 rounded-[18px] border border-[#D9C9CF] bg-white pr-2 pl-4 transition-colors focus-within:border-[1.5px] focus-within:border-[#660D2E]",
        className
      )}
    >
      <Search className="h-5 w-5 shrink-0 text-[#2A0F19]" strokeWidth={2} />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-full w-full bg-transparent font-sans text-[16px] font-normal text-[#2A0F19] placeholder:text-[#6B5A60] focus:outline-none"
      />
      <button
        type="button"
        onClick={onFilterClick || handleSubmit}
        aria-label="Filter listings"
        className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[12px] bg-[#660D2E] text-white transition-opacity hover:opacity-95 active:scale-95"
      >
        <SlidersHorizontal className="h-5 w-5" strokeWidth={2} />
      </button>
    </form>
  );
}

/**
 * Chip: 40 high, pill (20 radius). Selected = burgundy fill (#660D2E) with white text.
 */
export function PansChip({ selected = false, children, onClick, className }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex h-[40px] shrink-0 items-center justify-center rounded-[20px] px-5 font-sans text-[15px] font-semibold transition-colors",
        selected
          ? "border border-[#660D2E] bg-[#660D2E] text-white"
          : "border border-[#D9C9CF] bg-white text-[#2A0F19] hover:border-[#660D2E]/50",
        className
      )}
    >
      {children}
    </button>
  );
}

/**
 * Listing card:
 * White, 20 radius, 112 px tinted thumbnail with logo placeholder,
 * save (bookmark) button top right, business name 15/600, category 13 muted, price 15/700 burgundy.
 */
export function PansListingCard({
  product,
  index = 0,
  showBookmark = false,
  showPrice = false,
  useLogoPlaceholder = false,
  onClick,
  className,
}) {
  const { isWishlisted, toggle } = useWishlist();
  const saved = product?.id ? isWishlisted(product.id) : false;
  const tintBg = LISTING_TINTS[index % LISTING_TINTS.length];

  const businessTitle =
    product?.seller || product?.business_name || product?.name || "Business name";
  const categoryLabel = product?.category || "Food & Snacks";
  const formattedPrice =
    typeof product?.price === "number"
      ? `₦${product.price.toLocaleString("en-NG")}`
      : product?.price
      ? `₦${product.price}`
      : "";

  const coverImage =
    (Array.isArray(product?.images) && product.images[0]) ||
    (Array.isArray(product?.photos) && product.photos[0]) ||
    product?.image_url ||
    "";
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [coverImage]);

  const showProductPhoto = !useLogoPlaceholder && Boolean(coverImage) && !imgError;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onClick?.(product)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.(product);
        }
      }}
      className={cn(
        "group relative flex cursor-pointer flex-col overflow-hidden rounded-[20px] border border-[#EFE3E7] bg-white text-left transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.99]",
        className
      )}
    >
      {/* 112px - 124px Tinted Thumbnail with Cover Image or Burgundy "P" Logo Mark */}
      <div
        style={{ backgroundColor: tintBg }}
        className="relative flex h-[120px] w-full items-center justify-center overflow-hidden"
      >
        {showProductPhoto ? (
          <img
            src={coverImage}
            alt={businessTitle}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <img
            src="/assets/brand/logo-burgundy.png"
            alt={businessTitle}
            className="h-[52px] w-auto object-contain select-none transition-transform duration-200 group-hover:scale-105"
          />
        )}

        {showBookmark && (
          <button
            type="button"
            aria-label={saved ? "Remove from saved items" : "Save listing"}
            onClick={(e) => {
              e.stopPropagation();
              if (product?.id) toggle(product.id);
            }}
            className="absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full text-[#660D2E] transition-transform hover:scale-110"
          >
            <Bookmark
              className={cn("h-5 w-5", saved && "fill-[#660D2E]")}
              strokeWidth={2}
            />
          </button>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between bg-white px-3.5 py-3">
        <div>
          <h3 className="truncate font-sans text-[15px] font-semibold text-[#2A0F19]">
            {businessTitle}
          </h3>
          <p className="mt-0.5 truncate font-sans text-[13px] font-normal text-[#5E4A52]">
            {categoryLabel}
          </p>
        </div>

        {showPrice && formattedPrice && (
          <p className="mt-1.5 font-sans text-[15px] font-bold text-[#660D2E]">
            {formattedPrice}
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * Metric card: white card, 13 muted label, 26/800 number.
 */
export function PansMetricCard({ label, value, className }) {
  return (
    <div
      className={cn(
        "flex flex-col justify-between rounded-[20px] border border-[#EFE3E7] bg-white p-4",
        className
      )}
    >
      <span className="font-sans text-[13px] font-normal text-[#5E4A52]">
        {label}
      </span>
      <span className="mt-1.5 font-sans text-[26px] font-extrabold tracking-tight text-[#2A0F19]">
        {value}
      </span>
    </div>
  );
}

/**
 * Switch: 46 x 26 pill, burgundy (#660D2E) when on, #8C7A82 when off.
 */
export function PansSwitch({ checked = false, onChange, label, className }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label || "Toggle status"}
      onClick={() => onChange?.(!checked)}
      className={cn(
        "relative inline-flex h-[26px] w-[46px] shrink-0 cursor-pointer items-center rounded-full p-[3px] transition-colors duration-200",
        checked ? "bg-[#660D2E]" : "bg-[#8C7A82]",
        className
      )}
    >
      <span
        className={cn(
          "pointer-events-none block h-[20px] w-[20px] rounded-full bg-white shadow-xs transition-transform duration-200",
          checked ? "translate-x-[20px]" : "translate-x-0"
        )}
      />
    </button>
  );
}

/**
 * Status pill: 12/700, 10 radius, colours from the status tokens.
 */
export function PansStatusPill({ status = "pending", children, className }) {
  const isSuccess =
    status === "success" ||
    status === "approved" ||
    status === "purchased" ||
    status === "ready";

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-[10px] px-3 py-1 font-sans text-[12px] font-bold",
        isSuccess
          ? "bg-[#DDF1E3] text-[#1B5E20]"
          : "bg-[#FFE9BF] text-[#7A4A00]",
        className
      )}
    >
      {children || (isSuccess ? "Ready for pickup" : "Pending")}
    </span>
  );
}

/**
 * Chat bubbles: sent = burgundy with white text, received = white card; large radius with one 4 px corner.
 */
export function PansChatBubble({ sent = false, children, className }) {
  return (
    <div
      className={cn(
        "flex w-full",
        sent ? "justify-end" : "justify-start",
        className
      )}
    >
      <div
        className={cn(
          "max-w-[82%] px-4 py-3 font-sans text-[15px] leading-snug font-normal",
          sent
            ? "rounded-[20px] rounded-br-[4px] bg-[#660D2E] text-white"
            : "rounded-[20px] rounded-bl-[4px] border border-[#EFE3E7] bg-white text-[#2A0F19]"
        )}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * Top Circular Icon Button (Bell / Back / Bookmark) matching screens/Home.png & Seller Dashboard.png
 */
export function PansCircleIconButton({
  icon: Icon = Bell,
  hasUnreadDot = false,
  onClick,
  label = "Notifications",
  className,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        "relative flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border border-[#D9C9CF] bg-white text-[#2A0F19] transition-colors hover:border-[#660D2E]/50 active:scale-95",
        className
      )}
    >
      <Icon className="h-5 w-5" strokeWidth={2} />
      {hasUnreadDot && (
        <span className="absolute top-[10px] right-[11px] h-2.5 w-2.5 rounded-full border border-white bg-[#C62828]" />
      )}
    </button>
  );
}

/**
 * Bottom nav (84 high):
 * Home, Explore, centre "+" circular button (56, raised 22 px), Chats, Profile.
 * Active item is burgundy (#660D2E) and bold.
 */
export function PansBottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const pathname = location.pathname;

  const isHome = pathname === "/" || pathname === "/welcome";
  const isExplore =
    pathname.toLowerCase() === "/marketplace" ||
    pathname.toLowerCase() === "/explore";
  const isChats =
    pathname.toLowerCase() === "/chats" || pathname === "/order-history";
  const isProfile =
    pathname === "/profile" ||
    pathname === "/buyer-dashboard" ||
    pathname === "/seller-dashboard" ||
    pathname === "/my-listings";

  return (
    <nav
      aria-label="Bottom navigation"
      className="fixed right-0 bottom-0 left-0 z-40 h-[84px] border-t border-[#E4D6DB] bg-white px-4"
    >
      <div className="mx-auto flex h-full max-w-[430px] items-center justify-between">
        {/* 1. Home */}
        <Link
          to="/"
          className={cn(
            "flex min-w-[56px] flex-col items-center justify-center gap-1 font-sans text-[12px] transition-colors",
            isHome ? "font-bold text-[#660D2E]" : "font-normal text-[#5E4A52]"
          )}
        >
          <Home
            className={cn("h-6 w-6", isHome && "fill-[#660D2E] text-[#660D2E]")}
            strokeWidth={isHome ? 2.2 : 1.8}
          />
          <span>Home</span>
        </Link>

        {/* 2. Explore */}
        <Link
          to="/Marketplace"
          className={cn(
            "flex min-w-[56px] flex-col items-center justify-center gap-1 font-sans text-[12px] transition-colors",
            isExplore ? "font-bold text-[#660D2E]" : "font-normal text-[#5E4A52]"
          )}
        >
          <Compass
            className="h-6 w-6"
            strokeWidth={isExplore ? 2.3 : 1.8}
          />
          <span>Explore</span>
        </Link>

        {/* 3. Centre "+" Circular Button (56x56, raised 22 px) */}
        <div className="relative flex items-center justify-center">
          <button
            type="button"
            onClick={() => navigate("/Sell")}
            aria-label="List an item"
            className="-mt-[28px] flex h-[56px] w-[56px] items-center justify-center rounded-full bg-[#660D2E] text-white shadow-md transition-transform hover:scale-105 active:scale-95"
          >
            <Plus className="h-7 w-7" strokeWidth={2.5} />
          </button>
        </div>

        {/* 4. Chats */}
        <Link
          to="/chats"
          className={cn(
            "flex min-w-[56px] flex-col items-center justify-center gap-1 font-sans text-[12px] transition-colors",
            isChats ? "font-bold text-[#660D2E]" : "font-normal text-[#5E4A52]"
          )}
        >
          <MessageSquare
            className="h-6 w-6"
            strokeWidth={isChats ? 2.3 : 1.8}
          />
          <span>Chats</span>
        </Link>

        {/* 5. Profile */}
        <Link
          to="/profile"
          className={cn(
            "flex min-w-[56px] flex-col items-center justify-center gap-1 font-sans text-[12px] transition-colors",
            isProfile ? "font-bold text-[#660D2E]" : "font-normal text-[#5E4A52]"
          )}
        >
          <User
            className="h-6 w-6"
            strokeWidth={isProfile ? 2.3 : 1.8}
          />
          <span>Profile</span>
        </Link>
      </div>
    </nav>
  );
}

/**
 * Empty · No Listings screen component matching DESIGN.md
 */
export function PansEmptyListings({
  title = "No listings yet",
  description = "When listings are added, they will show up here for coursemates to browse.",
  actionLabel = "Add listing",
  onAction,
  secondaryLabel,
  onSecondaryAction,
  className,
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-[24px] border border-[#EFE3E7] bg-white px-6 py-8 text-center",
        className
      )}
    >
      <div className="flex h-[128px] w-[148px] items-center justify-center rounded-[20px] bg-[#FBF1DD] p-3">
        <img
          src="/assets/illustrations/explore-cart.jpg"
          alt={title}
          className="h-full w-full object-contain mix-blend-multiply select-none"
        />
      </div>

      <h3 className="mt-5 font-sans text-[20px] leading-tight font-extrabold text-[#2A0F19]">
        {title}
      </h3>

      <p className="mt-2 max-w-[280px] font-sans text-[14px] leading-relaxed font-normal text-[#5E4A52]">
        {description}
      </p>

      {actionLabel && onAction && (
        <div className="mt-5 w-full">
          <PrimaryButton onClick={onAction}>{actionLabel}</PrimaryButton>
        </div>
      )}

      {secondaryLabel && onSecondaryAction && (
        <button
          type="button"
          onClick={onSecondaryAction}
          className="mt-3 font-sans text-[14px] font-bold text-[#660D2E] transition-opacity hover:opacity-80"
        >
          {secondaryLabel}
        </button>
      )}
    </div>
  );
}

/**
 * Empty · No Chats screen component matching DESIGN.md
 */
export function PansEmptyChats({
  title = "No chats yet",
  description = "Message a seller or buyer about a listing and your conversation will appear here.",
  actionLabel = "Explore listings",
  onAction,
  secondaryLabel,
  onSecondaryAction,
  className,
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-[24px] border border-[#EFE3E7] bg-white px-6 py-8 text-center",
        className
      )}
    >
      <div className="flex h-[128px] w-[148px] items-center justify-center rounded-[20px] bg-[#FBF1DD] p-3">
        <img
          src="/assets/illustrations/home-chat.jpg"
          alt={title}
          className="h-full w-full object-contain mix-blend-multiply select-none"
        />
      </div>

      <h3 className="mt-5 font-sans text-[20px] leading-tight font-extrabold text-[#2A0F19]">
        {title}
      </h3>

      <p className="mt-2 max-w-[280px] font-sans text-[14px] leading-relaxed font-normal text-[#5E4A52]">
        {description}
      </p>

      {actionLabel && onAction && (
        <div className="mt-5 w-full">
          <PrimaryButton onClick={onAction}>{actionLabel}</PrimaryButton>
        </div>
      )}

      {secondaryLabel && onSecondaryAction && (
        <button
          type="button"
          onClick={onSecondaryAction}
          className="mt-3 font-sans text-[14px] font-bold text-[#660D2E] transition-opacity hover:opacity-80"
        >
          {secondaryLabel}
        </button>
      )}
    </div>
  );
}
