import React, { useEffect, useState } from "react";
import { ImagePlus, Loader2, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { pansMart } from "@/api/pansMartClient";
import { isFirebaseConfigured, updateFirestoreListing } from "@/firebase";
import { uploadImageSecurely } from "@/lib/storage";
import {
  CONDITION_OPTIONS,
  DEFAULT_CATEGORIES,
  buildWhatsappMessage,
  formatSellerWhatsapp,
} from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SignedImage } from "@/components/ui/signed-image";

export function EditListingDialog({ listing, open, onOpenChange, onSaved }) {
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "Textbooks & Manuals",
    condition: "Good",
    whatsapp: "",
    image_url: "",
  });
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (listing) {
      setForm({
        name: listing.name || "",
        description: listing.description || "",
        price: listing.price != null ? String(listing.price) : "",
        category: listing.category || "Textbooks & Manuals",
        condition: listing.condition || "Good",
        whatsapp: listing.whatsapp ? formatSellerWhatsapp(listing.whatsapp) : "+234",
        image_url: listing.image_url || "",
      });
    }
  }, [listing]);

  const handleImageChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const { file_uri } = await uploadImageSecurely(file);
      setForm((prev) => ({ ...prev, image_url: file_uri }));
      toast.success("Listing photo updated.");
    } catch (error) {
      toast.error(error?.message || "Failed to upload image.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!listing?.id) return;

    const normalizedWhatsapp = formatSellerWhatsapp(form.whatsapp);
    if (!form.name.trim() || !form.price || normalizedWhatsapp.length < 8) {
      toast.error(
        "Please fill in the item name, price, and a valid WhatsApp number (+234**********)."
      );
      return;
    }

    setIsSaving(true);
    try {
      const updates = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        category: form.category,
        condition: form.condition,
        whatsapp: normalizedWhatsapp,
        image_url: form.image_url,
      };

      let updated = { ...listing, ...updates };
      if (isFirebaseConfigured) {
        await updateFirestoreListing(listing.id, updates);
        await pansMart.entities.Product.update(listing.id, updates).catch(
          () => null
        );
      } else {
        updated = await pansMart.entities.Product.update(listing.id, updates);
      }

      toast.success("Listing details saved.");
      if (onSaved) onSaved(updated);
      onOpenChange(false);
    } catch (error) {
      toast.error(error?.message || "Could not update listing.");
    } finally {
      setIsSaving(false);
    }
  };

  const formattedWhatsapp = formatSellerWhatsapp(form.whatsapp || "+2348000000000");
  const previewMessage = buildWhatsappMessage({ name: form.name || "this listing" });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Listing</DialogTitle>
          <DialogDescription>
            Update the details, condition, photo, or WhatsApp checkout number for{" "}
            {listing?.ref_no || "your item"}.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="edit-name">Item Name</Label>
            <Input
              id="edit-name"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="e.g. Rang & Dale's Pharmacology (9th Edition)"
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="edit-price">Price (NGN)</Label>
              <Input
                id="edit-price"
                type="number"
                min="0"
                value={form.price}
                onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-whatsapp">WhatsApp Number (+234**********)</Label>
              <Input
                id="edit-whatsapp"
                value={form.whatsapp}
                onChange={(e) => setForm((p) => ({ ...p, whatsapp: e.target.value }))}
                onBlur={() =>
                  setForm((p) => ({ ...p, whatsapp: formatSellerWhatsapp(p.whatsapp) }))
                }
                placeholder="+2348030000000"
                required
              />
            </div>
          </div>

          <div className="rounded-xl border border-border bg-secondary/50 p-3 text-xs">
            <div className="flex items-center gap-1.5 font-medium text-foreground">
              <MessageCircle className="h-3.5 w-3.5 text-primary" />
              <span>WhatsApp Redirect:</span>
              <span className="font-mono">https://wa.me/{formattedWhatsapp}</span>
            </div>
            <p className="mt-1 font-mono text-[11px] text-muted-foreground">
              "{previewMessage}"
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select
                value={form.category}
                onValueChange={(value) => setForm((p) => ({ ...p, category: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {DEFAULT_CATEGORIES.map((cat) => (
                    <SelectItem key={cat.id} value={cat.name}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Condition</Label>
              <Select
                value={form.condition}
                onValueChange={(value) => setForm((p) => ({ ...p, condition: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select condition" />
                </SelectTrigger>
                <SelectContent>
                  {CONDITION_OPTIONS.map((cond) => (
                    <SelectItem key={cond} value={cond}>
                      {cond}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-description">Description</Label>
            <Textarea
              id="edit-description"
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Mention edition, any highlights or notes, and preferred pickup spot."
            />
          </div>

          <div className="space-y-2">
            <Label>Item Photo (JPEG, PNG, or WebP)</Label>
            <div className="flex items-center gap-4">
              <div className="h-20 w-24 overflow-hidden rounded-xl border border-border bg-muted">
                <SignedImage src={form.image_url} alt={form.name} />
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-secondary px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary/80">
                {isUploading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                    <span>Uploading…</span>
                  </>
                ) : (
                  <>
                    <ImagePlus className="h-4 w-4 text-primary" />
                    <span>Replace Photo</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={handleImageChange}
                  disabled={isUploading}
                />
              </label>
            </div>
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button type="submit" variant="cta" disabled={isSaving || isUploading}>
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Saving…</span>
                </>
              ) : (
                <span>Save Changes</span>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default EditListingDialog;
