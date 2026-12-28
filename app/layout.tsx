import type { Metadata } from "next";
import { IBM_Plex_Sans, IBM_Plex_Sans_Arabic } from "next/font/google";
import { Suspense } from "react";
import PixelScripts from "@/components/PixelScripts";
import { prisma } from "@/lib/prisma";
import "./globals.css";

const ibmPlexSans = IBM_Plex_Sans({
  variable: "--font-ibm-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-ibm-arabic",
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "تسبيح | TASBEEH",
  description: "سبح فاخرة صنعت في مصر، مختارة بعناية للحظات الهدوء والذكر.",
};

async function Pixels() {
  if (!prisma) return null;

  try {
    const settings = await prisma.storeSetting.findMany({ where: { key: { in: ["META_PIXEL_ID","metaPixelId","TIKTOK_PIXEL_ID","tiktokPixelId"] } } });
    const values = Object.fromEntries(settings.map((setting) => [setting.key, setting.value]));
    return <PixelScripts metaPixelId={values.META_PIXEL_ID || values.metaPixelId} tiktokPixelId={values.TIKTOK_PIXEL_ID || values.tiktokPixelId} />;
  } catch (error) {
    console.error("Unable to load pixel settings:", error);
    return null;
  }
}

export const instant = false;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" className={`${ibmPlexSans.variable} ${ibmPlexArabic.variable}`}>
      <body>
        <Suspense fallback={null}><Pixels /></Suspense>
        {children}
      </body>
    </html>
  );
}
