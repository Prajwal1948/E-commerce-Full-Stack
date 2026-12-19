import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function daysAgo(days: number, hourOffset = 12): Date {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hourOffset, Math.floor(Math.random() * 59), 0, 0);
  return d;
}

function futureDays(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

const CATEGORY_DATA = [
  {
    name: "Electronics",
    slug: "electronics",
    description: "Flagship audio, smart wearables, laptops, and desk tech.",
    image:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Fashion",
    slug: "fashion",
    description: "Tailored essentials, outerwear, sneakers, and luxury accessories.",
    image:
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Home",
    slug: "home",
    description: "Minimalist furniture, lighting, ceramics, and smart living.",
    image:
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Beauty",
    slug: "beauty",
    description: "Clean skincare serums, botanical fragrances, and grooming rituals.",
    image:
      "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Sports",
    slug: "sports",
    description: "Performance gear, yoga essentials, running shoes, and hydration.",
    image:
      "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Books",
    slug: "books",
    description: "Design monographs, engineering classics, fiction, and journals.",
    image:
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Toys",
    slug: "toys",
    description: "STEM building kits, wooden classics, and creative playsets.",
    image:
      "https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Grocery",
    slug: "grocery",
    description: "Artisanal coffee, ceremonial matcha, organic honey, and pantry staples.",
    image:
      "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80",
  },
];

// Curated Unsplash image pools per category so every product has 3-4 authentic photos
const CATEGORY_IMAGES: Record<string, string[]> = {
  electronics: [
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80",
  ],
  fashion: [
    "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80",
  ],
  home: [
    "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=900&q=80",
  ],
  beauty: [
    "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=900&q=80",
  ],
  sports: [
    "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=80",
  ],
  books: [
    "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=900&q=80",
  ],
  toys: [
    "https://images.unsplash.com/photo-1587654780291-39c9404d746b?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1558060370-d644479cb6f7?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1532330393533-443990a51d10?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1558877385-81a1c7e67d72?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1560859251-d563a49c5e4a?auto=format&fit=crop&w=900&q=80",
  ],
  grocery: [
    "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1563822249366-3efb23b8e0c9?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1606312619070-d48b4c652a52?auto=format&fit=crop&w=900&q=80",
  ],
};

interface SeedProductSpec {
  name: string;
  slug: string;
  brand: string;
  categorySlug: string;
  priceInr: number; // in rupees, converted to paise
  compareAtInr?: number;
  stock: number;
  isFeatured?: boolean;
  isTrending?: boolean;
  isDealOfDay?: boolean;
  description: string;
  specs: Record<string, string>;
  colors: string[];
  sizes: string[];
}

const PRODUCTS_DATA: SeedProductSpec[] = [
  // ELECTRONICS (8)
  {
    name: "Aether Studio ANC Wireless Headphones",
    slug: "aether-studio-anc-wireless-headphones",
    brand: "AetherAudio",
    categorySlug: "electronics",
    priceInr: 14999,
    compareAtInr: 19999,
    stock: 34,
    isFeatured: true,
    isTrending: true,
    isDealOfDay: true,
    description:
      "Reference-grade hybrid active noise cancellation with 40mm beryllium drivers, 45-hour battery life, and plush memory foam earcups crafted for all-day studio sessions.",
    specs: {
      Driver: "40mm Beryllium Dynamic",
      Battery: "45 Hours (ANC On)",
      Connectivity: "Bluetooth 5.4 + USB-C Lossless",
      Weight: "254g",
    },
    colors: ["Obsidian Black", "Champagne Silver", "Midnight Navy"],
    sizes: ["Standard"],
  },
  {
    name: "Chronos Horizon AMOLED Smartwatch",
    slug: "chronos-horizon-amoled-smartwatch",
    brand: "Chronos",
    categorySlug: "electronics",
    priceInr: 18499,
    compareAtInr: 22999,
    stock: 22,
    isFeatured: true,
    isTrending: true,
    description:
      "Sapphire crystal 1.43-inch LTPO AMOLED display housed in grade-5 titanium with dual-frequency GPS, ECG sensors, and 10-day endurance.",
    specs: {
      Display: "1.43-inch LTPO AMOLED 1000 nits",
      Case: "46mm Grade-5 Titanium",
      WaterResistance: "5 ATM / 50m",
      Battery: "10 Days",
    },
    colors: ["Titanium Grey", "Matte Black"],
    sizes: ["42mm", "46mm"],
  },
  {
    name: "Lumix Pro Mirrorless Camera Kit",
    slug: "lumix-pro-mirrorless-camera-kit",
    brand: "OptiCore",
    categorySlug: "electronics",
    priceInr: 74990,
    compareAtInr: 84990,
    stock: 4, // Low stock alert demo
    isFeatured: true,
    description:
      "24.2MP full-frame sensor with 5-axis in-body stabilization, 4K60 10-bit internal recording, and a weather-sealed 28-70mm f/2.8 kit lens.",
    specs: {
      Sensor: "24.2MP Full-Frame CMOS",
      Video: "4K 60fps 10-bit 4:2:2",
      Stabilization: "5-Axis 7.5-Stop IBIS",
      Mount: "L-Mount",
    },
    colors: ["Graphite Black"],
    sizes: ["Body + 28-70mm"],
  },
  {
    name: "KeyCraft Mechanical 75% Gasket Keyboard",
    slug: "keycraft-mechanical-75-gasket-keyboard",
    brand: "KeyCraft",
    categorySlug: "electronics",
    priceInr: 8999,
    compareAtInr: 11499,
    stock: 41,
    isTrending: true,
    isDealOfDay: true,
    description:
      "CNC-machined aluminum wireless mechanical keyboard featuring hot-swappable tactile switches, PBT double-shot keycaps, and tri-mode connectivity.",
    specs: {
      Layout: "75% Compact (84 Keys)",
      Mounting: "Poron Gasket Mount",
      Switches: "Hot-Swappable Tactile",
      Battery: "4000mAh Rechargeable",
    },
    colors: ["Slate Carbon", "Retro Ivory"],
    sizes: ["75%"],
  },
  {
    name: "ZenBook Air 14 OLED Ultrabook",
    slug: "zenbook-air-14-oled-ultrabook",
    brand: "NovaTech",
    categorySlug: "electronics",
    priceInr: 89990,
    compareAtInr: 99990,
    stock: 11,
    isFeatured: true,
    description:
      "Featherweight 1.1kg aerospace-alloy laptop with a 2.8K 120Hz OLED display, 16GB LPDDR5X RAM, 1TB PCIe 4.0 SSD, and Thunderbolt 4.",
    specs: {
      Display: "14-inch 2.8K 120Hz OLED",
      Memory: "16GB LPDDR5X",
      Storage: "1TB NVMe Gen4 SSD",
      Weight: "1.12 kg",
    },
    colors: ["Space Silver", "Ink Blue"],
    sizes: ["16GB / 1TB"],
  },
  {
    name: "Pulse Portable 360 Spatial Speaker",
    slug: "pulse-portable-360-spatial-speaker",
    brand: "AetherAudio",
    categorySlug: "electronics",
    priceInr: 6499,
    compareAtInr: 7999,
    stock: 52,
    isTrending: true,
    description:
      "IP67 waterproof portable speaker delivering rich 360-degree acoustic dispersion, passive bass radiators, and 24-hour party playback.",
    specs: {
      Output: "30W RMS Dual Driver",
      Rating: "IP67 Dust & Waterproof",
      Battery: "24 Hours",
      Charging: "USB-C PD Fast Charge",
    },
    colors: ["Charcoal", "Terracotta", "Sage"],
    sizes: ["Standard"],
  },
  {
    name: "VoltEdge 140W GaN 4-Port Charger",
    slug: "voltedge-140w-gan-4-port-charger",
    brand: "VoltEdge",
    categorySlug: "electronics",
    priceInr: 3999,
    compareAtInr: 4999,
    stock: 68,
    description:
      "Compact GaN-III power adapter capable of fast-charging two laptops and two mobile devices simultaneously with real-time thermal protection.",
    specs: {
      MaxOutput: "140W PD 3.1",
      Ports: "3x USB-C + 1x USB-A",
      Technology: "GaN III",
      Plug: "Foldable India/US Adapter",
    },
    colors: ["Matte Black", "Frost White"],
    sizes: ["140W"],
  },
  {
    name: "Orbit MagSafe 3-in-1 Aluminum Dock",
    slug: "orbit-magsafe-3-in-1-aluminum-dock",
    brand: "VoltEdge",
    categorySlug: "electronics",
    priceInr: 5499,
    compareAtInr: 6999,
    stock: 3, // Low stock
    description:
      "Weighted anodized aluminum Qi2 charging stand powering your phone at 15W, earbuds, and smartwatch simultaneously with zero cable clutter.",
    specs: {
      Standard: "Qi2 15W Magnetic",
      Material: "CNC Anodized Aluminum",
      Input: "30W USB-C Included",
    },
    colors: ["Space Grey", "Silver"],
    sizes: ["Standard"],
  },

  // FASHION (8)
  {
    name: "AeroStride Carbon Knit Running Sneakers",
    slug: "aerostride-carbon-knit-running-sneakers",
    brand: "Veloce",
    categorySlug: "fashion",
    priceInr: 7999,
    compareAtInr: 9999,
    stock: 38,
    isFeatured: true,
    isTrending: true,
    isDealOfDay: true,
    description:
      "Engineered breathable fly-knit upper paired with nitrogen-infused midsole foam for effortless energy return on city runs and daily commutes.",
    specs: {
      Upper: "Recycled Breathable Fly-Knit",
      Midsole: "Dual-Density Nitrogen Foam",
      Drop: "8mm",
      Outsole: "High-Abrasion Carbon Rubber",
    },
    colors: ["Crimson Pulse", "Cloud White", "Obsidian"],
    sizes: ["UK 7", "UK 8", "UK 9", "UK 10"],
  },
  {
    name: "Atelier Full-Grain Leather Moto Jacket",
    slug: "atelier-full-grain-leather-moto-jacket",
    brand: "Maison Noir",
    categorySlug: "fashion",
    priceInr: 16999,
    compareAtInr: 21999,
    stock: 14,
    isFeatured: true,
    description:
      "Supple vegetable-tanned lambskin jacket with brushed gunmetal YKK zippers, satin cupro lining, and a tailored modern silhouette.",
    specs: {
      Material: "100% Vegetable-Tanned Lambskin",
      Lining: "Breathable Bemberg Cupro",
      Hardware: "Gunmetal YKK Excella",
    },
    colors: ["Jet Black", "Espresso Brown"],
    sizes: ["S", "M", "L", "XL"],
  },
  {
    name: "Supima Heavyweight Essential Tee",
    slug: "supima-heavyweight-essential-tee",
    brand: "Kora Basics",
    categorySlug: "fashion",
    priceInr: 1499,
    compareAtInr: 1999,
    stock: 120,
    isTrending: true,
    description:
      "240 GSM combed Supima cotton t-shirt pre-shrunk and enzyme-washed for an ultra-soft drape that holds its collar shape wash after wash.",
    specs: {
      Fabric: "100% Extra-Long Staple Supima Cotton",
      Weight: "240 GSM",
      Fit: "Relaxed Tailored",
    },
    colors: ["Off White", "Charcoal", "Olive Moss", "Navy"],
    sizes: ["S", "M", "L", "XL"],
  },
  {
    name: "Nordic Wool Double-Breasted Overcoat",
    slug: "nordic-wool-double-breasted-overcoat",
    brand: "Maison Noir",
    categorySlug: "fashion",
    priceInr: 12999,
    compareAtInr: 16499,
    stock: 19,
    description:
      "Structured Italian virgin-wool blend overcoat featuring notch lapels, horn buttons, and internal passport pocket for effortless winter layering.",
    specs: {
      Composition: "80% Virgin Wool, 20% Cashmere",
      Buttons: "Natural Horn",
      Care: "Dry Clean Only",
    },
    colors: ["Camel", "Charcoal Melange"],
    sizes: ["S", "M", "L", "XL"],
  },
  {
    name: "Sienna Structured Leather Crossbody Tote",
    slug: "sienna-structured-leather-crossbody-tote",
    brand: "Verona",
    categorySlug: "fashion",
    priceInr: 8499,
    compareAtInr: 10999,
    stock: 25,
    isFeatured: true,
    description:
      "Minimalist pebble-grain calfskin tote with detachable crossbody strap, padded 13-inch tablet sleeve, and gold-toned brass clasps.",
    specs: {
      Dimensions: "32cm x 24cm x 12cm",
      Material: "Pebble-Grain Calfskin",
      Strap: "Adjustable & Detachable",
    },
    colors: ["Cognac Tan", "Onyx Black", "Sandstone"],
    sizes: ["One Size"],
  },
  {
    name: "Solstice Polarized Acetate Sunglasses",
    slug: "solstice-polarized-acetate-sunglasses",
    brand: "Verona",
    categorySlug: "fashion",
    priceInr: 3499,
    compareAtInr: 4499,
    stock: 46,
    description:
      "Hand-polished Mazzucchelli cellulose acetate frames fitted with CR-39 polarized UV400 lenses and five-barrel stainless hinges.",
    specs: {
      Frame: "Mazzucchelli Bio-Acetate",
      Lens: "Polarized UV400 CR-39",
      Hinges: "5-Barrel Stainless Steel",
    },
    colors: ["Havana Tortoise", "Gloss Black"],
    sizes: ["50mm"],
  },
  {
    name: "Geneva Minimalist Sapphire Dress Watch",
    slug: "geneva-minimalist-sapphire-dress-watch",
    brand: "Chronos",
    categorySlug: "fashion",
    priceInr: 11499,
    compareAtInr: 14999,
    stock: 16,
    description:
      "Ultra-slim 7mm 316L stainless steel dress watch powered by Swiss quartz movement with anti-reflective sapphire crystal and quick-release Italian leather strap.",
    specs: {
      CaseDiameter: "40mm (7mm Slim)",
      Crystal: "Sapphire Anti-Reflective",
      Movement: "Swiss Ronda Quartz",
    },
    colors: ["Silver / Black Strap", "Rose Gold / Brown Strap"],
    sizes: ["40mm"],
  },
  {
    name: "CloudFleece Organic Zip Hoodie",
    slug: "cloudfleece-organic-zip-hoodie",
    brand: "Kora Basics",
    categorySlug: "fashion",
    priceInr: 2999,
    compareAtInr: 3799,
    stock: 64,
    description:
      "420 GSM brushed organic French terry hoodie with double-lined hood, dropped shoulders, and matte tonal metal zipper.",
    specs: {
      Fabric: "100% Organic Cotton Terry",
      Weight: "420 GSM",
      Origin: "GOTS Certified",
    },
    colors: ["Heather Ash", "Forest Green", "Midnight"],
    sizes: ["S", "M", "L", "XL"],
  },

  // HOME (8)
  {
    name: "Lumina Brass Architect Desk Lamp",
    slug: "lumina-brass-architect-desk-lamp",
    brand: "HavenCraft",
    categorySlug: "home",
    priceInr: 4999,
    compareAtInr: 6499,
    stock: 29,
    isFeatured: true,
    isDealOfDay: true,
    description:
      "Stepless dimming warm-to-daylight LED task lamp with solid brushed-brass articulated arms and a weighted marble base.",
    specs: {
      Brightness: "800 Lumens CRI 95+",
      ColorTemp: "2700K - 5000K Stepless",
      Material: "Brushed Brass & Carrara Marble",
    },
    colors: ["Brushed Brass", "Matte Black"],
    sizes: ["Standard"],
  },
  {
    name: "Oslo Boucle Curved Lounge Sofa",
    slug: "oslo-boucle-curved-lounge-sofa",
    brand: "NordicNest",
    categorySlug: "home",
    priceInr: 45999,
    compareAtInr: 54999,
    stock: 4, // Low stock
    isFeatured: true,
    description:
      "Sculptural 3-seater modern sofa upholstered in stain-resistant Belgian boucle fabric over a kiln-dried solid ash wood frame.",
    specs: {
      Width: "215 cm",
      Frame: "Kiln-Dried Solid Ash",
      Upholstery: "Martindale 50,000+ Boucle",
    },
    colors: ["Chalk Ivory", "Warm Oat"],
    sizes: ["3-Seater"],
  },
  {
    name: "Kyoto Walnut Accent Armchair",
    slug: "kyoto-walnut-accent-armchair",
    brand: "NordicNest",
    categorySlug: "home",
    priceInr: 18999,
    compareAtInr: 23999,
    stock: 13,
    isTrending: true,
    description:
      "Mid-century inspired reading chair featuring steam-bent American walnut armrests and high-resilience linen cushions.",
    specs: {
      Wood: "American Black Walnut",
      Cushion: "High-Resilience Foam + Linen",
      Dimensions: "72cm x 78cm x 76cm",
    },
    colors: ["Walnut / Oatmeal", "Walnut / Sage"],
    sizes: ["Standard"],
  },
  {
    name: "Halo Frosted Glass Pendant Light",
    slug: "halo-frosted-glass-pendant-light",
    brand: "HavenCraft",
    categorySlug: "home",
    priceInr: 6299,
    compareAtInr: 7999,
    stock: 31,
    description:
      "Mouth-blown opal glass globe suspended from an adjustable braided silk cord, casting soft ambient glow over dining tables.",
    specs: {
      Diameter: "30 cm",
      Bulb: "E27 Warm LED Included",
      CordLength: "1.5m Adjustable",
    },
    colors: ["Opal / Brass", "Opal / Matte Black"],
    sizes: ["30cm"],
  },
  {
    name: "Serene 400TC Egyptian Cotton Bedding Set",
    slug: "serene-400tc-egyptian-cotton-bedding-set",
    brand: "HavenCraft",
    categorySlug: "home",
    priceInr: 5999,
    compareAtInr: 7499,
    stock: 44,
    description:
      "Silky sateen-weave 400 thread-count long-staple Egyptian cotton duvet cover and pillow sham set engineered for cool, breathable sleep.",
    specs: {
      Material: "100% Egyptian Cotton Sateen",
      ThreadCount: "400 TC",
      Includes: "1 Duvet Cover + 2 Pillow Shams",
    },
    colors: ["Crisp White", "Eucalyptus", "Slate"],
    sizes: ["Queen", "King"],
  },
  {
    name: "Terra Hand-Thrown Ceramic Vase Trio",
    slug: "terra-hand-thrown-ceramic-vase-trio",
    brand: "Atelier Clay",
    categorySlug: "home",
    priceInr: 2799,
    compareAtInr: 3499,
    stock: 49,
    description:
      "Set of three matte-glazed stoneware vessels crafted by studio potters, watertight for fresh botanicals or minimalist shelf styling.",
    specs: {
      Material: "High-Fired Stoneware",
      SetCount: "3 Pieces (14cm, 20cm, 26cm)",
      Finish: "Matte Speckled Glaze",
    },
    colors: ["Sandstone", "Charcoal"],
    sizes: ["Set of 3"],
  },
  {
    name: "Breeze Smart HEPA Air Purifier",
    slug: "breeze-smart-hepa-air-purifier",
    brand: "NovaTech",
    categorySlug: "home",
    priceInr: 11999,
    compareAtInr: 14999,
    stock: 27,
    isTrending: true,
    description:
      "Whisper-quiet 22dB sleep mode air purifier with medical-grade H13 True HEPA + activated carbon filtration covering up to 500 sq. ft.",
    specs: {
      Coverage: "500 sq. ft.",
      Filter: "360° H13 True HEPA + Carbon",
      CADR: "380 m³/h",
    },
    colors: ["Pure White", "Silver Mist"],
    sizes: ["Standard"],
  },
  {
    name: "Nordic Linen Blackout Curtain Pair",
    slug: "nordic-linen-blackout-curtain-pair",
    brand: "NordicNest",
    categorySlug: "home",
    priceInr: 3499,
    compareAtInr: 4499,
    stock: 56,
    description:
      "Triple-weave textured flax-linen blend drapes blocking 95% of sunlight and insulating rooms against summer heat.",
    specs: {
      Dimensions: "2 Panels x 135cm x 240cm",
      LightBlock: "95% Thermal Blackout",
      Header: "Hidden Back Tab + Rod Pocket",
    },
    colors: ["Natural Flax", "Dove Grey"],
    sizes: ["7 ft", "9 ft"],
  },

  // BEAUTY (8)
  {
    name: "Botanica Vitamin C 15% Radiance Serum",
    slug: "botanica-vitamin-c-15-radiance-serum",
    brand: "Botanica",
    categorySlug: "beauty",
    priceInr: 1899,
    compareAtInr: 2499,
    stock: 74,
    isFeatured: true,
    isTrending: true,
    description:
      "Stabilized L-ascorbic acid blended with ferulic acid and vitamin E to visibly brighten dull skin, fade dark spots, and boost collagen.",
    specs: {
      Volume: "30 ml",
      Actives: "15% L-Ascorbic + 0.5% Ferulic Acid",
      SkinType: "All Skin Types",
    },
    colors: ["30ml Glass Dropper"],
    sizes: ["30ml", "50ml"],
  },
  {
    name: "HydraDew Barrier Ceramide Moisturizer",
    slug: "hydradew-barrier-ceramide-moisturizer",
    brand: "Botanica",
    categorySlug: "beauty",
    priceInr: 1499,
    compareAtInr: 1899,
    stock: 82,
    description:
      "Fragrance-free whipped gel-cream packed with 5 bio-identical ceramides, squalane, and hyaluronic acid for 72-hour barrier hydration.",
    specs: {
      Volume: "50 ml",
      KeyIngredients: "Ceramides NP/AP/EOP, Squalane",
      Finish: "Dewy Non-Greasy",
    },
    colors: ["Unscented"],
    sizes: ["50ml"],
  },
  {
    name: "Velvet Rose Niacinamide Toning Essence",
    slug: "velvet-rose-niacinamide-toning-essence",
    brand: "LuxePure",
    categorySlug: "beauty",
    priceInr: 1299,
    compareAtInr: 1599,
    stock: 61,
    description:
      "Alcohol-free soothing essence with 5% niacinamide and Damask rose hydrosol to refine pores and calm redness instantly.",
    specs: {
      Volume: "150 ml",
      Actives: "5% Niacinamide + Rose Hydrosol",
      Vegan: "Yes, Cruelty-Free",
    },
    colors: ["Standard"],
    sizes: ["150ml"],
  },
  {
    name: "Santal & Cedarwood Eau de Parfum",
    slug: "santal-cedarwood-eau-de-parfum",
    brand: "Atelier Scent",
    categorySlug: "beauty",
    priceInr: 5499,
    compareAtInr: 6999,
    stock: 23,
    isFeatured: true,
    isDealOfDay: true,
    description:
      "Warm unisex woody fragrance opening with cardamom and violet leaf, settling into creamy Australian sandalwood, cedar, and amber.",
    specs: {
      Concentration: "Eau de Parfum (22% Oil)",
      Notes: "Cardamom, Sandalwood, Cedar, Amber",
      Volume: "50 ml",
    },
    colors: ["50ml Flacon"],
    sizes: ["50ml", "100ml"],
  },
  {
    name: "SilkMatte Mineral Lip & Cheek Tint",
    slug: "silkmatte-mineral-lip-cheek-tint",
    brand: "LuxePure",
    categorySlug: "beauty",
    priceInr: 999,
    compareAtInr: 1299,
    stock: 95,
    description:
      "Weightless buildable velvet tint infused with jojoba oil and shea butter for a soft-focus flush that never dries out lips.",
    specs: {
      Weight: "6 g",
      Finish: "Soft Velvet Matte",
      Formula: "Clean Mineral Pigments",
    },
    colors: ["Terracotta Rose", "Berry Fig", "Peachy Nude"],
    sizes: ["6g"],
  },
  {
    name: "Bakuchiol Overnight Renewal Facial Oil",
    slug: "bakuchiol-overnight-renewal-facial-oil",
    brand: "Botanica",
    categorySlug: "beauty",
    priceInr: 2199,
    compareAtInr: 2799,
    stock: 37,
    description:
      "Gentle plant-based retinol alternative cold-pressed with rosehip seed oil and blue tansy to smooth fine lines overnight without irritation.",
    specs: {
      Volume: "30 ml",
      Actives: "2% Bakuchiol + Rosehip Oil",
      PregnancySafe: "Yes",
    },
    colors: ["Amber Glass"],
    sizes: ["30ml"],
  },
  {
    name: "SolarShield Invisible SPF 50+ Fluid",
    slug: "solarshield-invisible-spf-50-fluid",
    brand: "LuxePure",
    categorySlug: "beauty",
    priceInr: 899,
    compareAtInr: 1149,
    stock: 110,
    isTrending: true,
    description:
      "Zero white-cast broad-spectrum PA++++ sunscreen fluid that layers seamlessly under makeup with soothing centella asiatica.",
    specs: {
      Protection: "SPF 50+ PA++++",
      Volume: "50 ml",
      Finish: "Natural Satin",
    },
    colors: ["Transparent"],
    sizes: ["50ml"],
  },
  {
    name: "Jade Gua Sha & Rose Quartz Roller Set",
    slug: "jade-gua-sha-rose-quartz-roller-set",
    brand: "Atelier Scent",
    categorySlug: "beauty",
    priceInr: 1599,
    compareAtInr: 1999,
    stock: 42,
    description:
      "Hand-carved natural nephrite jade sculpting tool paired with a cooling dual-ended facial roller in a velvet travel pouch.",
    specs: {
      Material: "100% Natural Nephrite Jade",
      Includes: "Gua Sha + Dual Roller + Pouch",
    },
    colors: ["Emerald Jade", "Rose Quartz"],
    sizes: ["Set"],
  },

  // SPORTS (8)
  {
    name: "HexCore Adjustable Cast Iron Dumbbell Set",
    slug: "hexcore-adjustable-cast-iron-dumbbell-set",
    brand: "ApexFit",
    categorySlug: "sports",
    priceInr: 6999,
    compareAtInr: 8999,
    stock: 26,
    isFeatured: true,
    description:
      "Space-saving dial-adjustable dumbbell pair ranging from 2.5kg to 24kg per hand with knurled chrome handles and anti-roll hex plates.",
    specs: {
      WeightRange: "2.5 kg – 24 kg (Pair)",
      Increments: "12 Weight Settings",
      Handle: "Anti-Slip Knurled Steel",
    },
    colors: ["Matte Black"],
    sizes: ["24kg Pair"],
  },
  {
    name: "ZenGrip 6mm Natural Cork Yoga Mat",
    slug: "zengrip-6mm-natural-cork-yoga-mat",
    brand: "ZenFlow",
    categorySlug: "sports",
    priceInr: 3299,
    compareAtInr: 4199,
    stock: 58,
    isTrending: true,
    description:
      "Antimicrobial Portuguese cork surface bonded to high-density natural tree rubber for unbeatable wet-grip during hot yoga flows.",
    specs: {
      Dimensions: "183cm x 66cm x 6mm",
      Material: "Portuguese Cork + Natural Rubber",
      Includes: "Cotton Carry Strap",
    },
    colors: ["Natural Cork"],
    sizes: ["6mm"],
  },
  {
    name: "Titan Fabric Glute & Strength Resistance Bands",
    slug: "titan-fabric-glute-strength-resistance-bands",
    brand: "ApexFit",
    categorySlug: "sports",
    priceInr: 1299,
    compareAtInr: 1699,
    stock: 88,
    description:
      "Set of 3 non-slip woven cotton-latex bands (Light, Medium, Heavy) engineered never to roll, pinch, or snap during lower-body training.",
    specs: {
      Levels: "Light (10kg), Medium (18kg), Heavy (27kg)",
      Material: "Woven Cotton + Natural Latex",
    },
    colors: ["Charcoal Trio", "Pastel Trio"],
    sizes: ["Set of 3"],
  },
  {
    name: "VeloPro Carbon-Composite Road Helmet",
    slug: "velopro-carbon-composite-road-helmet",
    brand: "Veloce",
    categorySlug: "sports",
    priceInr: 5999,
    compareAtInr: 7499,
    stock: 18,
    description:
      "Wind-tunnel sculpted cycling helmet featuring MIPS rotational impact protection, 22 cooling vents, and a magnetic Fidlock buckle.",
    specs: {
      Safety: "MIPS Brain Protection System",
      Weight: "235g",
      Vents: "22 Aero Channels",
    },
    colors: ["Matte White", "Stealth Black", "Volt Yellow"],
    sizes: ["M (55-58cm)", "L (59-61cm)"],
  },
  {
    name: "DeepPulse Brushless Percussion Massage Gun",
    slug: "deeppulse-brushless-percussion-massage-gun",
    brand: "ApexFit",
    categorySlug: "sports",
    priceInr: 4499,
    compareAtInr: 5999,
    stock: 33,
    isDealOfDay: true,
    description:
      "Whisper-quiet 45dB percussion massager with 12mm amplitude, 5 speed levels up to 3200 RPM, and 6 interchangeable recovery heads.",
    specs: {
      Amplitude: "12mm Deep Tissue",
      Battery: "6 Hours USB-C",
      Noise: "< 45 dB",
    },
    colors: ["Gunmetal", "Midnight Blue"],
    sizes: ["Pro Kit"],
  },
  {
    name: "Glacier Vacuum-Insulated 1L Sport Flask",
    slug: "glacier-vacuum-insulated-1l-sport-flask",
    brand: "ZenFlow",
    categorySlug: "sports",
    priceInr: 1199,
    compareAtInr: 1499,
    stock: 135,
    description:
      "18/8 food-grade stainless steel triple-walled bottle keeping water ice-cold for 36 hours or piping hot for 18 hours.",
    specs: {
      Capacity: "1000 ml",
      Material: "18/8 Stainless Steel BPA-Free",
      Insulation: "Copper-Lined Triple Wall",
    },
    colors: ["Alpine Black", "Ocean Teal", "Coral"],
    sizes: ["1 Liter"],
  },
  {
    name: "SpeedBall Bearing Aluminum Jump Rope",
    slug: "speedball-bearing-aluminum-jump-rope",
    brand: "ApexFit",
    categorySlug: "sports",
    priceInr: 899,
    compareAtInr: 1199,
    stock: 72,
    description:
      "Dual-360° ball-bearing CNC aluminum handles with kink-free coated steel cables for effortless double-unders and HIIT cardio.",
    specs: {
      CableLength: "3m Adjustable",
      Bearings: "Dual 360° Sealed Steel",
      Handles: "Knurled Aircraft Aluminum",
    },
    colors: ["Black / Red", "Silver"],
    sizes: ["Adjustable"],
  },
  {
    name: "TrailBlazer 25L Waterproof Hydration Pack",
    slug: "trailblazer-25l-waterproof-hydration-pack",
    brand: "Veloce",
    categorySlug: "sports",
    priceInr: 3999,
    compareAtInr: 4999,
    stock: 21,
    description:
      "Ultralight ripstop nylon trail backpack featuring a 2L BPA-free hydration bladder sleeve, breathable mesh harness, and rain cover.",
    specs: {
      Capacity: "25 Liters",
      Material: "210D Ripstop Nylon",
      Weight: "580g",
    },
    colors: ["Olive / Charcoal", "Slate Blue"],
    sizes: ["25L"],
  },

  // BOOKS (8)
  {
    name: "Systems Design & Scalable Architecture",
    slug: "systems-design-scalable-architecture",
    brand: "TechPress",
    categorySlug: "books",
    priceInr: 1299,
    compareAtInr: 1699,
    stock: 48,
    isFeatured: true,
    isTrending: true,
    description:
      "Comprehensive visual guide to distributed databases, caching topologies, event-driven microservices, and high-throughput fault tolerance.",
    specs: {
      Format: "Hardcover (512 Pages)",
      Language: "English",
      Edition: "2026 Revised Edition",
    },
    colors: ["Hardcover"],
    sizes: ["Standard"],
  },
  {
    name: "Principles of Timeless Industrial Design",
    slug: "principles-of-timeless-industrial-design",
    brand: "Monolith Press",
    categorySlug: "books",
    priceInr: 2499,
    compareAtInr: 2999,
    stock: 22,
    isFeatured: true,
    description:
      "Large-format clothbound monograph celebrating minimalist form, ergonomics, and iconic product engineering across seven decades.",
    specs: {
      Format: "Coffee Table Hardcover (320 Pages)",
      Paper: "150 GSM Archival Matte",
    },
    colors: ["Clothbound"],
    sizes: ["Large Format"],
  },
  {
    name: "The Pragmatic TypeScript Craft",
    slug: "the-pragmatic-typescript-craft",
    brand: "TechPress",
    categorySlug: "books",
    priceInr: 999,
    compareAtInr: 1299,
    stock: 63,
    description:
      "Master type-level programming, zero-runtime abstractions, and resilient full-stack patterns for modern production web applications.",
    specs: {
      Format: "Paperback (380 Pages)",
      ISBN: "978-1-9500-4412-8",
    },
    colors: ["Paperback"],
    sizes: ["Standard"],
  },
  {
    name: "Quiet Horizons: Collected Essays",
    slug: "quiet-horizons-collected-essays",
    brand: "Veridian Books",
    categorySlug: "books",
    priceInr: 599,
    compareAtInr: 799,
    stock: 90,
    description:
      "Reflective essays on slow living, urban architecture, and creative focus in an always-connected world.",
    specs: {
      Format: "Hardcover (224 Pages)",
      Binding: "Smyth-Sewn",
    },
    colors: ["Hardcover"],
    sizes: ["Standard"],
  },
  {
    name: "Nordic Kitchen: Seasonal Home Cooking",
    slug: "nordic-kitchen-seasonal-home-cooking",
    brand: "Monolith Press",
    categorySlug: "books",
    priceInr: 1799,
    compareAtInr: 2199,
    stock: 34,
    description:
      "85 wholesome weeknight and weekend recipes celebrating fermented pantry staples, sourdough bakes, and seasonal vegetables.",
    specs: {
      Format: "Hardcover (288 Pages)",
      Photography: "Full-Color Plates",
    },
    colors: ["Hardcover"],
    sizes: ["Standard"],
  },
  {
    name: "Dot-Grid Archival Linen Studio Journal",
    slug: "dot-grid-archival-linen-studio-journal",
    brand: "Monolith Press",
    categorySlug: "books",
    priceInr: 699,
    compareAtInr: 899,
    stock: 115,
    description:
      "Lay-flat 120 GSM fountain-pen friendly ivory paper bound in woven bookcloth with two ribbon bookmarks.",
    specs: {
      Pages: "192 Numbered Dot-Grid Pages",
      Paper: "120 GSM Acid-Free",
      Size: "A5",
    },
    colors: ["Slate Grey", "Forest", "Sand"],
    sizes: ["A5"],
  },
  {
    name: "Starlight Cartography: Sci-Fi Anthology",
    slug: "starlight-cartography-sci-fi-anthology",
    brand: "Veridian Books",
    categorySlug: "books",
    priceInr: 749,
    compareAtInr: 999,
    stock: 51,
    description:
      "Twelve Hugo-nominated short stories exploring orbital habitats, deep-time linguistics, and first-contact diplomacy.",
    specs: {
      Format: "Trade Paperback (410 Pages)",
    },
    colors: ["Paperback"],
    sizes: ["Standard"],
  },
  {
    name: "Mindful Habits & Deep Work Playbook",
    slug: "mindful-habits-deep-work-playbook",
    brand: "Veridian Books",
    categorySlug: "books",
    priceInr: 549,
    compareAtInr: 699,
    stock: 79,
    description:
      "Actionable frameworks for building sustainable creative routines, eliminating distraction loops, and shipping meaningful work.",
    specs: {
      Format: "Paperback (260 Pages)",
    },
    colors: ["Paperback"],
    sizes: ["Standard"],
  },

  // TOYS (8)
  {
    name: "MechaLab 650-Piece Programmable STEM Rover",
    slug: "mechalab-650-piece-programmable-stem-rover",
    brand: "MechaLab",
    categorySlug: "toys",
    priceInr: 4999,
    compareAtInr: 6299,
    stock: 28,
    isFeatured: true,
    isTrending: true,
    description:
      "Hands-on robotics kit with ultrasonic obstacle sensors, dual gearmotors, and visual block coding via tablet or desktop.",
    specs: {
      Pieces: "650 ABS Technic Elements",
      AgeGroup: "8+ Years",
      Power: "Rechargeable Li-Ion Module",
    },
    colors: ["Mars Orange / Grey"],
    sizes: ["650 Pieces"],
  },
  {
    name: "TimberCraft Montessori Wooden Arch Stacker",
    slug: "timbercraft-montessori-wooden-arch-stacker",
    brand: "TimberCraft",
    categorySlug: "toys",
    priceInr: 1499,
    compareAtInr: 1899,
    stock: 54,
    description:
      "Hand-sanded beechwood 10-piece rainbow stacker finished in water-based non-toxic matte stains for open-ended imaginative play.",
    specs: {
      Material: "FSC-Certified Beechwood",
      Finish: "Non-Toxic Water-Based Dye",
      AgeGroup: "18 Months+",
    },
    colors: ["Earth Tones", "Nordic Pastel"],
    sizes: ["10-Piece"],
  },
  {
    name: "MagTile 100-Piece Clear Magnetic Builders",
    slug: "magtile-100-piece-clear-magnetic-builders",
    brand: "MechaLab",
    categorySlug: "toys",
    priceInr: 3499,
    compareAtInr: 4499,
    stock: 36,
    isDealOfDay: true,
    description:
      "Ultrasonically welded translucent geometric tiles with strong encapsulated neodymium magnets for towering castles and 3D geometry.",
    specs: {
      Pieces: "100 Magnetic Tiles",
      Safety: "BPA-Free Food-Grade ABS",
      AgeGroup: "3+ Years",
    },
    colors: ["Prism Clear"],
    sizes: ["100 Pieces"],
  },
  {
    name: "GrandTour 60-Piece Wooden Railway Set",
    slug: "grandtour-60-piece-wooden-railway-set",
    brand: "TimberCraft",
    categorySlug: "toys",
    priceInr: 2899,
    compareAtInr: 3599,
    stock: 19,
    description:
      "Classic solid-maple train track loop featuring suspension bridge, magnetic locomotive cars, station house, and pine trees.",
    specs: {
      Pieces: "60 Track & Scenery Pieces",
      Compatibility: "Universal Wooden Track Standard",
    },
    colors: ["Classic Maple"],
    sizes: ["60 Pieces"],
  },
  {
    name: "AstroQuest 1000-Piece Nebula Jigsaw Puzzle",
    slug: "astroquest-1000-piece-nebula-jigsaw-puzzle",
    brand: "PlayWorks",
    categorySlug: "toys",
    priceInr: 899,
    compareAtInr: 1199,
    stock: 66,
    description:
      "Zero-glare linen-finish precision-cut puzzle depicting deep-space Webb telescope imagery on sturdy recycled greyboard.",
    specs: {
      Pieces: "1000 Precision-Cut",
      FinishedSize: "70cm x 50cm",
    },
    colors: ["Carina Nebula"],
    sizes: ["1000 Pieces"],
  },
  {
    name: "CuddleCloud Organic Cotton Plush Bear",
    slug: "cuddlecloud-organic-cotton-plush-bear",
    brand: "TimberCraft",
    categorySlug: "toys",
    priceInr: 1199,
    compareAtInr: 1499,
    stock: 47,
    description:
      "Heirloom-quality soft knit organic cotton teddy stuffed with hypoallergenic recycled fiberfill and embroidered facial features.",
    specs: {
      Height: "34 cm",
      Material: "100% Organic Cotton Knit",
      Care: "Machine Washable Cold",
    },
    colors: ["Warm Caramel", "Cream"],
    sizes: ["34cm"],
  },
  {
    name: "Strategia Artisan Walnut Chess & Checkers",
    slug: "strategia-artisan-walnut-chess-checkers",
    brand: "PlayWorks",
    categorySlug: "toys",
    priceInr: 3299,
    compareAtInr: 4199,
    stock: 15,
    description:
      "Folding inlaid walnut and maple tournament board with weighted felted Staunton chessmen and velvet storage compartments.",
    specs: {
      BoardSize: "40cm x 40cm Folding",
      Material: "Walnut & Maple Inlay",
    },
    colors: ["Walnut / Maple"],
    sizes: ["16-inch"],
  },
  {
    name: "SolarBot 12-in-1 Hydraulic & Solar Kit",
    slug: "solarbot-12-in-1-hydraulic-solar-kit",
    brand: "MechaLab",
    categorySlug: "toys",
    priceInr: 1799,
    compareAtInr: 2299,
    stock: 4, // Low stock
    description:
      "Battery-free science kit powered directly by sunlight or water pressure to construct 12 articulated walking and rolling robots.",
    specs: {
      Builds: "12 Distinct Models",
      Power: "Solar Panel (No Batteries)",
      AgeGroup: "9+ Years",
    },
    colors: ["Green / White"],
    sizes: ["Standard"],
  },

  // GROCERY (8)
  {
    name: "Chikmagalur Single-Estate Arabica Coffee",
    slug: "chikmagalur-single-estate-arabica-coffee",
    brand: "RoastCraft",
    categorySlug: "grocery",
    priceInr: 649,
    compareAtInr: 799,
    stock: 94,
    isFeatured: true,
    isTrending: true,
    description:
      "100% shade-grown single-estate medium roast beans with tasting notes of dark chocolate, roasted hazelnut, and caramel.",
    specs: {
      Weight: "250 g",
      Roast: "Medium (Whole Bean / Pour-Over)",
      Origin: "Chikmagalur, Karnataka (1350m)",
    },
    colors: ["Whole Bean", "Pour-Over Grind", "Espresso Grind"],
    sizes: ["250g", "500g"],
  },
  {
    name: "Uji Ceremonial Grade Organic Matcha Tin",
    slug: "uji-ceremonial-grade-organic-matcha-tin",
    brand: "Verdant Leaf",
    categorySlug: "grocery",
    priceInr: 1499,
    compareAtInr: 1899,
    stock: 43,
    isFeatured: true,
    description:
      "First-harvest shade-grown stone-milled green tea powder from Uji, Kyoto delivering vibrant emerald crema and calm umami sweetness.",
    specs: {
      Weight: "50 g Nitrogen-Sealed Tin",
      Grade: "First-Harvest Ceremonial",
      Origin: "Uji, Kyoto, Japan",
    },
    colors: ["50g Tin"],
    sizes: ["50g"],
  },
  {
    name: "Himalayan Raw Wildflower Multiflora Honey",
    slug: "himalayan-raw-wildflower-multiflora-honey",
    brand: "PureHarvest",
    categorySlug: "grocery",
    priceInr: 549,
    compareAtInr: 699,
    stock: 78,
    description:
      "Unheated, unfiltered raw forest honey ethically harvested from high-altitude Himalayan blossoms preserving natural enzymes and pollen.",
    specs: {
      Weight: "500 g Glass Jar",
      Processing: "100% Raw & Unpasteurized",
      Origin: "Uttarakhand Foothills",
    },
    colors: ["500g Jar"],
    sizes: ["500g", "1kg"],
  },
  {
    name: "Cold-Pressed Extra Virgin Olive Oil (500ml)",
    slug: "cold-pressed-extra-virgin-olive-oil-500ml",
    brand: "PureHarvest",
    categorySlug: "grocery",
    priceInr: 1199,
    compareAtInr: 1499,
    stock: 52,
    description:
      "Early-harvest Mediterranean Picual olive oil with bright peppery finish and high polyphenol antioxidants in a UV-protective dark bottle.",
    specs: {
      Volume: "500 ml",
      Acidity: "< 0.25%",
      Extraction: "First Cold Press (< 24°C)",
    },
    colors: ["500ml Bottle"],
    sizes: ["500ml"],
  },
  {
    name: "72% Single-Origin Cacao Artisanal Dark Bar",
    slug: "72-single-origin-cacao-artisanal-dark-bar",
    brand: "RoastCraft",
    categorySlug: "grocery",
    priceInr: 399,
    compareAtInr: 499,
    stock: 130,
    isTrending: true,
    description:
      "Bean-to-bar craft dark chocolate stone-ground for 48 hours with organic coconut blossom sugar and flaky sea salt.",
    specs: {
      Weight: "80 g",
      Cacao: "72% Idukki Single Origin",
      Vegan: "Yes, Refined Sugar-Free",
    },
    colors: ["Sea Salt", "Roasted Almond"],
    sizes: ["80g"],
  },
  {
    name: "Kashmiri Mongra Saffron Threads (2g)",
    slug: "kashmiri-mongra-saffron-threads-2g",
    brand: "PureHarvest",
    categorySlug: "grocery",
    priceInr: 999,
    compareAtInr: 1299,
    stock: 38,
    description:
      "ISO Grade A1 Pampore crimson stigmas bursting with crocin aroma for biryanis, desserts, and soothing saffron infusions.",
    specs: {
      Weight: "2 g Airtight Jar",
      Grade: "ISO 3632 Grade A1 Mongra",
      Origin: "Pampore, Kashmir",
    },
    colors: ["2g Jar"],
    sizes: ["2g"],
  },
  {
    name: "Roasted Almond & Chia Crunch Nut Butter",
    slug: "roasted-almond-chia-crunch-nut-butter",
    brand: "PureHarvest",
    categorySlug: "grocery",
    priceInr: 599,
    compareAtInr: 749,
    stock: 64,
    description:
      "Slow-roasted California almonds stone-milled with toasted chia and flax seeds—zero palm oil, zero refined sugar.",
    specs: {
      Weight: "340 g",
      Protein: "7g per 32g Serving",
      Ingredients: "Almonds, Chia, Flax, Sea Salt",
    },
    colors: ["Crunchy", "Smooth"],
    sizes: ["340g"],
  },
  {
    name: "Darjeeling First Flush Whole-Leaf Black Tea",
    slug: "darjeeling-first-flush-whole-leaf-black-tea",
    brand: "Verdant Leaf",
    categorySlug: "grocery",
    priceInr: 799,
    compareAtInr: 999,
    stock: 47,
    description:
      "Delicate spring-picked loose tea leaves offering floral muscatel aroma and crisp golden liquor from high-elevation estates.",
    specs: {
      Weight: "100 g Loose Leaf Caddy",
      Flush: "Spring First Flush",
      Servings: "50+ Cups",
    },
    colors: ["100g Tin"],
    sizes: ["100g"],
  },
];

const CUSTOMER_PROFILES = [
  { name: "Aarav Sharma", email: "demo@shopora.com", city: "Bengaluru", state: "Karnataka", pin: "560001" },
  { name: "Priya Patel", email: "priya.patel@example.com", city: "Mumbai", state: "Maharashtra", pin: "400001" },
  { name: "Rohan Verma", email: "rohan.verma@example.com", city: "New Delhi", state: "Delhi", pin: "110001" },
  { name: "Ananya Iyer", email: "ananya.iyer@example.com", city: "Chennai", state: "Tamil Nadu", pin: "600001" },
  { name: "Vikram Malhotra", email: "vikram.m@example.com", city: "Pune", state: "Maharashtra", pin: "411001" },
  { name: "Meera Nair", email: "meera.nair@example.com", city: "Kochi", state: "Kerala", pin: "682001" },
  { name: "Kabir Singhania", email: "kabir.s@example.com", city: "Hyderabad", state: "Telangana", pin: "500001" },
  { name: "Diya Chatterjee", email: "diya.c@example.com", city: "Kolkata", state: "West Bengal", pin: "700001" },
  { name: "Arjun Reddy", email: "arjun.reddy@example.com", city: "Hyderabad", state: "Telangana", pin: "500032" },
  { name: "Sneha Kulkarni", email: "sneha.k@example.com", city: "Bengaluru", state: "Karnataka", pin: "560038" },
];

const REVIEW_TEMPLATES = [
  {
    rating: 5,
    title: "Exceeded every expectation",
    comment:
      "Build quality feels genuinely flagship. Packaging arrived crisp and ahead of schedule, and daily performance has been rock-solid.",
  },
  {
    rating: 5,
    title: "Worth every rupee",
    comment:
      "Thoughtful materials and attention to detail. I compared three competing brands before ordering from Shopora and this wins hands down.",
  },
  {
    rating: 4,
    title: "Great quality, fast delivery",
    comment:
      "Works smoothly out of the box and matches the photos accurately. Minor room for improvement on the included manual, otherwise fantastic.",
  },
  {
    rating: 5,
    title: "Instant favorite in our home",
    comment:
      "Bought one for myself and immediately ordered a second as a gift. The finish and ergonomics are top notch.",
  },
  {
    rating: 4,
    title: "Solid craftsmanship",
    comment:
      "Very happy with the value at this price tier. Looks sleek and performs reliably every day.",
  },
  {
    rating: 3,
    title: "Good overall, slightly pricey",
    comment:
      "The product itself is well-made and reliable, though shipping took an extra day during the weekend rush.",
  },
  {
    rating: 5,
    title: "Superb finish and reliable support",
    comment:
      "Had a quick sizing question before purchasing and got great clarity. Fits and functions like a dream.",
  },
];

async function main() {
  console.log("Cleaning existing database records...");
  await prisma.reviewHelpful.deleteMany();
  await prisma.review.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.wishlist.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.address.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.newsletterSubscriber.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();

  console.log("Creating admin & 10 demo customers...");
  const adminPassword = await bcrypt.hash("Admin@123", 10);
  const customerPassword = await bcrypt.hash("Customer@123", 10);

  await prisma.user.create({
    data: {
      name: "Shopora Admin",
      email: "admin@shopora.com",
      passwordHash: adminPassword,
      role: "ADMIN",
      emailVerified: new Date(),
      createdAt: daysAgo(360),
    },
  });

  const customers: Array<{ id: string; name: string; email: string; city: string; state: string; pin: string }> = [];
  for (let i = 0; i < CUSTOMER_PROFILES.length; i++) {
    const profile = CUSTOMER_PROFILES[i];
    const user = await prisma.user.create({
      data: {
        name: profile.name,
        email: profile.email,
        passwordHash: customerPassword,
        role: "CUSTOMER",
        emailVerified: new Date(),
        createdAt: daysAgo(340 - i * 32),
        addresses: {
          create: {
            label: "Home",
            fullName: profile.name,
            phone: `+91 98${String(10000000 + i * 123456).slice(0, 8)}`,
            line1: `${14 + i * 7} Indiranagar Main Road`,
            line2: "Near Central Park",
            city: profile.city,
            state: profile.state,
            postalCode: profile.pin,
            country: "India",
            isDefault: true,
          },
        },
      },
    });
    customers.push({
      id: user.id,
      name: profile.name,
      email: profile.email,
      city: profile.city,
      state: profile.state,
      pin: profile.pin,
    });
  }

  console.log("Creating 8 categories...");
  const categoryMap = new Map<string, string>();
  for (const cat of CATEGORY_DATA) {
    const created = await prisma.category.create({ data: cat });
    categoryMap.set(cat.slug, created.id);
  }

  console.log("Creating 64 products with images & variants...");
  const createdProducts: Array<{
    id: string;
    name: string;
    slug: string;
    price: number;
    image: string;
    variants: Array<{ id: string; name: string; priceDelta: number }>;
  }> = [];

  for (let i = 0; i < PRODUCTS_DATA.length; i++) {
    const p = PRODUCTS_DATA[i];
    const categoryId = categoryMap.get(p.categorySlug)!;
    const pool = CATEGORY_IMAGES[p.categorySlug];
    const imgStart = i % pool.length;
    const images = [0, 1, 2, 3].map((offset) => ({
      url: pool[(imgStart + offset) % pool.length],
      alt: `${p.name} view ${offset + 1}`,
      sortOrder: offset,
    }));

    const variantInputs: Array<{
      name: string;
      sku: string;
      color: string;
      size: string;
      priceDelta: number;
      stock: number;
    }> = [];

    p.colors.slice(0, 2).forEach((color, cIdx) => {
      p.sizes.slice(0, 2).forEach((size, sIdx) => {
        variantInputs.push({
          name: `${color} / ${size}`,
          sku: `SHP-${p.categorySlug.slice(0, 3).toUpperCase()}-${i + 1}-${cIdx}${sIdx}`,
          color,
          size,
          priceDelta: sIdx * 20000, // slight delta for larger size
          stock: Math.max(1, Math.floor(p.stock / 2)),
        });
      });
    });

    const created = await prisma.product.create({
      data: {
        name: p.name,
        slug: p.slug,
        description: p.description,
        specs: JSON.stringify(p.specs),
        brand: p.brand,
        price: p.priceInr * 100,
        compareAtPrice: p.compareAtInr ? p.compareAtInr * 100 : null,
        currency: "INR",
        stock: p.stock,
        isPublished: true,
        isFeatured: Boolean(p.isFeatured),
        isTrending: Boolean(p.isTrending),
        isDealOfDay: Boolean(p.isDealOfDay),
        dealEndsAt: p.isDealOfDay ? futureDays(2) : null,
        categoryId,
        createdAt: daysAgo(Math.max(1, 180 - i * 2)),
        images: { create: images },
        variants: { create: variantInputs },
      },
      include: {
        images: { orderBy: { sortOrder: "asc" } },
        variants: true,
      },
    });

    createdProducts.push({
      id: created.id,
      name: created.name,
      slug: created.slug,
      price: created.price,
      image: created.images[0]?.url ?? images[0].url,
      variants: created.variants.map((v) => ({
        id: v.id,
        name: v.name,
        priceDelta: v.priceDelta,
      })),
    });
  }

  console.log("Creating coupons...");
  await prisma.coupon.createMany({
    data: [
      {
        code: "WELCOME10",
        description: "10% off your first order (up to ₹1,500)",
        discountType: "PERCENT",
        discountValue: 10,
        minOrderAmount: 50000,
        maxDiscount: 150000,
        isActive: true,
        expiresAt: futureDays(365),
      },
      {
        code: "SHOPORA20",
        description: "20% off orders above ₹2,000 (up to ₹2,000)",
        discountType: "PERCENT",
        discountValue: 20,
        minOrderAmount: 200000,
        maxDiscount: 200000,
        isActive: true,
        expiresAt: futureDays(180),
      },
      {
        code: "FLAT500",
        description: "Flat ₹500 off on orders above ₹3,000",
        discountType: "FIXED",
        discountValue: 50000,
        minOrderAmount: 300000,
        isActive: true,
        expiresAt: futureDays(90),
      },
      {
        code: "EXPIRED50",
        description: "Expired seasonal offer",
        discountType: "PERCENT",
        discountValue: 50,
        minOrderAmount: 0,
        isActive: false,
        expiresAt: daysAgo(15),
      },
    ],
  });

  console.log("Creating 320 historical orders across the last 12 months...");
  const statuses = ["DELIVERED", "DELIVERED", "DELIVERED", "SHIPPED", "PAID", "PENDING", "CANCELLED"];
  const productSalesMap = new Map<string, number>();
  const purchasedPairs = new Set<string>(); // `${userId}:${productId}`

  for (let i = 0; i < 320; i++) {
    const customer = customers[i % customers.length];
    // Distribute orders across last 365 days with heavier volume in recent months
    const spreadDays = i < 90 ? i % 30 : i < 200 ? 30 + (i % 120) : 150 + ((i * 3) % 210);
    const createdAt = daysAgo(spreadDays, (i * 3) % 24);
    const status = spreadDays < 4 ? statuses[i % statuses.length] : statuses[i % 5]; // older orders mostly completed
    const paymentMethod = i % 5 === 0 ? "COD" : "STRIPE";
    const paymentStatus =
      status === "CANCELLED"
        ? "REFUNDED"
        : status === "PENDING" && paymentMethod === "STRIPE"
          ? "PENDING"
          : "PAID";

    const itemCount = (i % 3) + 1;
    let subtotal = 0;
    const orderItemsData: Array<{
      productId: string;
      variantId: string | null;
      productName: string;
      productSlug: string;
      productImage: string;
      variantLabel: string | null;
      unitPrice: number;
      quantity: number;
      totalPrice: number;
    }> = [];

    for (let j = 0; j < itemCount; j++) {
      const prod = createdProducts[(i * 7 + j * 13) % createdProducts.length];
      const variant = prod.variants[0] ?? null;
      const unitPrice = prod.price + (variant?.priceDelta ?? 0);
      const quantity = ((i + j) % 2) + 1;
      const totalPrice = unitPrice * quantity;
      subtotal += totalPrice;

      orderItemsData.push({
        productId: prod.id,
        variantId: variant?.id ?? null,
        productName: prod.name,
        productSlug: prod.slug,
        productImage: prod.image,
        variantLabel: variant?.name ?? null,
        unitPrice,
        quantity,
        totalPrice,
      });

      if (status !== "CANCELLED") {
        productSalesMap.set(prod.id, (productSalesMap.get(prod.id) ?? 0) + quantity);
        purchasedPairs.add(`${customer.id}:${prod.id}`);
      }
    }

    const discount = i % 4 === 0 ? Math.round(subtotal * 0.1) : 0;
    const taxable = Math.max(0, subtotal - discount);
    const tax = Math.round(taxable * 0.18);
    const shippingCost = taxable >= 199900 ? 0 : 9900;
    const total = taxable + tax + shippingCost;

    const orderNumber = `SHP-2026-${String(1001 + i).padStart(4, "0")}`;
    await prisma.order.create({
      data: {
        orderNumber,
        userId: customer.id,
        status,
        paymentMethod,
        paymentStatus,
        currency: "INR",
        subtotal,
        discount,
        tax,
        shippingCost,
        total,
        couponCode: discount > 0 ? "WELCOME10" : null,
        shippingMethod: i % 3 === 0 ? "EXPRESS" : "STANDARD",
        shippingAddress: JSON.stringify({
          fullName: customer.name,
          phone: "+91 9810000001",
          line1: "42 Indiranagar Main Road",
          city: customer.city,
          state: customer.state,
          postalCode: customer.pin,
          country: "India",
        }),
        trackingNumber: status === "SHIPPED" || status === "DELIVERED" ? `TRK${880000 + i}` : null,
        createdAt,
        updatedAt: createdAt,
        items: { create: orderItemsData },
        payment: {
          create: {
            provider: paymentMethod,
            providerSessionId: paymentMethod === "STRIPE" ? `cs_seed_${1001 + i}` : null,
            providerPaymentId: paymentStatus === "PAID" ? `pi_seed_${1001 + i}` : null,
            amount: total,
            currency: "INR",
            status: paymentStatus,
            createdAt,
          },
        },
      },
    });
  }

  console.log("Creating 240+ product reviews & updating aggregates...");
  const productRatingsMap = new Map<string, number[]>();
  const usedReviewKeys = new Set<string>();
  let reviewCountCreated = 0;

  // First ensure purchased pairs create verified reviews
  for (const pair of purchasedPairs) {
    if (reviewCountCreated >= 240) break;
    const [userId, productId] = pair.split(":");
    const key = `${productId}:${userId}`;
    if (usedReviewKeys.has(key)) continue;
    usedReviewKeys.add(key);

    const tmpl = REVIEW_TEMPLATES[reviewCountCreated % REVIEW_TEMPLATES.length];
    const helpfulCount = reviewCountCreated % 6;

    await prisma.review.create({
      data: {
        productId,
        userId,
        rating: tmpl.rating,
        title: tmpl.title,
        comment: tmpl.comment,
        isVerifiedPurchase: true,
        helpfulCount,
        createdAt: daysAgo(1 + (reviewCountCreated % 120)),
      },
    });

    const arr = productRatingsMap.get(productId) ?? [];
    arr.push(tmpl.rating);
    productRatingsMap.set(productId, arr);
    reviewCountCreated++;
  }

  // Top up to 245 reviews across products if needed
  for (let pIdx = 0; pIdx < createdProducts.length && reviewCountCreated < 245; pIdx++) {
    for (let cIdx = 0; cIdx < customers.length && reviewCountCreated < 245; cIdx++) {
      const productId = createdProducts[pIdx].id;
      const userId = customers[cIdx].id;
      const key = `${productId}:${userId}`;
      if (usedReviewKeys.has(key)) continue;
      usedReviewKeys.add(key);

      const tmpl = REVIEW_TEMPLATES[(pIdx + cIdx) % REVIEW_TEMPLATES.length];
      await prisma.review.create({
        data: {
          productId,
          userId,
          rating: tmpl.rating,
          title: tmpl.title,
          comment: tmpl.comment,
          isVerifiedPurchase: purchasedPairs.has(`${userId}:${productId}`),
          helpfulCount: (pIdx + cIdx) % 4,
          createdAt: daysAgo(2 + ((pIdx + cIdx) % 90)),
        },
      });
      const arr = productRatingsMap.get(productId) ?? [];
      arr.push(tmpl.rating);
      productRatingsMap.set(productId, arr);
      reviewCountCreated++;
    }
  }

  // Update ratingAvg, reviewCount, salesCount on every product
  for (const prod of createdProducts) {
    const ratings = productRatingsMap.get(prod.id) ?? [];
    const avg =
      ratings.length > 0
        ? Number((ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(2))
        : 4.5;
    await prisma.product.update({
      where: { id: prod.id },
      data: {
        ratingAvg: avg,
        reviewCount: ratings.length,
        salesCount: productSalesMap.get(prod.id) ?? 0,
      },
    });
  }

  // Seed wishlist items for demo customer
  const demoCustomer = customers[0];
  for (let i = 0; i < 4; i++) {
    await prisma.wishlist.create({
      data: {
        userId: demoCustomer.id,
        productId: createdProducts[i].id,
      },
    });
  }

  console.log(
    `Seed complete! Created 1 admin, ${customers.length} customers, ${CATEGORY_DATA.length} categories, ${createdProducts.length} products, 320 orders, ${reviewCountCreated} reviews.`
  );
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
