import React from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Heart,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
  ShieldCheck,
  Star,
  Store,
  Tag,
} from "lucide-react";
import { toast } from "sonner";
import {
  buildWhatsappMessage,
  cn,
  formatDate,
  formatPrice,
  formatSellerWhatsapp,
} from "@/lib/utils";
import { useWishlist } from "@/components/ui/shoppe-assets";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SignedImage } from "@/components/ui/signed-image";

export function ProductQuickViewDialog({
  product,
  open,
  onOpenChange,
  onBuyOnWhatsapp,
  isContacting = false,
}) {
  const { isWishlisted, toggle: toggleWishlist } = useWishlist();

  if (!product) return null;

  const isVerified = product.seller_status === "verified";
  const formattedWhatsapp = formatSellerWhatsapp(product.whatsapp);
  const prefilledMessage = buildWhatsappMessage(product);
  const sellerProfileId = product.seller_id || product.created_by_id || "";
  const wishlisted = isWishlisted(product.id);

  const handleCopyMessage = () => {
    navigator.clipboard?.writeText(prefilledMessage);
    toast.success("Copied pre-filled WhatsApp message to clipboard.");
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    toast.success("Copied product link to clipboard.");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-3xl p-0 sm:max-w-3xl">
        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left Panel: Shoppe Full-Bleed Framed Product Showcase */}
          <div className="relative flex flex-col justify-between bg-muted/50 p-5 md:col-span-5">
            <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-border bg-card p-1.5 shadow-shoppe-sm">
              <div className="h-full w-full overflow-hidden rounded-xl">
                <SignedImage src={product.image_url} alt={product.name} />
              </div>

              <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                <Badge
                  variant="secondary"
                  className="rounded-lg bg-card/90 font-heading font-bold backdrop-blur-xs"
                >
                  {product.condition || "Good"}
                </Badge>
                {isVerified && (
                  <Badge variant="verified" className="rounded-lg shadow-2xs">
                    <ShieldCheck className="h-3 w-3" />
                    <span>Verified</span>
                  </Badge>
                )}
              </div>

              {/* Shoppe Floating Share & Heart Buttons */}
              <div className="absolute top-3 right-3 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-card/92 text-primary shadow-xs backdrop-blur-xs transition-transform hover:scale-105"
                  aria-label="Wishlist"
                >
                  <Heart
                    className={cn(
                      "h-4 w-4",
                      wishlisted ? "fill-cta text-cta" : "text-primary"
                    )}
                  />
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-card/92 text-primary shadow-xs backdrop-blur-xs transition-transform hover:scale-105"
                  aria-label="Share"
                >
                  <Share2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Shoppe Specifications Tags */}
            <div className="mt-4 space-y-2">
              <p className="font-heading text-xs font-extrabold tracking-wide text-foreground uppercase">
                Specifications
              </p>
              <div className="flex flex-wrap gap-1.5">
                <span className="rounded-lg bg-secondary px-2.5 py-1 text-xs font-semibold text-foreground">
                  {product.category || "Student Essentials"}
                </span>
                <span className="rounded-lg bg-secondary px-2.5 py-1 text-xs font-semibold text-foreground">
                  Condition: {product.condition || "Good"}
                </span>
                <span className="rounded-lg bg-secondary px-2.5 py-1 text-xs font-semibold text-foreground">
                  Direct Handover
                </span>
              </div>

              <div className="mt-2 rounded-2xl border border-border bg-card p-3 text-xs space-y-1.5 shadow-2xs">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>Listing Ref</span>
                  <span className="font-mono font-bold text-foreground">
                    {product.ref_no || "PM-ITEM"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>Listed On</span>
                  <span className="font-semibold text-foreground">
                    {formatDate(product.created_date)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>Pickup Location</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                    <MapPin className="h-3 w-3 text-primary" />
                    <span>Faculty Department</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel: Shoppe Product Details, Variations & WhatsApp Checkout */}
          <div className="flex flex-col justify-between p-6 md:col-span-7">
            <div className="space-y-4">
              <DialogHeader className="text-left">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 font-heading text-xs font-bold text-primary">
                    <Tag className="h-3 w-3" />
                    <span>{product.category || "Student Essentials"}</span>
                  </span>
                  <div className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs font-bold text-foreground">
                    <Star className="h-3.5 w-3.5 fill-warning text-warning" />
                    <span>{Number(product.rating || 5).toFixed(1)}</span>
                  </div>
                </div>

                <DialogTitle className="mt-2 font-heading text-xl font-extrabold leading-snug text-foreground sm:text-2xl">
                  {product.name}
                </DialogTitle>

                <div className="mt-1 flex items-baseline gap-3">
                  <span className="font-heading text-2xl font-extrabold text-foreground">
                    {formatPrice(product.price)}
                  </span>
                  <span className="rounded-full bg-success/12 px-2.5 py-0.5 text-[11px] font-bold text-success">
                    0% Buyer Fee · Direct Handover
                  </span>
                </div>

                <DialogDescription className="pt-2 text-sm leading-relaxed text-muted-foreground">
                  {product.description ||
                    "Clean item available for inspection and physical handover."}
                </DialogDescription>
              </DialogHeader>

              <Separator />

              {/* Seller Storefront Card */}
              <div className="rounded-2xl border border-border bg-secondary/40 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-logo-tile text-primary shadow-2xs">
                      <Store className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-heading text-sm font-bold text-foreground">
                          {product.seller || "Student Seller"}
                        </span>
                        {isVerified && (
                          <ShieldCheck
                            className="h-4 w-4 text-verified"
                            title="Verified Seller"
                          />
                        )}
                      </div>
                      <p className="flex items-center gap-1 font-mono text-xs text-muted-foreground">
                        <Phone className="h-3 w-3 text-primary" />
                        <span>https://wa.me/{formattedWhatsapp}</span>
                      </p>
                    </div>
                  </div>

                  {sellerProfileId && (
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="rounded-full font-heading text-xs font-bold"
                    >
                      <Link
                        to={`/seller/${sellerProfileId}`}
                        onClick={() => onOpenChange(false)}
                      >
                        <span>View Store</span>
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    </Button>
                  )}
                </div>
              </div>

              {/* Direct WhatsApp DM Pre-Filled Message Panel */}
              <div className="rounded-2xl border border-border bg-background/80 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-heading text-xs font-bold text-foreground">
                    <MessageCircle className="h-3.5 w-3.5 text-primary" />
                    <span>Pre-Filled WhatsApp DM to Seller</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyMessage}
                    className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                  >
                    <Copy className="h-3 w-3" />
                    <span>Copy Text</span>
                  </button>
                </div>
                <p className="rounded-xl border border-border/80 bg-card px-3 py-2 font-mono text-xs text-foreground">
                  "{prefilledMessage}"
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Clicking <strong>Buy on WhatsApp</strong> opens{" "}
                  <span className="font-mono text-foreground">
                    https://wa.me/{formattedWhatsapp}
                  </span>{" "}
                  with this message ready to send.
                </p>
              </div>
            </div>

            {/* Shoppe Bottom Action Bar */}
            <div className="mt-6 flex items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-border bg-secondary text-primary transition-colors hover:bg-secondary/80"
                aria-label="Save to wishlist"
              >
                <Heart
                  className={cn(
                    "h-5 w-5",
                    wishlisted ? "fill-cta text-cta" : "text-primary"
                  )}
                />
              </button>
              <Button
                type="button"
                variant="cta"
                size="lg"
                className="h-11 flex-1 rounded-2xl font-heading text-sm font-bold shadow-xs"
                onClick={onBuyOnWhatsapp}
                disabled={isContacting || product.status === "sold"}
              >
                <MessageCircle className="h-4 w-4" />
                <span>
                  {product.status === "sold"
                    ? "Already Sold"
                    : `Buy on WhatsApp (${formattedWhatsapp})`}
                </span>
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default ProductQuickViewDialog;
