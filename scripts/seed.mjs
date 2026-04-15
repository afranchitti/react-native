#!/usr/bin/env node
/**
 * Seed the MongoDB database with electronics products and categories.
 * Usage: npm run seed
 */
import { readFileSync } from "fs";
import { MongoClient } from "mongodb";

// Load .env manually (no dotenv dependency needed)
try {
  const env = readFileSync(".env", "utf8");
  for (const line of env.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq < 0) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (key && !process.env[key]) process.env[key] = val;
  }
} catch {}

const img = (id, w = 800) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

const categories = [
  {
    name: "Smartphones",
    slug: "smartphones",
    image: img("1511707171634-5f897ff02aa9"),
    productCount: 3,
  },
  {
    name: "Laptops",
    slug: "laptops",
    image: img("1517336714731-489689fd1ca8"),
    productCount: 3,
  },
  {
    name: "Headphones",
    slug: "headphones",
    image: img("1505740420928-5e560c06d30e"),
    productCount: 3,
  },
  {
    name: "Tablets",
    slug: "tablets",
    image: img("1544244015-0df4b3ffc6b0"),
    productCount: 3,
  },
  {
    name: "Cameras",
    slug: "cameras",
    image: img("1516035069371-29a1b244cc32"),
    productCount: 3,
  },
  {
    name: "Gaming",
    slug: "gaming",
    image: img("1607853202273-797f1c22a38e"),
    productCount: 3,
  },
  {
    name: "Smart Home",
    slug: "smart-home",
    image: img("1558618666-fcd25c85cd64"),
    productCount: 3,
  },
  {
    name: "Accessories",
    slug: "accessories",
    image: img("1523275335684-37898b6baf30"),
    productCount: 3,
  },
];

const now = new Date().toISOString();

