import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatPrice(amount) {
  const num = Number(amount);
  if (Number.isNaN(num)) return "₦0";
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(num);
}

export function generateRefNo() {
  const digits = Math.floor(1000 + Math.random() * 9000);
  return `PM-${digits}`;
}

/**
 * Formats any Nigerian or international phone input into +234********** format
 * e.g. "08031234567" -> "+2348031234567"
 */
export function formatSellerWhatsapp(rawNumber) {
  if (!rawNumber) return "+2348000000000";
  const digits = String(rawNumber).replace(/\D/g, "");
  if (!digits) return "+2348000000000";
  if (digits.startsWith("234") && digits.length >= 13) {
    return `+${digits}`;
  }
  if (digits.startsWith("0") && digits.length === 11) {
    return `+234${digits.slice(1)}`;
  }
  if (digits.length === 10) {
    return `+234${digits}`;
  }
  return digits.startsWith("+") ? digits : `+${digits}`;
}

export function maskWhatsappNumber(rawNumber) {
  const formatted = formatSellerWhatsapp(rawNumber);
  if (formatted.length < 10) return formatted;
  return `${formatted.slice(0, 7)}****${formatted.slice(-3)}`;
}

export function buildWhatsappMessage({ productName }) {
  const listingTitle = productName || "your listing";
  return `Hi, I am interested in purchasing ${listingTitle}`;
}

/**
 * Normalizes a phone number into bare wa.me digits format:
 * e.g. "08031234567" -> "2348031234567"
 *      "+2348031234567" -> "2348031234567"
 *      "0803 123 4567" -> "2348031234567"
 */
export function formatWhatsappWaMeNumber(rawNumber) {
  const digits = String(rawNumber || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("2340")) {
    return `234${digits.slice(4)}`;
  }
  if (digits.startsWith("234")) {
    return digits;
  }
  if (digits.startsWith("0")) {
    return `234${digits.slice(1)}`;
  }
  return `234${digits}`;
}

/**
 * Builds the direct WhatsApp DM redirect link:
 * https://wa.me/234XXXXXXXXXX?text=Hi%2C%20I%20am%20interested%20in%20purchasing%20...
 */
export function buildWhatsappLink({ whatsapp, productName }) {
  const waDigits = formatWhatsappWaMeNumber(whatsapp);
  if (!waDigits) return "";
  if (productName) {
    const message = buildWhatsappMessage({ productName });
    return `https://wa.me/${waDigits}?text=${encodeURIComponent(message)}`;
  }
  return `https://wa.me/${waDigits}`;
}

export function formatDate(dateString) {
  if (!dateString) return "Recently";
  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(dateString));
  } catch {
    return "Recently";
  }
}

