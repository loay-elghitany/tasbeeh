"use client";
import { useEffect } from "react";
import { trackPixel } from "@/lib/pixels";

export default function ProductEvents({ name, id, price, currency }: { name: string; id: string; price: number; currency: string }) {
  useEffect(() => {
    trackPixel("ViewContent", { content_name: name, content_ids: id, value: price, currency });
  }, [name, id, price, currency]);
  return null;
}
