import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Camera,
  Clock,
  Heart,
  LogOut,
  Menu,
  MessageCircle,
  Package,
  PlusCircle,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Stethoscope,
  Store,
  User as UserIcon,
  X,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useSignedUrl } from "@/lib/storage";
import { DEFAULT_CATEGORIES, cn } from "@/lib/utils";
import { useWishlist } from "@/components/ui/shoppe-assets";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState("");
  const { url: avatarUrl } = useSignedUrl(user?.avatar_uri);
  const { wishlistIds } = useWishlist();

  const initials = (user?.full_name || user?.email || "PM")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const navItems = [
    { to: "/welcome", label: "Welcome", icon: Stethoscope },
    { to: "/Marketplace", label: "Shop", icon: Store },
    { to: "/Sell", label: "Sell", icon: PlusCircle },
    { to: "/my-listings", label: "My Items", icon: Package },
    { to: "/order-history", label: "Inquiries", icon: Clock },
    { to: "/seller-dashboard", label: "Seller Hub", icon: BarChart3 },
  ];

  if (user?.role === "admin") {
    navItems.push({ to: "/admin", label: "Admin", icon: ShieldCheck });
  }

  const handleQuickSearchSubmit = (event) => {
    event.preventDefault();
    const q = quickSearch.trim();
    if (q) {
      navigate(`/Marketplace?q=${encodeURIComponent(q)}`);
    } else {
      navigate("/Marketplace");
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-background/95 backdrop-blur-md">
      {/* Top Campus Trust & WhatsApp Strip */}
      <div className="border-b border-border/60 bg-card/70 text-[11px] text-muted-foreground">
        <div className="container flex h-8 items-center justify-between gap-4">
          <div className="flex items-center gap-3 overflow-x-auto whitespace-nowrap">
            <span className="inline-flex items-center gap-1 font-bold text-verified">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Students Online Marketplace</span>
            </span>
            <span className="hidden sm:inline">·</span>
            <span className="hidden items-center gap-1 sm:inline-flex">
              <MessageCircle className="h-3 w-3 text-primary" />
              <span>Direct WhatsApp DM Checkout</span>
            </span>
          </div>

          <div className="hidden items-center gap-4 font-semibold md:flex">
            <Link to="/pricing" className="hover:text-primary">
              0% Listing Fee
            </Link>
            <Link to="/about" className="hover:text-primary">
              Buyer & Seller Safety
            </Link>
            <Link to="/seller-dashboard" className="font-bold text-primary hover:underline">
              Seller Hub
            </Link>
          </div>
        </div>
      </div>

      {/* Shoppe Main Header Bar */}
      <div className="container flex h-16 items-center justify-between gap-3">
        <div className="flex items-center gap-4 lg:gap-6">
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2.5 focus:outline-none"
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-border bg-logo-tile shadow-shoppe-sm">
              <Stethoscope className="h-5 w-5 text-primary" />
            </span>
            <div className="flex flex-col">
              <span className="font-heading text-xl font-extrabold leading-none tracking-tight text-primary">
                Pans Mart
              </span>
              <span className="mt-0.5 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
                Students Online Marketplace
              </span>
            </div>
          </Link>

          {/* Iconic Shoppe Pill Search Bar */}
          <form
            onSubmit={handleQuickSearchSubmit}
            className="relative hidden w-72 md:block xl:w-80"
          >
            <Search className="pointer-events-none absolute top-2.5 left-3.5 h-4 w-4 text-muted-foreground" />
            <Input
              value={quickSearch}
              onChange={(e) => setQuickSearch(e.target.value)}
              placeholder="Search textbooks, lab coats, stethoscopes…"
              className="h-9 rounded-full border-border/70 bg-secondary/70 pr-16 pl-9 text-xs font-medium focus:bg-card"
            />
            <div className="absolute top-1.5 right-2 flex items-center gap-1">
              <button
                type="button"
                onClick={() => navigate("/Marketplace")}
                title="Visual / Filter Catalog"
                className="flex h-6 w-6 items-center justify-center rounded-full text-primary transition-colors hover:bg-background"
              >
                <Camera className="h-3.5 w-3.5" />
              </button>
              <button
                type="submit"
                title="Filter"
                className="flex h-6 w-6 items-center justify-center rounded-full bg-card text-primary shadow-2xs"
              >
                <SlidersHorizontal className="h-3 w-3" />
              </button>
            </div>
          </form>

          <nav className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-heading text-xs font-bold transition-colors",
                      isActive
                        ? "bg-secondary text-primary shadow-2xs"
                        : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                    )
                  }
                >
                  <Icon className="h-3.5 w-3.5 text-primary" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {/* Shoppe Wishlist Pill Button */}
          <Link
            to="/Marketplace?wishlist=1"
            title="Saved Wishlist"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-2xs transition-colors hover:border-primary/40 hover:text-primary"
          >
            <Heart className="h-4 w-4 text-primary" />
            {wishlistIds.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-cta px-1 font-heading text-[10px] font-bold text-cta-foreground">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <ThemeToggle />

          <Button
            variant="cta"
            size="sm"
            onClick={() => navigate("/Sell")}
            className="hidden rounded-full px-4 font-heading font-bold sm:inline-flex"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Sell Item</span>
          </Button>

          <Link
            to="/profile"
            className="flex items-center gap-2 rounded-full border border-border bg-card py-1 pr-3 pl-1 shadow-2xs transition-colors hover:bg-secondary"
            title="Profile & Seller Status"
          >
            <Avatar className="h-7 w-7 border border-border">
              {avatarUrl && <AvatarImage src={avatarUrl} alt={user?.full_name || "Member"} />}
              <AvatarFallback className="font-heading text-xs font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="hidden text-left xl:block">
              <p className="max-w-[100px] truncate font-heading text-xs font-bold leading-none text-foreground">
                {user?.full_name?.split(" ")[0] || user?.email?.split("@")[0] || "Member"}
              </p>
              <div className="mt-0.5 flex items-center gap-1">
                {user?.seller_status === "verified" ? (
                  <span className="text-[10px] font-bold text-verified">Verified</span>
                ) : (
                  <span className="text-[10px] font-semibold text-muted-foreground">
                    {user?.role === "admin" ? "Admin" : "Student"}
                  </span>
                )}
              </div>
            </div>
          </Link>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => logout("/login")}
            title="Sign out"
            className="hidden h-9 w-9 rounded-full text-muted-foreground hover:text-destructive sm:inline-flex"
          >
            <LogOut className="h-4 w-4" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="rounded-full lg:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Shoppe Pill Category Rail Subbar */}
      <div className="hidden border-t border-border/60 bg-card/40 lg:block">
        <div className="container flex h-10 items-center justify-between gap-2 overflow-x-auto text-xs">
          <div className="flex items-center gap-1.5">
            <Link
              to="/Marketplace"
              className="rounded-full bg-secondary px-3 py-1 font-heading text-[11px] font-bold text-primary transition-colors hover:bg-secondary/80"
            >
              All Items
            </Link>
            {DEFAULT_CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                to={`/Marketplace?category=${encodeURIComponent(cat.name)}`}
                className="rounded-full px-3 py-1 font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-primary"
              >
                {cat.name}
              </Link>
            ))}
          </div>
          <span className="text-[11px] font-medium text-muted-foreground">
            Tap <strong className="font-bold text-foreground">Buy on WhatsApp</strong> on any item to chat directly with the seller
          </span>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-border bg-card px-4 py-4 lg:hidden">
          <form onSubmit={handleQuickSearchSubmit} className="mb-3 flex gap-2">
            <Input
              value={quickSearch}
              onChange={(e) => setQuickSearch(e.target.value)}
              placeholder="Search marketplace listings…"
              className="h-9 rounded-full text-xs"
            />
            <Button type="submit" variant="cta" size="sm" className="rounded-full">
              Search
            </Button>
          </form>

          <div className="flex flex-col space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-2.5 rounded-xl px-3 py-2.5 font-heading text-sm font-bold transition-colors",
                      isActive
                        ? "bg-secondary text-primary"
                        : "text-foreground hover:bg-secondary/60"
                    )
                  }
                >
                  <Icon className="h-4 w-4 text-primary" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
            <NavLink
              to="/profile"
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                cn(
                  "flex items-center justify-between rounded-xl px-3 py-2.5 font-heading text-sm font-bold transition-colors",
                  isActive
                    ? "bg-secondary text-primary"
                    : "text-foreground hover:bg-secondary/60"
                )
              }
            >
              <span className="flex items-center gap-2.5">
                <UserIcon className="h-4 w-4 text-primary" />
                <span>My Profile</span>
              </span>
              {user?.seller_status === "verified" && (
                <Badge variant="verified">Verified</Badge>
              )}
            </NavLink>
            <div className="pt-2">
              <Button
                variant="outline"
                className="w-full justify-start rounded-xl text-muted-foreground hover:text-destructive"
                onClick={() => {
                  setMobileMenuOpen(false);
                  logout("/login");
                }}
              >
                <LogOut className="h-4 w-4" />
                <span>Sign out</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export default Header;
