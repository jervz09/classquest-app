"use client";

import { QRCodeSVG } from "qrcode.react";

export function ReleaseQr({ code }: { code: string }) {
  return <div className="inline-flex rounded-xl bg-white p-3"><QRCodeSVG value={code} size={180} includeMargin /></div>;
}
