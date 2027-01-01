import React, { useState } from "react";
import { Camera, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import { uploadImageSecurely, useSignedUrl } from "@/lib/storage";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function AvatarUpload() {
  const { user, updateProfile } = useAuth();
  const [isUploading, setIsUploading] = useState(false);
  const { url: avatarUrl } = useSignedUrl(user?.avatar_uri);

  const initials = (user?.full_name || user?.email || "PM")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const { file_uri } = await uploadImageSecurely(file);
      await updateProfile({ avatar_uri: file_uri });
      toast.success("Profile photo updated.");
    } catch (error) {
      toast.error(error?.message || "Could not upload profile photo.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="flex items-center gap-4">
      <Avatar className="h-16 w-16 border-2 border-border">
        {avatarUrl && <AvatarImage src={avatarUrl} alt={user?.full_name || "Avatar"} />}
        <AvatarFallback className="text-base">{initials}</AvatarFallback>
      </Avatar>

      <div className="space-y-1.5">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-medium text-foreground shadow-2xs transition-colors hover:bg-secondary">
          {isUploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
              <span>Uploading…</span>
            </>
          ) : (
            <>
              <Camera className="h-4 w-4 text-primary" />
              <span>Change Avatar</span>
            </>
          )}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleFileChange}
            disabled={isUploading}
          />
        </label>
        <p className="text-[11px] text-muted-foreground">
          JPEG, PNG, or WebP up to 5 MB · Stored in private campus storage
        </p>
      </div>
    </div>
  );
}

export default AvatarUpload;
