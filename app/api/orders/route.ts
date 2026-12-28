import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const itemSchema = z.object({
  productId: z.string().min(1).optional(),
  quantity: z.coerce.number().int().positive(),
  customConfigJson: z.unknown().optional(),
  unitPrice: z.coerce.number().nonnegative().optional(),
});
const orderSchema = z.object({
  customerName: z.string().min(2),
  customerPhone: z.string().min(6),
  country: z.string().min(2),
  city: z.string().min(1),
  address: z.string().min(5),
  currency: z.string().min(3),
  paymentMethod: z.string().min(1),
  receiptUrl: z.string().nullable().optional(),
  isGift: z.boolean().default(false),
  giftBoxType: z.string().nullable().optional(),
  giftMessage: z.string().nullable().optional(),
  engravingText: z.string().nullable().optional(),
  items: z.array(itemSchema).min(1),
});

export async function POST(request: NextRequest) {
  if (!prisma) return NextResponse.json({ error: "DATABASE_URL is not configured" }, { status: 503 });
  const parsed = orderSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: z.prettifyError(parsed.error) }, { status: 400 });

  try {
    const order = await prisma.$transaction(async (tx) => {
      let subtotal = 0;
      const pricedItems: Array<{ productId: string; quantity: number; unitPrice: number; customConfigJson: object | undefined }> = [];
      for (const item of parsed.data.items) {
        if (!item.productId && item.customConfigJson) {
          const config = item.customConfigJson as Record<string, string>;
          const names = [config.material, config.beadCount, config.beadSize, config.tassel, config.engraving].filter(Boolean);
          const selected = await tx.builderOption.findMany({ where: { nameAr: { in: names } } });
          const optionsTotal = selected.reduce((sum, option) => sum + Number(option.priceSAR), 0);
          const unitPrice = 650 + optionsTotal;
          const category = await tx.category.upsert({ where:{slug:"custom-builder"}, update:{}, create:{nameAr:"سبحات مصممة",slug:"custom-builder",imageUrl:"/placeholder.svg"} });
          const product = await tx.product.upsert({ where:{sku:"WIQ-CUSTOM-BUILDER"}, update:{}, create:{sku:"WIQ-CUSTOM-BUILDER",nameAr:"سبحة مصممة",slug:"custom-rosary",descriptionAr:"سبحة مصممة عبر المصمم",material:"مخصص",beadCount:33,beadSize:"متنوع",beadCut:"مخصص",weightGrams:0,tasselType:"مخصص",basePriceSAR:unitPrice,stock:9999,categoryId:category.id,images:["/placeholder.svg"]} });
          subtotal += unitPrice * item.quantity;
          pricedItems.push({productId:product.id,quantity:item.quantity,unitPrice,customConfigJson:item.customConfigJson as object});
          continue;
        }
        if (!item.productId) throw new Error("PRODUCT_NOT_FOUND");
        const product = await tx.product.findUnique({ where: { id: item.productId } });
        if (!product) throw new Error("PRODUCT_NOT_FOUND");
        if (product.isUnique && product.stock !== 1) throw new Error("UNIQUE_SOLD");
        if (product.stock < item.quantity) throw new Error("OUT_OF_STOCK");

        const update = await tx.product.updateMany({
          where: { id: product.id, stock: product.isUnique ? 1 : { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });
        if (update.count !== 1) throw new Error("STOCK_CHANGED");
        subtotal += product.basePriceSAR * item.quantity;
        pricedItems.push({ productId: item.productId, quantity: item.quantity, unitPrice: product.basePriceSAR, customConfigJson: item.customConfigJson as object | undefined });
      }
      const shippingCost = 35;
      const giftFee = parsed.data.isGift ? 50 : 0;
      return tx.order.create({
        data: {
          orderNumber: `WIQ-${Date.now().toString().slice(-8)}-${Math.floor(Math.random() * 90 + 10)}`,
          customerName: parsed.data.customerName,
          customerPhone: parsed.data.customerPhone,
          country: parsed.data.country,
          city: parsed.data.city,
          address: parsed.data.address,
          currency: parsed.data.currency,
          subtotal,
          shippingCost,
          giftFee,
          totalAmount: subtotal + shippingCost + giftFee,
          paymentMethod: parsed.data.paymentMethod,
          receiptUrl: parsed.data.receiptUrl,
          isGift: parsed.data.isGift,
          giftBoxType: parsed.data.giftBoxType,
          giftMessage: parsed.data.giftMessage,
          engravingText: parsed.data.engravingText,
          items: { create: pricedItems.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            customConfigJson: item.customConfigJson,
          })) },
        },
      });
    });
    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "ORDER_FAILED";
    const status = ["UNIQUE_SOLD","OUT_OF_STOCK","STOCK_CHANGED"].includes(message) ? 409 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
