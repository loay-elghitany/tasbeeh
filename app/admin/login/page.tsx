"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import BrandLogo from "@/components/BrandLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/admin/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
    });
    if (!response.ok) { setError((await response.json()).error || "تعذر تسجيل الدخول"); return; }
    router.replace("/admin");
  }
  return (
    <main className="min-h-screen bg-[#F4F0E9] grid place-items-center p-5">
      <form onSubmit={submit} className="w-full max-w-md bg-[#EAE3D8] border border-[#B8AFA3] rounded-[2px] p-7">
        <div className="flex justify-center"><BrandLogo href="" tagline /></div>
        <p className="text-center text-[#A69B8D] mt-2 mb-7">دخول لوحة الإدارة</p>
        <input name="email" type="email" required className="w-full border border-[#B8AFA3] p-3 rounded-[2px] mb-3 bg-transparent" placeholder="البريد الإلكتروني" />
        <input name="password" type="password" minLength={8} required className="w-full border border-[#B8AFA3] p-3 rounded-[2px] bg-transparent" placeholder="كلمة المرور" />
        {error && <p className="text-red-700 text-sm mt-4">{error}</p>}
        <button className="lux-btn w-full mt-5">تسجيل الدخول</button>
      </form>
    </main>
  );
}
