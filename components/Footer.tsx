import Link from "next/link";
import BrandLogo from "@/components/BrandLogo";

export default function Footer() {
  return (
    <footer className="border-t border-[#B8AFA3] bg-[#EAE3D8]">
      <div className="container py-12 grid gap-8 sm:grid-cols-3 items-center">
        <BrandLogo tagline />
        <div className="text-sm text-[#231C18]/70 sm:text-center">
          سُبَح مصنوعة بحب في مصر، لترافق لحظاتكم اليومية.
        </div>
        <nav className="flex gap-5 text-sm sm:justify-end">
          <Link href="/#collection">المجموعة</Link>
          <Link href="/builder">صمّم سبحتك</Link>
        </nav>
      </div>
    </footer>
  );
}
