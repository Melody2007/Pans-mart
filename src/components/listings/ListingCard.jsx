import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Clock,
  Eye,
  Heart,
  Loader2,
  MessageCircle,
  Phone,
  ShieldCheck,
  Star,
  Tag,
  User as UserIcon,
} from "lucide-react";
import { toast } from "sonner";
import { pansMart } from "@/api/pansMartClient";
import { useAuth } from "@/lib/auth-context";
import {
  buildWhatsappLink,
   cn,
  formatPrice,
  formatSellerWhatsapp,
} from "@/lib/utils";
import { useWishlist } from "@/components/ui/shoppe-assets";
import { ProductQuickViewDialog } from "@/components/listings/ProductQuickViewDialog";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SignedImage } from "@/components/ui/signed-image";

export function ListingCard({
  product,
  onLeadLogged,
  viewMode = "grid",
  discountBadge = "",
}) {
  const { user } = useAuth();
  const { isWishlisted, toggle: toggleWishlist } = useWishlist();
  const [isContacting, setIsContacting] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  const isVerifiedSeller = product.seller_status === "verified";
  const isPendingSeller = product.seller_status === "pending";
  const sellerProfileId = product.seller_id || product.created_by_id || "";
  const formattedWhatsapp = formatSellerWhatsapp(product.whatsapp);
  const wishlisted = isWishlisted(product.id);

  const handleToggleWishlist = (event) => {
    event.stopPropagation();
    const added = toggleWishlist(product.id);
    toast.success(
      added
        ? `Saved "${product.name}" to your Wishlist.`
        : `Removed "${product.name}" from Wishlist.`
    );
  };

  const handleBuyOnWhatsapp = async () => {
    if (isContacting) return;
    setIsContacting(true);

    // Direct WhatsApp DM redirect: https://wa.me/+234**********?text=Hi%2C%20I%20am%20interested%20in%20purchasing%20...
    const waUrl = buildWhatsappLink({
      whatsapp: product.whatsapp,
      productName: product.name,
    });

    try {
      // 1. Log a lead (logWhatsappClick -> WhatsappClick record + seller's monthly_whatsapp_clicks)
      await pansMart.functions
        .invoke("logWhatsappClick", {
          productId: product.id,
          product_name: product.name,
          sellerId: product.seller_id || product.created_by_id || "",
        })
        .catch(() => null);

      // 2. Record an Inquiry for the buyer
      if (user) {
        await pansMart.entities.Inquiry.create({
          product_id: product.id,
          product_name: product.name,
          product_image: product.image_url || "",
          product_price: Number(product.price) || 0,
          product_ref: product.ref_no || "",
          seller_id: product.seller_id || product.created_by_id || "",
          seller_name: product.seller || "Student Seller",
          seller_whatsapp: formattedWhatsapp,
          status: "inquiry",
          reviewed: false,
        }).catch(() => null);
      }

      // 3. Notify seller of buyer contact
      await pansMart.functions
        .invoke("notifySellerContact", {
          product_id: product.id,
          product_name: product.name,
          product_ref: product.ref_no,
          product_price: Number(product.price) || 0,
          seller_id: product.seller_id || product.created_by_id || "",
        })
        .catch(() => null);

      if (onLeadLogged) {
        onLeadLogged(product);
      }

      // 4. Open WhatsApp DM with pre-filled message to seller
      window.open(waUrl, "_blank", "noopener,noreferrer");
      toast.success(
        `Redirecting to seller's WhatsApp DM (${formattedWhatsapp}) with pre-filled message.`
      );
    } catch {
      window.open(waUrl, "_blank", "noopener,noreferrer");
    } finally {
      setIsContacting(false);
    }
  };

  if (viewMode === "list") {
    return (
      <>
        <Card className="group overflow-hidden rounded-2xl border-border/80 bg-card shadow-shoppe-sm transition-all duration-200 hover:border-primary/30 hover:shadow-shoppe">
          <CardContent className="flex flex-col justify-between gap-4 p-3.5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
              <div
                onClick={() => setQuickViewOpen(true)}
                className="relative h-28 w-28 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-border/60 bg-muted p-1 shadow-2xs"
              >
                <div className="h-full w-full overflow-hidden rounded-lg">
                  <SignedImage src={product.image_url} alt={product.name} />
                </div>
                <button
                  type="button"
                  onClick={handleToggleWishlist}
                  aria-label="Save to wishlist"
                  className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-card/90 text-primary shadow-2xs backdrop-blur-xs"
                >
                  <Heart
                    className={cn(
                      "h-3.5 w-3.5",
                      wishlisted && "fill-cta text-cta"
                    )}
                  />
                </button>
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="secondary" className="rounded-lg font-heading font-bold">
                    {product.condition || "Good"}
                  </Badge>
                  {product.category && (
                    <Badge variant="outline" className="rounded-lg">
                      <Tag className="h-3 w-3 text-primary" />
                      <span>{product.category}</span>
                    </Badge>
                  )}
                  {isVerifiedSeller && (
                    <Badge variant="verified" className="rounded-lg">
                      <ShieldCheck className="h-3 w-3" />
                      <span>Verified Seller</span>
                    </Badge>
                  )}
                </div>

                <h3
                  onClick={() => setQuickViewOpen(true)}
                  className="cursor-pointer font-heading text-base font-bold text-foreground transition-colors hover:text-primary"
                >
                  {product.name}
                </h3>

                <p className="line-clamp-2 max-w-xl text-xs text-muted-foreground">
                  {product.description}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                    <UserIcon className="h-3.5 w-3.5 text-primary" />
                    <span>{product.seller || "Student Seller"}</span>
                  </span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                    <Phone className="h-3 w-3 text-primary" />
                    <span>wa.me/{formattedWhatsapp}</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 flex-row items-center justify-between gap-3 border-t border-border pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
              <div className="text-left sm:text-right">
                <p className="font-heading text-xl font-extrabold text-foreground">
                  {formatPrice(product.price)}
                </p>
                <p className="text-[11px] font-semibold text-muted-foreground">
                  WhatsApp Direct DM
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="rounded-full font-heading font-bold"
                  onClick={() => setQuickViewOpen(true)}
                >
                  <Eye className="h-3.5 w-3.5 text-primary" />
                  <span>Details</span>
                </Button>
                <Button
                  type="button"
                  variant="cta"
                  size="sm"
                  className="rounded-full font-heading font-bold"
                  onClick={handleBuyOnWhatsapp}
                  disabled={isContacting || product.status === "sold"}
                >
                  {isContacting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <MessageCircle className="h-3.5 w-3.5" />
                  )}
                  <span>Buy on WhatsApp</span>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <ProductQuickViewDialog
          product={product}
          open={quickViewOpen}
          onOpenChange={setQuickViewOpen}
          onBuyOnWhatsapp={handleBuyOnWhatsapp}
          isContacting={isContacting}
        />
      </>
    );
  }

  return (
    <>
      {/* Shoppe Signature Framed Product Card */}
      <div className="group flex flex-col rounded-2xl border border-border/80 bg-card p-2.5 shadow-shoppe-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-shoppe">
        {/* Framed White/Muted Image Container */}
        <div
          onClick={() => setQuickViewOpen(true)}
          className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-xl bg-muted shadow-2xs"
        >
          <SignedImage
            src={product.image_url}
            alt={product.name}
            className="transition-transform duration-300 group-hover:scale-105"
          />

          {/* Top-left Condition + Discount Badge */}
          <div className="absolute top-2.5 left-2.5 flex flex-wrap items-center gap-1.5">
            {discountBadge ? (
              <span className="rounded-lg bg-cta px-2 py-0.5 font-heading text-[11px] font-extrabold text-cta-foreground shadow-xs">
                {discountBadge}
              </span>
            ) : (
              <Badge
                variant="secondary"
                className="rounded-lg bg-card/92 font-heading text-[11px] font-bold backdrop-blur-xs"
              >
                {product.condition || "Good"}
              </Badge>
            )}
          </div>

          {/* Top-right Shoppe Heart Wishlist Button */}
          <button
            type="button"
            onClick={handleToggleWishlist}
            aria-label="Toggle wishlist"
            className="absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-card/92 text-primary shadow-xs backdrop-blur-xs transition-transform hover:scale-105"
          >
            <Heart
              className={cn(
                "h-4 w-4 transition-colors",
                wishlisted ? "fill-cta text-cta" : "text-primary"
              )}
            />
          </button>

          {/* Bottom-left Verified Seller Badge */}
          <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5">
            {isVerifiedSeller && (
              <Badge variant="verified" className="rounded-lg shadow-2xs">
                <ShieldCheck className="h-3 w-3" />
                <span>Verified</span>
              </Badge>
            )}
            {isPendingSeller && (
              <Badge variant="warning" className="rounded-lg shadow-2xs">
                <Clock className="h-3 w-3" />
                <span>Pending</span>
              </Badge>
            )}
          </div>

          {/* Hover Quick View Pill */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setQuickViewOpen(true);
            }}
            className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full border border-border bg-card/95 px-2.5 py-1 font-heading text-[11px] font-bold text-foreground opacity-95 shadow-xs backdrop-blur-xs transition-all hover:bg-secondary"
          >
            <Eye className="h-3 w-3 text-primary" />
            <span>Quick View</span>
          </button>
        </div>

        {/* Shoppe Card Body */}
        <div className="flex flex-1 flex-col justify-between px-1 pt-3 pb-0.5">
          <div className="space-y-1.5">
            <h3
              onClick={() => setQuickViewOpen(true)}
              className="line-clamp-1 cursor-pointer font-heading text-sm font-bold leading-snug text-foreground transition-colors group-hover:text-primary"
            >
              {product.name}
            </h3>

            <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
              {product.description || "Clean student item ready for inspection and pickup."}
            </p>
          </div>

          <div className="mt-3 space-y-2.5">
            {/* Shoppe Bold Price + Rating Row */}
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-heading text-lg font-extrabold tracking-tight text-foreground">
                {formatPrice(product.price)}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[11px] font-bold text-foreground">
                <Star className="h-3 w-3 fill-warning text-warning" />
                <span>{Number(product.rating || 5).toFixed(1)}</span>
              </span>
            </div>

            {/* Seller & WhatsApp DM Number Pill */}
            <div className="flex items-center justify-between rounded-xl bg-secondary/55 px-2.5 py-1.5 text-[11px]">
              <div className="flex items-center gap-1.5 truncate">
                <UserIcon className="h-3 w-3 shrink-0 text-primary" />
                {sellerProfileId ? (
                  <Link
                    to={`/seller/${sellerProfileId}`}
                    className="truncate font-bold text-primary hover:underline"
                  >
                    {product.seller || "Student Seller"}
                  </Link>
                ) : (
                  <span className="truncate font-semibold text-foreground">
                    {product.seller || "Student Seller"}
                  </span>
                )}
              </div>
              <span className="shrink-0 font-mono text-[10px] font-semibold text-muted-foreground">
                {formattedWhatsapp}
              </span>
            </div>

            {/* Primary Coral CTA Button */}
            <Button
              type="button"
              variant="cta"
              className="h-10 w-full rounded-xl font-heading text-xs font-bold shadow-xs"
              onClick={handleBuyOnWhatsapp}
              disabled={isContacting || product.status === "sold"}
            >
              {isContacting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Opening WhatsApp…</span>
                </>
              ) : product.status === "sold" ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Sold</span>
                </>
              ) : (
                <>
                  <MessageCircle className="h-4 w-4" />
                  <span>Buy on WhatsApp</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      <ProductQuickViewDialog
        product={product}
        open={quickViewOpen}
        onOpenChange={setQuickViewOpen}
        onBuyOnWhatsapp={handleBuyOnWhatsapp}
        isContacting={isContacting}
      />
    </>
  );
}

export default ListingCard;
