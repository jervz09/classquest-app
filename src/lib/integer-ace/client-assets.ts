"use client";

import { createClient } from "@/lib/supabase/client";
import { assetSizeMessage, getMathQuestMimeType, isAllowedMathQuestAsset, MATHQUEST_ASSET_BUCKET, type MathQuestAsset } from "./assets";

export async function uploadMathQuestAsset(file: File, kind: "lesson" | "question"): Promise<MathQuestAsset> {
  if (!isAllowedMathQuestAsset(file, kind)) {
    if (file.size > (getMathQuestMimeType(file) === "application/pdf" ? 20 : 5) * 1024 * 1024) throw new Error(assetSizeMessage(file));
    throw new Error(kind === "lesson" ? "Use a PDF or JPG, PNG, or WebP image for a lesson." : "Use a JPG, PNG, or WebP image for a question.");
  }

  const supabase = createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) throw new Error("Sign in again before uploading a file.");

  const mimeType = getMathQuestMimeType(file);
  const extension = file.name.split(".").pop()?.toLowerCase() || "asset";
  const path = `${user.id}/${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from(MATHQUEST_ASSET_BUCKET).upload(path, file, {
    cacheControl: "31536000",
    contentType: mimeType,
    upsert: false,
  });
  if (error) throw new Error(error.message || "The file could not be uploaded.");

  const { data } = supabase.storage.from(MATHQUEST_ASSET_BUCKET).getPublicUrl(path);
  return { path, mimeType, size: file.size, name: file.name, url: data.publicUrl };
}
