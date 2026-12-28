export type PixelPayload = Record<string, string | number | undefined>;

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    ttq?: { track?: (event: string, payload?: PixelPayload) => void };
  }
}

export function trackPixel(event: string, payload: PixelPayload = {}) {
  window.fbq?.("track", event, payload);
  window.ttq?.track?.(event, payload);
}