const products = [
  // ── Smartphones ──────────────────────────────────────────────────────────
  {
    name: "iPhone 15 Pro Max",
    slug: "iphone-15-pro-max",
    description:
      "The most powerful iPhone ever, with the A17 Pro chip and a titanium design. Features a 6.7-inch Super Retina XDR display with ProMotion, a 48MP main camera, and up to 29 hours of video playback.",
    price: 1199,
    images: [img("1511707171634-5f897ff02aa9"), img("1592750475338-74b7b21085ab")],
    category: "smartphones",
    brand: "Apple",
    specs: {
      Display: '6.7" Super Retina XDR',
      Chip: "A17 Pro",
      Storage: "256 GB",
      Camera: "48 MP Triple",
      Battery: "4,422 mAh",
      "Operating System": "iOS 17",
    },
    stock: 42,
    rating: 4.9,
    reviewCount: 2840,
    featured: true,
    isNew: true,
    createdAt: now,
  },
  {
    name: "Samsung Galaxy S24 Ultra",
    slug: "samsung-galaxy-s24-ultra",
    description:
      "Galaxy AI is here. The S24 Ultra features a 200MP camera, S Pen, and the most powerful Snapdragon 8 Gen 3 chip for Galaxy, designed for ultimate productivity and creativity.",
    price: 1299,
    images: [img("1610945415295-d9bbf067e59c"), img("1598327105666-5b89351aff97")],
    category: "smartphones",
    brand: "Samsung",
    specs: {
      Display: '6.8" Dynamic AMOLED 2X',
      Chip: "Snapdragon 8 Gen 3",
      Storage: "256 GB",
      Camera: "200 MP Quad",
      Battery: "5,000 mAh",
      "Operating System": "Android 14",
    },
    stock: 31,
    rating: 4.8,
    reviewCount: 1920,
    featured: true,
    isNew: true,
    createdAt: now,
  },
  {
    name: "Google Pixel 8 Pro",
    slug: "google-pixel-8-pro",
    description:
      "Powered by Google Tensor G3, the Pixel 8 Pro features the best camera system Google has ever made, with Best Take, Magic Eraser, and 7 years of OS and security updates.",
    price: 999,
    compareAtPrice: 1099,
    images: [img("1598327105666-5b89351aff97"), img("1601784551446-20c9e07cdbdb")],
    category: "smartphones",
    brand: "Google",
    specs: {
      Display: '6.7" LTPO OLED',
      Chip: "Google Tensor G3",
      Storage: "128 GB",
      Camera: "50 MP Triple",
      Battery: "5,050 mAh",
      "Operating System": "Android 14",
    },
    stock: 56,
    rating: 4.7,
    reviewCount: 1150,
    featured: false,
    isNew: false,
    createdAt: now,
  },

  // ── Laptops ───────────────────────────────────────────────────────────────
  {
    name: "MacBook Pro 16\" M3 Max",
    slug: "macbook-pro-16-m3-max",
    description:
      "Supercharged by the M3 Max chip with up to 14-core CPU and 30-core GPU. Up to 22 hours of battery life, Liquid Retina XDR display, and a six-speaker sound system.",
    price: 2499,
    images: [img("1517336714731-489689fd1ca8"), img("1496181133206-80ce9b88a853")],
    category: "laptops",
    brand: "Apple",
    specs: {
      Display: '16.2" Liquid Retina XDR',
      Chip: "Apple M3 Max",
      RAM: "36 GB Unified",
      Storage: "512 GB SSD",
      Battery: "Up to 22 hours",
      Ports: "3× Thunderbolt 4, HDMI, SD",
    },
    stock: 18,
    rating: 4.9,
    reviewCount: 890,
    featured: true,
    isNew: false,
    createdAt: now,
  },
  {
    name: "Dell XPS 15 (9530)",
    slug: "dell-xps-15-9530",
    description:
      "A masterpiece of design and performance. Features a 15.6-inch InfinityEdge OLED display, Intel Core i9, NVIDIA RTX 4070, and a sleek aluminum chassis.",
    price: 1799,
    compareAtPrice: 1999,
    images: [img("1496181133206-80ce9b88a853"), img("1593642632559-0c6d3fc62b89")],
    category: "laptops",
    brand: "Dell",
    specs: {
      Display: '15.6" OLED 3.5K',
      CPU: "Intel Core i9-13900H",
      RAM: "32 GB DDR5",
      Storage: "1 TB NVMe SSD",
      GPU: "NVIDIA RTX 4070",
      Battery: "Up to 13 hours",
    },
    stock: 24,
    rating: 4.7,
    reviewCount: 640,
    featured: false,
    isNew: false,
    createdAt: now,
  },
  {
    name: "Lenovo ThinkPad X1 Carbon Gen 11",
    slug: "thinkpad-x1-carbon-gen-11",
    description:
      "The business ultrabook redefined. Ultra-lightweight at just 1.12 kg with a MIL-SPEC tested carbon-fiber chassis, 1TB SSD, and 12th Gen Intel vPro.",
    price: 1399,
    images: [img("1593642632559-0c6d3fc62b89"), img("1541807084-5c52b6b3adef")],
    category: "laptops",
    brand: "Lenovo",
    specs: {
      Display: '14" IPS 2.8K',
      CPU: "Intel Core i7-1365U vPro",
      RAM: "16 GB LPDDR5",
      Storage: "1 TB SSD",
      Weight: "1.12 kg",
      Battery: "Up to 15 hours",
    },
    stock: 37,
    rating: 4.6,
    reviewCount: 520,
    featured: false,
    isNew: false,
    createdAt: now,
  },

  // ── Headphones ────────────────────────────────────────────────────────────
  {
    name: "Sony WH-1000XM5",
    slug: "sony-wh-1000xm5",
    description:
      "Industry-leading noise cancellation with eight microphones and two processors. Crystal-clear hands-free calling, 30-hour battery life, and multipoint connection.",
    price: 349.99,
    compareAtPrice: 399.99,
    images: [img("1505740420928-5e560c06d30e"), img("1484704849700-f032a568e944")],
    category: "headphones",
    brand: "Sony",
    specs: {
      "Noise Cancellation": "Industry-leading ANC",
      Battery: "30 hours (ANC on)",
      Microphones: "8 built-in mics",
      Connectivity: "Bluetooth 5.2",
      Weight: "250 g",
      Codec: "LDAC, AAC, SBC",
    },
    stock: 73,
    rating: 4.8,
    reviewCount: 3210,
    featured: true,
    isNew: false,
    createdAt: now,
  },
  {
    name: "Apple AirPods Pro (2nd Gen)",
    slug: "airpods-pro-2nd-gen",
    description:
      "With the H2 chip, AirPods Pro deliver up to 2× more active noise cancellation than the previous generation, plus Adaptive Audio and Personalized Spatial Audio.",
    price: 249,
    images: [img("1600294037681-c80b4cb5b434"), img("1505740420928-5e560c06d30e")],
    category: "headphones",
    brand: "Apple",
    specs: {
      Chip: "Apple H2",
      "Noise Cancellation": "Adaptive ANC",
      Battery: "6 hrs (30 hrs with case)",
      Connectivity: "Bluetooth 5.3",
      "Water Resistance": "IPX4",
      Codec: "AAC",
    },
    stock: 115,
    rating: 4.7,
    reviewCount: 4580,
    featured: false,
    isNew: false,
    createdAt: now,
  },
  {
    name: "Bose QuietComfort 45",
    slug: "bose-quietcomfort-45",
    description:
      "Premium noise-cancelling headphones with TriPort acoustic architecture. Quiet and Aware modes for immersive sound or letting the world in, 24-hour battery.",
    price: 279,
    compareAtPrice: 329,
    images: [img("1484704849700-f032a568e944"), img("1546435770-a3e426bf472b")],
    category: "headphones",
    brand: "Bose",
    specs: {
      "Noise Cancellation": "Dual-Mode ANC",
      Battery: "24 hours",
      Microphones: "6 microphones",
      Connectivity: "Bluetooth 5.1",
      Weight: "238 g",
      Codec: "AAC, SBC",
    },
    stock: 48,
    rating: 4.6,
    reviewCount: 1870,
    featured: false,
    isNew: false,
    createdAt: now,
  },

  // ── Tablets ───────────────────────────────────────────────────────────────
  {
    name: "iPad Pro 12.9\" M2",
    slug: "ipad-pro-12-9-m2",
    description:
      "The ultimate iPad experience with the Apple M2 chip, stunning Liquid Retina XDR display with ProMotion, Thunderbolt connectivity, and support for Apple Pencil.",
    price: 1099,
    images: [img("1544244015-0df4b3ffc6b0"), img("1589739900243-4b52cd9b104e")],
    category: "tablets",
    brand: "Apple",
    specs: {
      Display: '12.9" Liquid Retina XDR',
      Chip: "Apple M2",
      Storage: "256 GB",
      Camera: "12 MP Wide + 10 MP Ultra Wide",
      Connectivity: "Wi-Fi 6E, Bluetooth 5.3",
      Battery: "Up to 10 hours",
    },
    stock: 29,
    rating: 4.9,
    reviewCount: 1340,
    featured: false,
    isNew: true,
    createdAt: now,
  },
  {
    name: "Samsung Galaxy Tab S9 Ultra",
    slug: "samsung-galaxy-tab-s9-ultra",
    description:
      "The largest, most powerful Galaxy Tab with a 14.6-inch Dynamic AMOLED 2X display, Snapdragon 8 Gen 2, and S Pen included — built for creators and professionals.",
    price: 1199,
    images: [img("1589739900243-4b52cd9b104e"), img("1544244015-0df4b3ffc6b0")],
    category: "tablets",
    brand: "Samsung",
    specs: {
      Display: '14.6" Dynamic AMOLED 2X',
      Chip: "Snapdragon 8 Gen 2",
      Storage: "256 GB",
      Camera: "13 MP + 8 MP (dual front)",
      Connectivity: "Wi-Fi 6E, Bluetooth 5.3",
      Battery: "11,200 mAh",
    },
    stock: 21,
    rating: 4.7,
    reviewCount: 780,
    featured: false,
    isNew: false,
    createdAt: now,
  },
  {
    name: "Microsoft Surface Pro 9",
    slug: "microsoft-surface-pro-9",
    description:
      "A studio, laptop, and tablet in one. The Surface Pro 9 with Intel Core i7 features a 13-inch PixelSense Flow display, optional 5G, and the iconic detachable keyboard.",
    price: 1299,
    compareAtPrice: 1499,
    images: [img("1544244015-0df4b3ffc6b0"), img("1593642632559-0c6d3fc62b89")],
    category: "tablets",
    brand: "Microsoft",
    specs: {
      Display: '13" PixelSense Flow (120 Hz)',
      CPU: "Intel Core i7-1255U",
      RAM: "16 GB",
      Storage: "256 GB SSD",
      Connectivity: "Wi-Fi 6E, Bluetooth 5.1",
      Battery: "Up to 15.5 hours",
    },
    stock: 16,
    rating: 4.5,
    reviewCount: 430,
    featured: false,
    isNew: false,
    createdAt: now,
  },

  // ── Cameras ───────────────────────────────────────────────────────────────
  {
    name: "Sony Alpha A7 IV",
    slug: "sony-alpha-a7-iv",
    description:
      "Full-frame mirrorless camera with a 33MP BSI CMOS sensor, 10fps continuous shooting, 4K 60p video, real-time Eye AF, and a multi-angle touchscreen LCD.",
    price: 2499,
    images: [img("1516035069371-29a1b244cc32"), img("1452780212940-6f5c0d14d848")],
    category: "cameras",
    brand: "Sony",
    specs: {
      Sensor: "33 MP BSI CMOS Full-Frame",
      "Continuous Shooting": "10 fps",
      Video: "4K 60p",
      "Autofocus Points": "759",
      Battery: "Approx. 520 shots",
      Connectivity: "Wi-Fi, Bluetooth 5.0",
    },
    stock: 12,
    rating: 4.9,
    reviewCount: 580,
    featured: false,
    isNew: false,
    createdAt: now,
  },
  {
    name: "Canon EOS R5 Mark II",
    slug: "canon-eos-r5-mark-ii",
    description:
      "Canon's flagship mirrorless camera delivers 45MP stills, 8K RAW video, in-body image stabilisation up to 8 stops, and AI-powered subject detection.",
    price: 4299,
    images: [img("1452780212940-6f5c0d14d848"), img("1516035069371-29a1b244cc32")],
    category: "cameras",
    brand: "Canon",
    specs: {
      Sensor: "45 MP CMOS Full-Frame",
      Video: "8K RAW",
      Stabilisation: "Up to 8 stops IBIS",
      "Continuous Shooting": "30 fps",
      Battery: "Approx. 760 shots",
      Connectivity: "Wi-Fi, Bluetooth",
    },
    stock: 7,
    rating: 4.9,
    reviewCount: 290,
    featured: false,
    isNew: true,
    createdAt: now,
  },
  {
    name: "Fujifilm X-T5",
    slug: "fujifilm-x-t5",
    description:
      "40.2MP APS-C sensor in a compact, retro body. The X-T5 is built for still photography with gorgeous JPEG film simulations and mechanical shutter up to 1/8000s.",
    price: 1699,
    images: [img("1516035069371-29a1b244cc32"), img("1552168324-d612d77725e3")],
    category: "cameras",
    brand: "Fujifilm",
    specs: {
      Sensor: "40.2 MP APS-C BSI CMOS",
      "Continuous Shooting": "15 fps",
      Video: "6.2K 30p",
      "Shutter Speed": "1/8000s mechanical",
      Battery: "Approx. 580 shots",
      Weight: "557 g",
    },
    stock: 19,
    rating: 4.8,
    reviewCount: 410,
    featured: false,
    isNew: false,
    createdAt: now,
  },

  // ── Gaming ────────────────────────────────────────────────────────────────
  {
    name: "PlayStation 5 Slim",
    slug: "playstation-5-slim",
    description:
      "The PS5 Slim is 30% smaller than the original, with a custom 825 GB SSD, 4K gaming at 120 fps, ray tracing, and a redesigned detachable disc drive.",
    price: 449.99,
    images: [img("1607853202273-797f1c22a38e"), img("1612287230202-1ff1d85d1bdf")],
    category: "gaming",
    brand: "Sony",
    specs: {
      CPU: "AMD Zen 2 (8-core, 3.5 GHz)",
      GPU: "AMD RDNA 2 (10.3 TFLOPS)",
      Storage: "1 TB NVMe SSD",
      "Max Resolution": "4K / 120 fps",
      "Ray Tracing": "Yes",
      "Optical Drive": "Detachable Blu-ray",
    },
    stock: 34,
    rating: 4.9,
    reviewCount: 6820,
    featured: true,
    isNew: false,
    createdAt: now,
  },
  {
    name: "Xbox Series X",
    slug: "xbox-series-x",
    description:
      "The fastest, most powerful Xbox ever. 12 teraflops of processing power, Quick Resume for multiple games, 4K at up to 120 fps, and Xbox Game Pass.",
    price: 499.99,
    images: [img("1621259182978-fbf93132d53d"), img("1607853202273-797f1c22a38e")],
    category: "gaming",
    brand: "Microsoft",
    specs: {
      CPU: "AMD Zen 2 (8-core, 3.8 GHz)",
      GPU: "AMD RDNA 2 (12 TFLOPS)",
      Storage: "1 TB NVMe SSD",
      "Max Resolution": "4K / 120 fps",
      "Ray Tracing": "Yes",
      "Optical Drive": "4K UHD Blu-ray",
    },
    stock: 28,
    rating: 4.8,
    reviewCount: 4310,
    featured: false,
    isNew: true,
    createdAt: now,
  },
  {
    name: "Nintendo Switch OLED",
    slug: "nintendo-switch-oled",
    description:
      "The Nintendo Switch with a vibrant 7-inch OLED screen for home and on-the-go play. Wide adjustable stand, enhanced audio, and 64 GB internal storage.",
    price: 349.99,
    images: [img("1578303512597-81e6cc155b3e"), img("1612287230202-1ff1d85d1bdf")],
    category: "gaming",
    brand: "Nintendo",
    specs: {
      Display: '7" OLED (handheld)',
      "TV Output": "Up to 1080p",
      Storage: "64 GB (expandable)",
      Battery: "4.5–9 hours",
      Controllers: "Joy-Con pair included",
      Connectivity: "Wi-Fi, Bluetooth 4.1",
    },
    stock: 62,
    rating: 4.8,
    reviewCount: 8940,
    featured: false,
    isNew: false,
    createdAt: now,
  },

  // ── Smart Home ────────────────────────────────────────────────────────────
  {
    name: "Amazon Echo Show 10 (3rd Gen)",
    slug: "amazon-echo-show-10",
    description:
      "Smart display with a 10.1-inch HD screen that automatically rotates to keep you in view during video calls. Built-in Zigbee hub and premium sound.",
    price: 224.99,
    compareAtPrice: 249.99,
    images: [img("1512446816042-444d641267d4"), img("1558618666-fcd25c85cd64")],
    category: "smart-home",
    brand: "Amazon",
    specs: {
      Display: '10.1" HD (1280×800)',
      Audio: "Woofer + dual tweeters",
      Hub: "Built-in Zigbee, Matter",
      Camera: "13 MP with auto-framing",
      Connectivity: "Wi-Fi 5, Bluetooth 5.0",
      Assistant: "Alexa",
    },
    stock: 88,
    rating: 4.5,
    reviewCount: 2140,
    featured: false,
    isNew: false,
    createdAt: now,
  },
  {
    name: "Google Nest Hub Max",
    slug: "google-nest-hub-max",
    description:
      "The largest Google Nest smart display. 10-inch HD display, built-in Google Home hub, 6.5 MP camera for video calls, and Face Match for personalised info.",
    price: 229.99,
    images: [img("1558618666-fcd25c85cd64"), img("1512446816042-444d641267d4")],
    category: "smart-home",
    brand: "Google",
    specs: {
      Display: '10" HD (1280×800)',
      Audio: "Full-range speaker + woofer",
      Camera: "6.5 MP",
      Hub: "Built-in Chromecast, Matter",
      Connectivity: "Wi-Fi 5, Bluetooth 5.0",
      Assistant: "Google Assistant",
    },
    stock: 55,
    rating: 4.4,
    reviewCount: 1280,
    featured: false,
    isNew: false,
    createdAt: now,
  },
  {
    name: "Philips Hue Starter Kit",
    slug: "philips-hue-starter-kit",
    description:
      "Transform your home lighting with 3 Philips Hue White & Color Ambiance bulbs and the Hue Bridge. 16 million colours, voice control, and automations.",
    price: 199.99,
    compareAtPrice: 229.99,
    images: [img("1558618047-b5b7f1d9c7aa"), img("1558618666-fcd25c85cd64")],
    category: "smart-home",
    brand: "Philips",
    specs: {
      Bulbs: "3× E26 White & Color",
      Colors: "16 million",
      Brightness: "800 lm per bulb",
      Hub: "Hue Bridge included",
      Connectivity: "Zigbee, Matter",
      Compatibility: "Alexa, Google, HomeKit",
    },
    stock: 94,
    rating: 4.6,
    reviewCount: 3670,
    featured: false,
    isNew: false,
    createdAt: now,
  },

  // ── Accessories ───────────────────────────────────────────────────────────
  {
    name: "Apple Watch Series 9 45mm",
    slug: "apple-watch-series-9-45mm",
    description:
      "The most advanced Apple Watch yet, with the new S9 chip, brighter always-on display, Double Tap gesture, and carbon neutral options.",
    price: 429,
    images: [img("1523275335684-37898b6baf30"), img("1551808525-99a3e7f40cf1")],
    category: "accessories",
    brand: "Apple",
    specs: {
      Display: '45 mm Always-On Retina',
      Chip: "Apple S9",
      "Health Sensors": "Blood oxygen, ECG, Temp",
      "Water Resistance": "WR50",
      Battery: "Up to 18 hours",
      Connectivity: "Wi-Fi, Bluetooth 5.3, UWB",
    },
    stock: 67,
    rating: 4.8,
    reviewCount: 2250,
    featured: false,
    isNew: true,
    createdAt: now,
  },
  {
    name: "Logitech MX Master 3S",
    slug: "logitech-mx-master-3s",
    description:
      "The most advanced Master Series mouse with 8K DPI, ultra-fast MagSpeed scroll, USB-C charging, and silent clicks — built for power users.",
    price: 99.99,
    images: [img("1587829741301-dc798b83add3"), img("1551808525-99a3e7f40cf1")],
    category: "accessories",
    brand: "Logitech",
    specs: {
      Sensor: "Darkfield 8000 DPI",
      Scroll: "MagSpeed Electromagnetic",
      Battery: "Up to 70 days",
      Connectivity: "Bluetooth, Logi Bolt USB",
      Buttons: "7 programmable",
      Charging: "USB-C",
    },
    stock: 103,
    rating: 4.8,
    reviewCount: 1560,
    featured: false,
    isNew: false,
    createdAt: now,
  },
  {
    name: "Anker 737 Power Bank 24K",
    slug: "anker-737-power-bank-24k",
    description:
      "24,000 mAh high-capacity power bank with 140W max output, smart digital display, and the ability to charge a MacBook from 0–50% in 43 minutes.",
    price: 89.99,
    compareAtPrice: 109.99,
    images: [img("1587829741301-dc798b83add3"), img("1523275335684-37898b6baf30")],
    category: "accessories",
    brand: "Anker",
    specs: {
      Capacity: "24,000 mAh",
      "Max Output": "140 W",
      Ports: "2× USB-C, 1× USB-A",
      Display: "Smart digital display",
      Weight: "652 g",
      Charging: "USB-C 140W input",
    },
    stock: 145,
    rating: 4.7,
    reviewCount: 980,
    featured: false,
    isNew: false,
    createdAt: now,
  },
];

async function seed() {
  const client = new MongoClient(process.env.DATABASE_URL);
  try {
    await client.connect();
    const db = client.db();

    console.log("🌱 Seeding database...");

    // Drop and re-create collections
    await db.collection("products").drop().catch(() => {});
    await db.collection("categories").drop().catch(() => {});

    await db.collection("categories").insertMany(categories);
    console.log(`  ✓ ${categories.length} categories inserted`);

    await db.collection("products").insertMany(products);
    console.log(`  ✓ ${products.length} products inserted`);

    // Create indexes for search performance
    await db.collection("products").createIndex({ name: "text", brand: "text", description: "text" });
    await db.collection("products").createIndex({ category: 1 });
    await db.collection("products").createIndex({ featured: 1 });
    await db.collection("products").createIndex({ isNew: 1 });
    await db.collection("products").createIndex({ price: 1 });
    await db.collection("cart").createIndex({ userId: 1 });
    await db.collection("wishlist").createIndex({ userId: 1 });
    await db.collection("orders").createIndex({ userId: 1 });
    console.log("  ✓ Indexes created");

    console.log("\n✅ Seed complete!");
  } finally {
    await client.close();
  }
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
