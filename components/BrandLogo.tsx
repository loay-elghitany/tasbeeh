import Link from "next/link";

type BrandLogoProps = {
  tagline?: boolean;
  href?: string;
  compact?: boolean;
};

export default function BrandLogo({ tagline = false, href = "/", compact = false }: BrandLogoProps) {
  const content = (
    <span className={`inline-flex flex-col items-center ${compact ? "gap-0.5" : "gap-1"}`}>
      <span className="flex items-center gap-3">
        <svg width="18" height="42" viewBox="0 0 18 42" fill="none" aria-hidden="true">
          <circle cx="9" cy="3" r="2.5" fill="currentColor" />
          <path d="M9 8C5.8 14 5.2 19.8 9 27C12.8 19.8 12.2 14 9 8Z" fill="currentColor" />
          <circle cx="9" cy="38.5" r="2.5" fill="currentColor" />
        </svg>
        <span className="flex flex-col items-center">
          <span className="font-sans text-[18px] font-medium tracking-[0.25em]">TASBEEH</span>
          <span className="mt-0.5 font-arabic text-[15px] leading-none">تسبيح</span>
        </span>
      </span>
      {tagline && (
        <span className="mt-1 font-sans text-[10px] tracking-[0.28em]">CRAFTED IN EGYPT</span>
      )}
    </span>
  );

  return href ? <Link href={href} aria-label="TASBEEH" className="text-[#231C18]">{content}</Link> : content;
}
