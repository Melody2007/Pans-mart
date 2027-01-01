import React, { useEffect, useState } from "react";
import { Loader2, MessageCircle, Save } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import { formatSellerWhatsapp } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export function ProfileEditForm() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    full_name: "",
    whatsapp: "",
    faculty_department: "",
    academic_level: "",
    bio: "",
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        full_name: user.full_name || "",
        whatsapp: user.whatsapp ? formatSellerWhatsapp(user.whatsapp) : "+234",
        faculty_department: user.faculty_department || "",
        academic_level: user.academic_level || "",
        bio: user.bio || "",
      });
    }
  }, [user]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      const normalizedWhatsapp = form.whatsapp.trim()
        ? formatSellerWhatsapp(form.whatsapp.trim())
        : "";
      await updateProfile({
        full_name: form.full_name.trim(),
        whatsapp: normalizedWhatsapp,
        faculty_department: form.faculty_department.trim(),
        academic_level: form.academic_level.trim(),
        bio: form.bio.trim(),
      });
      toast.success("Profile details updated.");
    } catch (error) {
      toast.error(error?.message || "Failed to update profile.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card className="border-border">
      <CardHeader>
        <CardTitle>Edit Student Profile & WhatsApp Checkout Channel</CardTitle>
        <CardDescription>
          Keep your name, faculty department, and default WhatsApp number (+234**********)
          current for buyers.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="prof-name">Full Name</Label>
              <Input
                id="prof-name"
                value={form.full_name}
                onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))}
                placeholder="e.g. Chidinma Okafor"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="prof-whatsapp">
                Default WhatsApp Number (<span className="font-mono">+234**********</span>)
              </Label>
              <Input
                id="prof-whatsapp"
                value={form.whatsapp}
                onChange={(e) => setForm((p) => ({ ...p, whatsapp: e.target.value }))}
                onBlur={() =>
                  setForm((p) => ({
                    ...p,
                    whatsapp: p.whatsapp.trim() ? formatSellerWhatsapp(p.whatsapp) : "",
                  }))
                }
                placeholder="+2348031234567"
              />
              {form.whatsapp && (
                <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  <MessageCircle className="h-3 w-3 text-primary" />
                  <span>
                    Direct DM:{" "}
                    <span className="font-mono text-foreground">
                      https://wa.me/{formatSellerWhatsapp(form.whatsapp)}
                    </span>
                  </span>
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="prof-dept">Faculty Department</Label>
              <Input
                id="prof-dept"
                value={form.faculty_department}
                onChange={(e) =>
                  setForm((p) => ({ ...p, faculty_department: e.target.value }))
                }
                placeholder="e.g. Clinical Pharmacy & Pharmacy Management"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="prof-level">Level or Staff Role</Label>
              <Input
                id="prof-level"
                value={form.academic_level}
                onChange={(e) => setForm((p) => ({ ...p, academic_level: e.target.value }))}
                placeholder="e.g. 400L Student or Senior Lecturer"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="prof-bio">Short Seller Note / Bio</Label>
            <Textarea
              id="prof-bio"
              value={form.bio}
              onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
              placeholder="Share your usual availability (e.g. Available around the Faculty of Pharmaceutical Sciences between 10am and 4pm)."
            />
          </div>

          <Button type="submit" variant="cta" disabled={isSaving}>
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Saving…</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>Save Profile</span>
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

export default ProfileEditForm;
