import { create } from "zustand";
import { persist } from "zustand/middleware";

export type GiftOptions = { isGift?: boolean; boxType?: string; message?: string; engraving?: string };
export type CartItem = {
  key: string;
  productId?: string;
  nameAr: string;
  image?: string;
  unitPrice: number;
  quantity: number;
  isUnique?: boolean;
  giftOptions?: GiftOptions;
  customConfigJson?: Record<string, unknown>;
};

type CartState = {
  items: CartItem[];
  isOpen: boolean;
  add: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => void;
  setOpen: (open: boolean) => void;
  increment: (key: string) => void;
  decrement: (key: string) => void;
  remove: (key: string) => void;
  clear: () => void;
  subtotal: () => number;
};

export const useCart = create<CartState>()(persist((set, get) => ({
  items: [],
  isOpen: false,
  add: (item) => set((state) => {
    const quantity = item.quantity ?? 1;
    const existing = state.items.find((row) => row.key === item.key);
    return { items: existing
      ? state.items.map((row) => row.key === item.key ? { ...row, quantity: row.quantity + quantity } : row)
      : [...state.items, { ...item, quantity }],
      isOpen: true,
    };
  }),
  setOpen: (open) => set({ isOpen: open }),
  increment: (key) => set((state) => ({ items: state.items.map((item) => item.key === key ? { ...item, quantity: item.quantity + 1 } : item) })),
  decrement: (key) => set((state) => ({ items: state.items.map((item) => item.key === key ? { ...item, quantity: Math.max(1, item.quantity - 1) } : item).filter((item) => item.quantity > 0) })),
  remove: (key) => set((state) => ({ items: state.items.filter((item) => item.key !== key) })),
  clear: () => set({ items: [], isOpen: false }),
  subtotal: () => get().items.reduce((total, item) => total + item.unitPrice * item.quantity, 0),
}), { name: "wiqar-cart" }));
