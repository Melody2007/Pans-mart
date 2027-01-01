import React from "react";
import { Package } from "lucide-react";
import { useSignedUrl } from "@/lib/storage";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function SignedImage({ src, alt = "", className, fallbackClassName }) {
  const { url, isLoading } = useSignedUrl(src);

  if (isLoading) {
    return <Skeleton className={cn("h-full w-full rounded-none", className)} />;
  }

  if (!url) {
    return (
      <div
        className={cn(
          "flex h-full w-full flex-col items-center justify-center gap-1.5 bg-muted/70 text-muted-foreground",
          fallbackClassName,
          className
        )}
      >
        <Package className="h-7 w-7 text-primary/60" />
        <span className="text-xs font-medium">Marketplace Item</span>
      </div>
    );
  }

  return (
    <img
      src={url}
      alt={alt}
      loading="lazy"
      className={cn("h-full w-full object-cover", className)}
    />
  );
}

export default SignedImage;
