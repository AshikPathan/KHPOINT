"use client";
import { useEffect, useState } from "react";
import { track } from "@/lib/track";
import { useRouter } from "next/navigation";
import { CircleCheck, Heart, ImageOff, Minus, Phone, Plus, ShoppingCart, Truck, RotateCcw, ShieldCheck, Zap } from "lucide-react";
import { SocialIcon } from "@/components/SocialIcons";
import type { ProductT } from "@/lib/types";
import { bn, discountPercent, finalPrice, img, taka } from "@/lib/format";
import { useCart } from "@/lib/cart";
import { useToast } from "@/components/Toast";

const ICON = "h-4 w-4 shrink-0 min-[380px]:h-5 min-[380px]:w-5";

/** খুব ছোট ফোনে (৩৮০px-এর কম) ছোট লেখা, যাতে বাটনে এক লাইনে আঁটে */
function L({ long, short }: { long: string; short: string }) {
  return (
    <>
      <span className="max-[379px]:hidden">{long}</span>
      <span className="min-[380px]:hidden">{short}</span>
    </>
  );
}

/** বাংলাদেশি নম্বর WhatsApp লিংকের জন্য: 8801XXXXXXXXX */
function waNumber(v?: string) {
  const d = (v ?? "").replace(/\D/g, "");
  if (!d) return "";
  if (d.startsWith("880")) return d;
  if (d.startsWith("0")) return "88" + d;
  if (d.startsWith("1") && d.length === 10) return "880" + d;
  return d;
}

