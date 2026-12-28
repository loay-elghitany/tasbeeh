"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import Header from "@/components/Header";
import { trackPixel } from "@/lib/pixels";
import Footer from "@/components/Footer";

export default function ConfirmationPage() {
  const params=useParams<{orderNumber:string}>();
  const query=useSearchParams();
  useEffect(()=>{
    const value=Number(query.get("value")||0), currency=query.get("currency")||"SAR";
    trackPixel("Purchase",{value,currency,orderNumber:String(params.orderNumber)});
  },[params.orderNumber,query]);
  return <main><Header/><div className="container py-24 text-center"><p className="text-[#8C5E3C]">تم استلام طلبك</p><h1 className="text-5xl mt-3">شكراً لاختيار تسبيح | TASBEEH</h1><p className="mt-5">رقم الطلب: <b>{params.orderNumber}</b></p><Link href="/" className="lux-btn inline-block mt-8">العودة للرئيسية</Link></div><Footer /></main>;
}