export function getCurrentYearMonth() {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export const DEFAULT_CATEGORIES = [
  {
    id: "cat-food",
    name: "Food & Snacks",
    description: "Fresh campus pastries, parfait, lunch bowls, and study snacks.",
    icon: "Utensils",
    item_count: 16,
  },
  {
    id: "cat-fashion",
    name: "Fashion",
    description: "Tailored lab coats, clinical scrubs, ward shoes, and student apparel.",
    icon: "Shirt",
    item_count: 21,
  },
  {
    id: "cat-study",
    name: "Study",
    description: "Pharmacopoeia, Rang & Dale, clinical handbooks, and calculators.",
    icon: "BookOpen",
    item_count: 24,
  },
  {
    id: "cat-textbooks",
    name: "Textbooks & Manuals",
    description: "Pharmacopoeia, Rang & Dale, clinical handbooks, and past questions.",
    icon: "BookOpen",
    item_count: 24,
  },
  {
    id: "cat-equipment",
    name: "Clinical Equipment",
    description: "Sphygmomanometers, stethoscopes, thermometers, and dispensing balances.",
    icon: "Activity",
    item_count: 15,
  },
  {
    id: "cat-lab-coats",
    name: "Lab Coats & Scrubs",
    description: "Clean white coats, dissecting kits, safety goggles, and ward wear.",
    icon: "Stethoscope",
    item_count: 18,
  },
];

export const SAMPLE_PRODUCTS = [
  {
    id: "sample-prod-food-1",
    name: "Greek Yogurt Parfait & Meatpie Box",
    business_name: "Nectar & Crumb Kitchen",
    description:
      "Chilled 500ml layered Greek yogurt parfait with granola plus two freshly baked flaky meatpies. Daily pickup at Pharmacy Common Room.",
    price: 3500,
    category: "Food & Snacks",
    condition: "New",
    image_url:
      "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=900&q=80",
    ref_no: "PM-1042",
    seller: "Nectar & Crumb Kitchen",
    seller_id: "usr_seller_1",
    whatsapp: "+2348034521980",
    rating: 5.0,
    seller_status: "verified",
    status: "approved",
    created_date: "2026-11-15T08:30:00Z",
  },
  {
    id: "sample-prod-fashion-1",
    name: "Tailored Clinical Scrubs & Dispensing Coat Set",
    business_name: "MedStyle Atelier",
    description:
      "Breathable two-piece burgundy clinical scrubs and crisp white heavy-cotton lab coat. Custom sizing available for 300L–500L students.",
    price: 12500,
    category: "Fashion",
    condition: "New",
    image_url:
      "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=900&q=80",
    ref_no: "PM-2088",
    seller: "MedStyle Atelier",
    seller_id: "usr_seller_2",
    whatsapp: "+2348091123400",
    rating: 4.9,
    seller_status: "verified",
    status: "approved",
    created_date: "2026-11-15T07:45:00Z",
  },
  {
    id: "sample-prod-1",
    name: "Rang & Dale's Pharmacology (9th Edition)",
    business_name: "Chidinma Books & Past Qs",
    description:
      "Clean pages with minimal neat highlighting in chapters 1–4. Ideal for 300L and 400L pharmacology modules. Pickup outside the Faculty Library.",
    price: 14500,
    category: "Study Materials",
    condition: "Like New",
    image_url:
      "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=900&q=80",
    ref_no: "PM-4102",
    seller: "Chidinma Okafor (500L)",
    seller_id: "usr_seller_1",
    whatsapp: "+2348034567890",
    rating: 4.9,
    seller_status: "verified",
    status: "approved",
    created_date: "2026-11-14T10:00:00Z",
  },
  {
    id: "sample-prod-beauty-1",
    name: "Organic Shea Glow & Lip Care Kit",
    business_name: "GlowRx Skincare Studio",
    description:
      "Formulated by final-year pharmaceutics students: unrefined whipped shea butter, vitamin E serum, and hydrating lip balm.",
    price: 5500,
    category: "Beauty",
    condition: "New",
    image_url:
      "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80",
    ref_no: "PM-3109",
    seller: "GlowRx Skincare Studio",
    seller_id: "usr_seller_1",
    whatsapp: "+2348034521980",
    rating: 5.0,
    seller_status: "verified",
    status: "approved",
    created_date: "2026-11-14T09:15:00Z",
  },
  {
    id: "sample-prod-2",
    name: "Littmann Classic III Clinical Stethoscope",
    business_name: "Ibrahim Clinical Gear",
    description:
      "Burgundy tube finish with original spare ear tips and box. Used for one clinical posting rotation. Inspected and sanitised.",
    price: 42000,
    category: "Clinical Equipment",
    condition: "Like New",
    image_url:
      "https://images.unsplash.com/photo-1584982751601-97dcc096659c?auto=format&fit=crop&w=900&q=80",
    ref_no: "PM-3819",
    seller: "Ibrahim Musa (500L)",
    seller_id: "usr_seller_2",
    whatsapp: "+2348062345678",
    rating: 5.0,
    seller_status: "verified",
    status: "approved",
    created_date: "2026-11-13T14:30:00Z",
  },
  {
    id: "sample-prod-3",
    name: "Tailored Heavy-Cotton Dispensing Lab Coat (Size M)",
    description:
      "Crisp white 100% cotton laboratory coat with reinforced cuffs and breast pocket. Freshly laundered and pressed.",
    price: 6500,
    category: "Lab Coats & Scrubs",
    condition: "New",
    image_url:
      "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=900&q=80",
    ref_no: "PM-2940",
    seller: "Amaka Eze (400L)",
    seller_id: "seller-amaka",
    whatsapp: "+2348123456789",
    rating: 4.8,
    seller_status: "verified",
    status: "approved",
    created_date: "2026-11-12T09:15:00Z",
  },
  {
    id: "sample-prod-4",
    name: "British National Formulary (BNF 84) Reference Copy",
    description:
      "Essential clinical pharmacy ward reference. Spine and cover are intact with zero torn pages. Available at Clinical Pharmacy foyer.",
    price: 9000,
    category: "Textbooks & Manuals",
    condition: "Good",
    image_url:
      "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=900&q=80",
    ref_no: "PM-5120",
    seller: "Dr. Tunde Adeleke",
    seller_id: "seller-tunde",
    whatsapp: "+2348098765432",
    rating: 5.0,
    seller_status: "verified",
    status: "approved",
    created_date: "2026-11-12T16:40:00Z",
  },
  {
    id: "sample-prod-5",
    name: "Casio fx-991EX ClassWiz Scientific Calculator",
    description:
      "Solar + battery dual-powered non-programmable calculator approved for biostatistics and pharmaceutical analysis exams.",
    price: 11500,
    category: "Study Electronics",
    condition: "Like New",
    image_url:
      "https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=900&q=80",
    ref_no: "PM-6044",
    seller: "Sadiq Lawal (300L)",
    seller_id: "seller-sadiq",
    whatsapp: "+2347039876543",
    rating: 4.7,
    seller_status: "unverified",
    status: "approved",
    created_date: "2026-11-13T11:20:00Z",
  },
  {
    id: "sample-prod-6",
    name: "Rechargeable LED Study Desk Lamp + USB Port",
    description:
      "Three colour temperatures with 8-hour backup battery for night reading during hostel power outages.",
    price: 7500,
    category: "Hostel Essentials",
    condition: "Good",
    image_url:
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80",
    ref_no: "PM-7731",
    seller: "Kemi Balogun (400L)",
    seller_id: "seller-kemi",
    whatsapp: "+2348051122334",
    rating: 4.9,
    seller_status: "verified",
    status: "approved",
    created_date: "2026-11-14T08:00:00Z",
  },
];

export const DEFAULT_TESTIMONIALS = [
  {
    id: "test-1",
    name: "Chidinma Okafor",
    role: "500L Pharmacy Student",
    quote:
      "Passed on my 300-level pharmaceutics textbooks and dispensing coat in two days. Meeting a junior colleague right outside the faculty library made everything effortless.",
  },
  {
    id: "test-2",
    name: "Dr. Tunde Adeleke",
    role: "Lecturer, Clinical Pharmacy",
    quote:
      "A calm, well-organised noticeboard for our faculty. Students find affordable reference editions without the noise of general classifieds.",
  },
  {
    id: "test-3",
    name: "Ibrahim Musa",
    role: "300L Pharmacology Student",
    quote:
      "The Verified Seller badge gave me confidence when picking up a Littmann stethoscope before clinical postings started.",
  },
];

export const CONDITION_OPTIONS = ["New", "Like New", "Good", "Fair"];
