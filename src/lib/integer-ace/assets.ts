export const MATHQUEST_ASSET_BUCKET = "mathquest-assets";
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_PDF_BYTES = 20 * 1024 * 1024;

export type MathQuestAsset = {
  path: string;
  mimeType: string;
  size: number;
  name?: string;
  url?: string;
  localPath?: string;
};

export function getMathQuestMimeType(file: { name: string; type: string }) {
  if (file.type === "application/pdf" || file.type === "image/jpeg" || file.type === "image/png" || file.type === "image/webp") return file.type;
  const extension = file.name.split(".").pop()?.toLowerCase();
  return extension === "pdf" ? "application/pdf" : extension === "jpg" || extension === "jpeg" ? "image/jpeg" : extension === "png" ? "image/png" : extension === "webp" ? "image/webp" : "";
}

export function isAllowedMathQuestAsset(file: { name: string; type: string; size: number }, kind: "lesson" | "question") {
  const mimeType = getMathQuestMimeType(file);
  if (kind === "lesson" && mimeType === "application/pdf") return file.size <= MAX_PDF_BYTES;
  if (mimeType === "image/jpeg" || mimeType === "image/png" || mimeType === "image/webp") return file.size <= MAX_IMAGE_BYTES;
  return false;
}

export function assetSizeMessage(file: { name: string; type: string; size: number }) {
  const limit = getMathQuestMimeType(file) === "application/pdf" ? MAX_PDF_BYTES : MAX_IMAGE_BYTES;
  return `This file is too large. The limit is ${Math.round(limit / (1024 * 1024))} MB.`;
}