export function ProductDetail({ p, phone, whatsapp }: { p: ProductT; phone?: string; whatsapp?: string }) {
  const router = useRouter();
  const toast = useToast();
  const add = useCart((s) => s.add);
  const toggleWish = useCart((s) => s.toggleWish);
  const wished = useCart((s) => s.wishlist.includes(p._id));
  const [active, setActive] = useState(0);
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");
  const price = finalPrice(p);
  const off = discountPercent(p.price, p.salePrice);
  const out = p.stock <= 0;

  // সাইটের ঠিকানা (মেসেজে পণ্যের লিংক দিতে) — ব্রাউজারে লোড হওয়ার পর জানা যায়
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  // হোয়াটসঅ্যাপ ও কলের নম্বর (সাইট সেটিং থেকে) — না থাকলে বাটন দেখায় না
  const wa = waNumber(whatsapp) || waNumber(phone);
  const callNumber = (phone ?? "").replace(/[^\d+]/g, "");
  const waText = [
    "আসসালামু আলাইকুম, আমি এই পণ্যটি অর্ডার করতে চাই:",
    `পণ্য: ${p.name}`,
    `দাম: ${taka(price)}`,
    `পরিমাণ: ${bn(qty)}`,
    size && `সাইজ: ${size}`,
    color && `রং: ${color}`,
    origin && `লিংক: ${origin}/product/${p.slug}`,
  ]
    .filter(Boolean)
    .join("\n");
  const waLink = wa ? `https://wa.me/${wa}?text=${encodeURIComponent(waText)}` : "";
  // হোয়াটসঅ্যাপ/কলে চাপ দিলে Meta-তে "Contact" ইভেন্ট (GTM-এ generate_lead)
  const contact = () => track("Contact", { value: price * qty, items: [{ id: p._id, name: p.name, price, quantity: qty }] });

  useEffect(() => {
    track("ViewContent", { value: price, items: [{ id: p._id, name: p.name, price, quantity: 1 }] });
  }, [p._id, p.name, price]);

  function addToCart(): boolean {
    if (p.sizes.length && !size) return setError("সাইজ বেছে নিন"), false;
    if (p.colors.length && !color) return setError("রং বেছে নিন"), false;
    setError("");
    add({ productId: p._id, slug: p.slug, name: p.name, image: p.images[0]?.url ?? "", price, stock: p.stock, size, color }, qty);
    track("AddToCart", { value: price * qty, items: [{ id: p._id, name: p.name, price, quantity: qty }] });
    return true;
  }

  return (
    <div className="grid gap-8 rounded-2xl bg-white p-4 shadow-card md:grid-cols-2 md:p-8">
      <div>
        <div className="aspect-square overflow-hidden rounded-xl bg-[#F1F0EC]">
          {p.images[active]?.url ? (
            <img src={img(p.images[active].url, 900)} alt={p.images[active].alt || p.name} className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full items-center justify-center text-gray-300">
              <ImageOff className="h-16 w-16" />
            </span>
          )}
        </div>
        {p.images.length > 1 && (
          <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
            {p.images.map((im, i) => (
              <button
                key={i}
                onClick={() => setActive(i)}
                className={`h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 ${i === active ? "border-brand" : "border-transparent"}`}
              >
                <img src={img(im.url, 160)} alt={im.alt || p.name} className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <h1 className="font-serif text-2xl font-bold leading-snug text-gray-900 md:text-3xl">{p.name}</h1>
        {p.headline && <p className="mt-2 text-base font-medium text-brand-light md:text-lg">{p.headline}</p>}
        <div className="mt-4 flex items-center gap-3">
          <span className="text-3xl font-bold text-sale">{taka(price)}</span>
          {off > 0 && (
            <>
              <span className="text-lg text-gray-400 line-through">{taka(p.price)}</span>
              <span className="rounded-md bg-sale-soft px-2 py-0.5 text-sm font-bold text-sale">-{bn(off)}%</span>
            </>
          )}
        </div>
        <p className={`mt-2 text-sm font-medium ${out ? "text-red-600" : "text-emerald-700"}`}>
          {out ? "স্টক শেষ" : `স্টকে আছে (${bn(p.stock)}টি)`}
        </p>
        {p.shortDescription && <p className="mt-4 leading-relaxed text-gray-600">{p.shortDescription}</p>}
        {(p.benefits?.length ?? 0) > 0 && (
          <ul className="mt-4 space-y-2">
            {p.benefits!.slice(0, 4).map((b, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                {b}
              </li>
            ))}
          </ul>
        )}

        {p.sizes.length > 0 && (
          <div className="mt-6">
            <p className="mb-2 text-sm font-semibold">সাইজ</p>
            <div className="flex flex-wrap gap-2">
              {p.sizes.map((s) => (
                <button
                  key={s}
                  onClick={() => setSize(s)}
                  className={`min-w-12 rounded-lg border px-3 py-2 text-sm font-medium ${size === s ? "border-brand bg-brand text-white" : "border-gray-300 hover:border-brand"}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {p.colors.length > 0 && (
          <div className="mt-5">
            <p className="mb-2 text-sm font-semibold">রং</p>
            <div className="flex flex-wrap gap-2">
              {p.colors.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`rounded-lg border px-3 py-2 text-sm font-medium ${color === c ? "border-brand bg-brand text-white" : "border-gray-300 hover:border-brand"}`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center gap-3">
          <p className="text-sm font-semibold">পরিমাণ</p>
          <div className="flex items-center rounded-lg border border-gray-300">
            <button className="p-2.5" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="কমান">
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-10 text-center font-semibold">{bn(qty)}</span>
            <button className="p-2.5" onClick={() => setQty((q) => Math.min(p.stock || 1, q + 1))} aria-label="বাড়ান">
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <button
            onClick={() => toggleWish(p._id)}
            className={`ml-auto flex h-11 w-11 items-center justify-center rounded-lg border transition ${wished ? "border-sale/40 bg-sale-soft" : "border-gray-300 bg-white hover:border-brand"}`}
            aria-label={wished ? "উইশলিস্ট থেকে সরান" : "উইশলিস্টে রাখুন"}
            title={wished ? "উইশলিস্ট থেকে সরান" : "উইশলিস্টে রাখুন"}
          >
            <Heart className={`h-5 w-5 ${wished ? "fill-sale text-sale" : "text-gray-600"}`} />
          </button>
        </div>
        {error && <p className="mt-3 text-sm font-medium text-red-600">{error}</p>}

        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:gap-3">
          <button
            disabled={out}
            onClick={() => addToCart() && toast("কার্টে যোগ হয়েছে")}
            className="btn h-12 border-2 border-brand bg-white gap-1.5 whitespace-nowrap px-2 text-[13px] text-brand hover:bg-brand-soft min-[380px]:text-sm"
          >
            <ShoppingCart className={ICON} /> <L long="কার্টে যোগ করুন" short="কার্টে যোগ" />
          </button>
          <button
            disabled={out}
            onClick={() => addToCart() && router.push("/checkout")}
            className="btn h-12 bg-brand gap-1.5 whitespace-nowrap px-2 text-[13px] text-white shadow-sm hover:bg-brand-light min-[380px]:text-sm"
          >
            <Zap className={`${ICON} text-brand-lime`} /> এখনই কিনুন
          </button>
          {wa && (
            <a
              href={waLink}
              target="_blank"
              rel="noopener"
              onClick={contact}
              className={`btn h-12 bg-[#1F8F55] gap-1.5 whitespace-nowrap px-2 text-[13px] text-white shadow-sm hover:bg-[#187546] min-[380px]:text-sm ${callNumber ? "" : "col-span-2"}`}
            >
              <SocialIcon name="whatsapp" className={ICON} /> <L long="হোয়াটসঅ্যাপে অর্ডার" short="হোয়াটসঅ্যাপ" />
            </a>
          )}
          {callNumber && (
            <a
              href={`tel:${callNumber}`}
              onClick={contact}
              className={`btn h-12 border-2 border-brand-lime bg-brand-lime gap-1.5 whitespace-nowrap px-2 text-[13px] text-brand hover:border-brand/30 min-[380px]:text-sm ${wa ? "" : "col-span-2"}`}
            >
              <Phone className={ICON} /> <L long="কল করে অর্ডার" short="কল করুন" />
            </a>
          )}
        </div>

        <div className="mt-6 grid gap-3 rounded-xl bg-cream p-4 text-sm text-gray-700 sm:grid-cols-3">
          <span className="flex items-center gap-2"><Truck className="h-5 w-5 text-brand" /> সারা দেশে ডেলিভারি</span>
          <span className="flex items-center gap-2"><RotateCcw className="h-5 w-5 text-brand" /> সহজ রিটার্ন</span>
          <span className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-brand" /> নিরাপদ পেমেন্ট</span>
        </div>
        {p.sku && <p className="mt-4 text-xs text-gray-500">SKU: {p.sku}</p>}
      </div>
    </div>
  );
}
