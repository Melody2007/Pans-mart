import { useEffect, useState } from "react";
import { pansMart } from "@/api/pansMartClient";

const signedUrlCache = new Map();
const CACHE_TTL_MS = 45 * 60 * 1000;

export function isDirectUrl(value) {
  if (!value || typeof value !== "string") return false;
  return (
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("data:") ||
    value.startsWith("blob:") ||
    value.startsWith("/")
  );
}

export async function resolveSignedUrl(fileUriOrUrl) {
  if (!fileUriOrUrl) return "";
  if (isDirectUrl(fileUriOrUrl)) return fileUriOrUrl;

  const cached = signedUrlCache.get(fileUriOrUrl);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.url;
  }

  try {
    const { signed_url } = await pansMart.integrations.Core.CreateFileSignedUrl({
      file_uri: fileUriOrUrl,
      expires_in: 3600,
    });

    if (signed_url) {
      signedUrlCache.set(fileUriOrUrl, {
        url: signed_url,
        expiresAt: Date.now() + CACHE_TTL_MS,
      });
      return signed_url;
    }
  } catch {
    // Fallback if signed URL resolution fails
  }

  return "";
}

export function useSignedUrl(fileUriOrUrl) {
  const [url, setUrl] = useState(() => (isDirectUrl(fileUriOrUrl) ? fileUriOrUrl : ""));
  const [isLoading, setIsLoading] = useState(() =>
    Boolean(fileUriOrUrl && !isDirectUrl(fileUriOrUrl))
  );

  useEffect(() => {
    let active = true;

    if (!fileUriOrUrl) {
      setUrl("");
      setIsLoading(false);
      return;
    }

    if (isDirectUrl(fileUriOrUrl)) {
      setUrl(fileUriOrUrl);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    resolveSignedUrl(fileUriOrUrl)
      .then((resolved) => {
        if (active) {
          setUrl(resolved);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setUrl("");
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [fileUriOrUrl]);

  return { url, isLoading };
}

/**
 * Validates and uploads an image into Pans Mart local private storage
 * (magic-byte sniffing, MIME allowlist: JPEG/PNG/WebP, max 5 MB).
 */
export async function uploadImageSecurely(file) {
  if (!file) {
    throw new Error("Please select an image file to upload.");
  }

  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
  if (file.type && !allowedTypes.includes(file.type)) {
    throw new Error("Only JPEG, PNG, and WebP images are supported.");
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image must be smaller than 5 MB.");
  }

  const res = await pansMart.functions.invoke("secureUploadImage", { file });
  const data = res?.data;

  if (!data?.file_uri) {
    throw new Error(data?.error || "Image upload did not return a valid file URI.");
  }

  if (data.signed_url) {
    signedUrlCache.set(data.file_uri, {
      url: data.signed_url,
      expiresAt: Date.now() + CACHE_TTL_MS,
    });
  }

  return {
    file_uri: data.file_uri,
    signed_url: data.signed_url || "",
  };
}
