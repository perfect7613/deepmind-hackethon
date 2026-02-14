export interface Category {
  id: string;
  nameEn: string;
  nameHi: string;
  icon: string;
}

export const CATEGORIES: Category[] = [
  { id: "painting", nameEn: "Painting", nameHi: "पेंटिंग", icon: "🎨" },
  { id: "plumbing", nameEn: "Plumbing", nameHi: "प्लंबिंग", icon: "🔧" },
  { id: "electrical", nameEn: "Electrical", nameHi: "इलेक्ट्रिकल", icon: "⚡" },
  { id: "carpentry", nameEn: "Carpentry", nameHi: "बढ़ईगिरी", icon: "🪚" },
  { id: "masonry", nameEn: "Masonry", nameHi: "राजमिस्त्री", icon: "🧱" },
  { id: "cleaning", nameEn: "Cleaning", nameHi: "सफ़ाई", icon: "🧹" },
  { id: "gardening", nameEn: "Gardening", nameHi: "बागवानी", icon: "🌱" },
  { id: "ac_repair", nameEn: "AC Repair", nameHi: "एसी मरम्मत", icon: "❄️" },
  { id: "welding", nameEn: "Welding", nameHi: "वेल्डिंग", icon: "🔥" },
  { id: "tiling", nameEn: "Tiling", nameHi: "टाइल्स", icon: "🪟" },
  { id: "roofing", nameEn: "Roofing", nameHi: "छत का काम", icon: "🏠" },
  { id: "pest_control", nameEn: "Pest Control", nameHi: "पेस्ट कंट्रोल", icon: "🐛" },
  { id: "moving", nameEn: "Moving/Labour", nameHi: "सामान ढुलाई", icon: "📦" },
  { id: "cooking", nameEn: "Cooking", nameHi: "खाना बनाना", icon: "🍳" },
  { id: "driving", nameEn: "Driving", nameHi: "ड्राइविंग", icon: "🚗" },
  { id: "tailoring", nameEn: "Tailoring", nameHi: "सिलाई", icon: "🧵" },
  { id: "other", nameEn: "Other", nameHi: "अन्य", icon: "🔨" },
];

export const CATEGORY_IDS = CATEGORIES.map((c) => c.id);

