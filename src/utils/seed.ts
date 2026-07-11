import { collection, doc, writeBatch, getDocs, query, limit } from 'firebase/firestore';
import { db } from '../firebase/config';

const SAMPLE_PRODUCTS = [
  {
    title: "iPhone 15 Pro Max",
    brand: "Apple",
    category: "Mobiles",
    price: 1199,
    mrp: 1299,
    discount: 8,
    images: [
      "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&auto=format&fit=crop&q=60",
      "https://images.unsplash.com/photo-1695048132845-68522f22299d?w=800&auto=format&fit=crop&q=60"
    ],
    description: "The iPhone 15 Pro Max is forged in titanium and features the groundbreaking A17 Pro chip, a customizable Action button, and the most powerful iPhone camera system ever.",
    highlights: [
      "Forged in Titanium: Strong and light aerospace-grade titanium design",
      "A17 Pro Chip: A game-changing chip with pro-class GPU",
      "48MP Main Camera: Super-high-resolution photos with 5x Telephoto zoom",
      "Action Button: A fast track to your favorite feature"
    ],
    specifications: {
      ram: "8 GB",
      storage: "256 GB",
      processor: "A17 Pro",
      screenSize: "6.7 inches",
      os: "iOS 17"
    },
    rating: 4.8,
    reviewCount: 154,
    stock: 25,
    inStock: true,
    warranty: "1 Year Apple India Warranty",
    returnPolicy: "7 Days Replacement Policy",
    sellerInfo: "TechHub Retailer Corp",
    isDealOfTheDay: true,
    isTrending: true,
    tags: ["iphone", "apple", "mobile", "ios"]
  },
  {
    title: "Samsung Galaxy S24 Ultra",
    brand: "Samsung",
    category: "Mobiles",
    price: 1299,
    mrp: 1399,
    discount: 7,
    images: [
      "https://images.unsplash.com/photo-1707064821817-cc2ecb402cf8?w=800&auto=format&fit=crop&q=60",
      "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800&auto=format&fit=crop&q=60"
    ],
    description: "Welcome to the era of mobile AI. With Galaxy S24 Ultra in your hands, you can unleash whole new levels of creativity, productivity and possibility.",
    highlights: [
      "Built-in S Pen: Write, tap, and navigate with precision",
      "Galaxy AI: Circle to Search, Live Translate, and Note Assist",
      "200MP Main Camera: Capture stunning detail even in low light",
      "Snapdragon 8 Gen 3: Peak gaming performance with ray tracing"
    ],
    specifications: {
      ram: "12 GB",
      storage: "512 GB",
      processor: "Snapdragon 8 Gen 3",
      screenSize: "6.8 inches",
      os: "Android 14"
    },
    rating: 4.7,
    reviewCount: 98,
    stock: 15,
    inStock: true,
    warranty: "1 Year Samsung India Warranty",
    returnPolicy: "7 Days Replacement Policy",
    sellerInfo: "SuperCom Retail",
    isBestSeller: true,
    isTrending: true,
    tags: ["samsung", "galaxy", "android", "mobile"]
  },
  {
    title: "MacBook Pro 16\" (M3 Pro)",
    brand: "Apple",
    category: "Laptops",
    price: 2499,
    mrp: 2699,
    discount: 7,
    images: [
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=60",
      "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800&auto=format&fit=crop&q=60"
    ],
    description: "The 16-inch MacBook Pro blasts forward with M3 Pro, an extremely advanced chip that brings massive speed and capability for demanding workflows.",
    highlights: [
      "Supercharged by M3 Pro: Up to 12-core CPU and 18-core GPU",
      "Liquid Retina XDR: Extreme dynamic range and contrast ratio",
      "Up to 22 Hours Battery: Go all day without plugging in",
      "Studio Quality Mics: Look and sound your best with 1080p camera"
    ],
    specifications: {
      ram: "18 GB",
      storage: "512 GB SSD",
      processor: "M3 Pro",
      screenSize: "16.2 inches",
      os: "macOS Sonoma"
    },
    rating: 4.9,
    reviewCount: 42,
    stock: 8,
    inStock: true,
    warranty: "1 Year Apple Warranty",
    returnPolicy: "7 Days Replacement Policy",
    sellerInfo: "Apple Authorized Seller",
    isBestSeller: true,
    isNewArrival: true,
    tags: ["macbook", "apple", "laptop", "macos"]
  },
  {
    title: "ASUS ROG Zephyrus G14",
    brand: "ASUS",
    category: "Gaming",
    price: 1599,
    mrp: 1799,
    discount: 11,
    images: [
      "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=800&auto=format&fit=crop&q=60",
      "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=800&auto=format&fit=crop&q=60"
    ],
    description: "Compete with confidence. The ROG Zephyrus G14 packs incredible Ryzen 9 power and NVIDIA RTX graphics into an ultra-portable 14-inch chassis.",
    highlights: [
      "NVIDIA GeForce RTX 4060: High FPS with AI-powered DLSS 3",
      "AMD Ryzen 9 Processor: Ultimate performance for creators and gamers",
      "ROG Nebula Display: 120Hz refresh rate with Pantone validation",
      "AniMe Matrix: Personalized LED animations on the lid"
    ],
    specifications: {
      ram: "16 GB DDR5",
      storage: "1 TB NVMe SSD",
      processor: "AMD Ryzen 9 7940HS",
      screenSize: "14 inches",
      os: "Windows 11 Home"
    },
    rating: 4.6,
    reviewCount: 37,
    stock: 12,
    inStock: true,
    warranty: "2 Years ASUS Domestic Warranty",
    returnPolicy: "7 Days Replacement",
    sellerInfo: "ROG Gaming Zone",
    isTrending: true,
    tags: ["asus", "rog", "gaming", "laptop", "rtx"]
  },
  {
    title: "Sony PlayStation 5 Console",
    brand: "Sony",
    category: "Gaming",
    price: 499,
    mrp: 549,
    discount: 9,
    images: [
      "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=800&auto=format&fit=crop&q=60",
      "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&auto=format&fit=crop&q=60"
    ],
    description: "Experience lightning-fast loading with an ultra-high-speed SSD, deeper immersion with support for haptic feedback, adaptive triggers, and 3D Audio.",
    highlights: [
      "Ultra-High Speed SSD: Near-instant load times for installed games",
      "Haptic Feedback: Feel the effects of your in-game actions",
      "Adaptive Triggers: Dynamic resistance levels simulate physical impact",
      "4K Gaming: Support up to 120fps with 120Hz output"
    ],
    specifications: {
      ram: "16 GB GDDR6",
      storage: "825 GB SSD",
      processor: "AMD Zen 2 Custom",
      os: "PS5 System Software"
    },
    rating: 4.8,
    reviewCount: 312,
    stock: 0,
    inStock: false,
    warranty: "1 Year Sony Warranty",
    returnPolicy: "Non-returnable",
    sellerInfo: "Sony Express Shop",
    isDealOfTheDay: true,
    tags: ["playstation", "ps5", "sony", "gaming", "console"]
  },
  {
    title: "LG UltraGear 27\" Gaming Monitor",
    brand: "LG",
    category: "Monitor",
    price: 349,
    mrp: 399,
    discount: 12,
    images: [
      "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&auto=format&fit=crop&q=60",
      "https://images.unsplash.com/photo-1547082299-de196ea013d6?w=800&auto=format&fit=crop&q=60"
    ],
    description: "Bring your virtual worlds to life. LG UltraGear monitors are built for speed and immersion, featuring IPS panels with native 1ms response times.",
    highlights: [
      "144Hz Refresh Rate: Fluid gaming movement with less motion blur",
      "IPS 1ms Response Time: Minimize ghosting and response lag",
      "NVIDIA G-SYNC Compatible: Tear-free and stutter-free gameplay",
      "HDR10 Support: Dynamic color contrast and details"
    ],
    specifications: {
      screenSize: "27 inches",
      resolution: "2560 x 1440 QHD",
      refreshRate: "144 Hz",
      panelType: "IPS"
    },
    rating: 4.5,
    reviewCount: 64,
    stock: 18,
    inStock: true,
    warranty: "3 Years LG India Warranty",
    returnPolicy: "7 Days Replacement",
    sellerInfo: "Display Hub",
    isTrending: true,
    tags: ["lg", "monitor", "display", "gaming"]
  },
  {
    title: "Samsung 990 PRO NVMe SSD 2TB",
    brand: "Samsung",
    category: "SSD",
    price: 179,
    mrp: 199,
    discount: 10,
    images: [
      "https://images.unsplash.com/photo-1597872200319-3827eecfa4aa?w=800&auto=format&fit=crop&q=60"
    ],
    description: "Get the ultimate internal power. The Samsung PCIe 4.0 NVMe SSD 990 PRO delivers high speeds for console and PC gaming, heavy editing, and 3D modeling.",
    highlights: [
      "Reads up to 7450 MB/s: Near maximum performance of PCIe 4.0",
      "Smart Thermal Control: Nickel coated controller manages heat",
      "2TB Capacity: Space for hundreds of AAA games",
      "Samsung Magician Software: Optimize health, speed, and updates"
    ],
    specifications: {
      storage: "2 TB NVMe SSD",
      interface: "PCIe Gen 4.0 x4",
      formFactor: "M.2 2280"
    },
    rating: 4.9,
    reviewCount: 145,
    stock: 50,
    inStock: true,
    warranty: "5 Years Limited Warranty",
    returnPolicy: "7 Days Replacement",
    sellerInfo: "Storage Solutions Inc",
    isBestSeller: true,
    tags: ["samsung", "ssd", "nvme", "storage"]
  },
  {
    title: "Logitech G502 Lightspeed Mouse",
    brand: "Logitech",
    category: "Mouse",
    price: 119,
    mrp: 149,
    discount: 20,
    images: [
      "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800&auto=format&fit=crop&q=60"
    ],
    description: "Play faster and more precisely. Logitech G502 Lightspeed features the HERO 25K gaming sensor, wireless capability, and custom RGB options.",
    highlights: [
      "HERO 25K Sensor: Sub-micron tracking with zero smoothing",
      "LIGHTSPEED Wireless: Pro-grade 1ms wireless responsiveness",
      "11 Programmable Buttons: Customize controls via G HUB software",
      "Adjustable Weights: Tune balance with 6 removable weights"
    ],
    specifications: {
      interface: "Wireless USB",
      sensor: "HERO 25K DPI",
      buttons: "11 Programmable"
    },
    rating: 4.7,
    reviewCount: 220,
    stock: 40,
    inStock: true,
    warranty: "2 Years Logitech Warranty",
    returnPolicy: "7 Days Replacement",
    sellerInfo: "Logitech Retail Team",
    isTrending: true,
    tags: ["logitech", "mouse", "gaming", "accessories"]
  },
  {
    title: "Keychron K2 Mechanical Keyboard",
    brand: "Keychron",
    category: "Keyboard",
    price: 89,
    mrp: 99,
    discount: 10,
    images: [
      "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=800&auto=format&fit=crop&q=60"
    ],
    description: "A tactile and compact 75% layout wireless mechanical keyboard compatible with Mac, Windows, iOS, and Android.",
    highlights: [
      "75% Layout: Compact design with all necessary function keys",
      "Hot-swappable Gateron switches: Customize your typing feel",
      "Bluetooth & Wired: Connect up to 3 devices seamlessly",
      "RGB Backlight: Over 15 styles of animated RGB lights"
    ],
    specifications: {
      interface: "Bluetooth 5.1 / Type-C Wired",
      switches: "Gateron Brown/Blue/Red",
      battery: "4000 mAh Li-polymer"
    },
    rating: 4.6,
    reviewCount: 88,
    stock: 15,
    inStock: true,
    warranty: "1 Year Keychron Warranty",
    returnPolicy: "7 Days Replacement",
    sellerInfo: "Keychron India Outlet",
    isNewArrival: true,
    tags: ["keychron", "keyboard", "mechanical", "accessories"]
  },
  {
    title: "Apple Watch Ultra 2",
    brand: "Apple",
    category: "Smart Watch",
    price: 799,
    mrp: 849,
    discount: 5,
    images: [
      "https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?w=800&auto=format&fit=crop&q=60",
      "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=800&auto=format&fit=crop&q=60"
    ],
    description: "The most rugged and capable Apple Watch ever. Featuring an all-new S9 SiP, double tap gesture, and a brighter always-on retina display.",
    highlights: [
      "Titanium Case: 49mm aerospace-grade titanium for corrosion resistance",
      "3000 Nits Brightness: Apple's brightest always-on display ever",
      "Dual-frequency GPS: Unprecedented tracking accuracy for runners",
      "Up to 36 Hours Battery: Extreme life for trail and dive expeditions"
    ],
    specifications: {
      os: "watchOS 10",
      screenSize: "49mm",
      connectivity: "LTE / GPS",
      waterResistance: "100 meters"
    },
    rating: 4.8,
    reviewCount: 47,
    stock: 10,
    inStock: true,
    warranty: "1 Year Apple Warranty",
    returnPolicy: "7 Days Replacement",
    sellerInfo: "Apple Authorized Retailer",
    isNewArrival: true,
    tags: ["apple", "watch", "smartwatch", "wearables"]
  },
  {
    title: "iPad Air 10.9\" (M1)",
    brand: "Apple",
    category: "Tablet",
    price: 599,
    mrp: 649,
    discount: 7,
    images: [
      "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800&auto=format&fit=crop&q=60",
      "https://images.unsplash.com/photo-1589739900243-4b52cd9b104e?w=800&auto=format&fit=crop&q=60"
    ],
    description: "Supercharged by the Apple M1 chip. With an immersive Liquid Retina display, fast 5G, and support for Apple Pencil.",
    highlights: [
      "Apple M1 Chip: 8-core CPU and GPU for desktop-class power",
      "Liquid Retina Display: True Tone, P3 wide color, anti-reflective",
      "12MP Wide Camera: Center Stage keeps you in frame during calls",
      "Magic Keyboard Compatible: Transforms iPad into a workstation"
    ],
    specifications: {
      ram: "8 GB",
      storage: "64 GB",
      processor: "Apple M1",
      screenSize: "10.9 inches",
      os: "iPadOS"
    },
    rating: 4.7,
    reviewCount: 92,
    stock: 20,
    inStock: true,
    warranty: "1 Year Apple Warranty",
    returnPolicy: "7 Days Replacement",
    sellerInfo: "Tablet Hub",
    isTrending: true,
    tags: ["ipad", "apple", "tablet", "m1"]
  },
  {
    title: "ASUS RT-AX88U Wi-Fi 6 Router",
    brand: "ASUS",
    category: "Networking",
    price: 299,
    mrp: 349,
    discount: 14,
    images: [
      "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=800&auto=format&fit=crop&q=60"
    ],
    description: "The next-generation smart home router. Featuring ultra-fast Wi-Fi speeds, quad-core processor, and built-in AI protection.",
    highlights: [
      "AX6000 Wi-Fi 6: 4x faster speed for heavy smart homes",
      "8 LAN Ports: Outstanding connectivity options for consoles",
      "AiProtection Pro: Commercial-grade network security",
      "Trend Micro Powered: Continuous security updates"
    ],
    specifications: {
      frequency: "Dual-Band 2.4GHz & 5GHz",
      speed: "Up to 6000 Mbps",
      ports: "8 x LAN, 1 x WAN, 2 x USB"
    },
    rating: 4.4,
    reviewCount: 29,
    stock: 14,
    inStock: true,
    warranty: "3 Years Warranty",
    returnPolicy: "7 Days Replacement",
    sellerInfo: "NetConnect Enterprises",
    tags: ["asus", "router", "wifi", "networking"]
  },
  {
    title: "OnePlus 12 (16GB RAM)",
    brand: "OnePlus",
    category: "Mobiles",
    price: 799,
    mrp: 899,
    discount: 11,
    images: [
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=60"
    ],
    description: "Redefined power. The OnePlus 12 pairs the Snapdragon 8 Gen 3 with a gorgeous 2K AMOLED screen and Hasselblad camera tuning.",
    highlights: [
      "Hasselblad Camera: Pro-grade 50MP sensor with custom colors",
      "100W SUPERVOOC charging: Full battery in under 30 minutes",
      "16GB LPDDR5X RAM: Massive capacity for heavy multitasking",
      "Dual Cryo-velocity VC: Unparalleled thermal cooling system"
    ],
    specifications: {
      ram: "16 GB",
      storage: "256 GB",
      processor: "Snapdragon 8 Gen 3",
      screenSize: "6.82 inches",
      os: "Android 14 (OxygenOS)"
    },
    rating: 4.6,
    reviewCount: 48,
    stock: 12,
    inStock: true,
    warranty: "1 Year OnePlus Warranty",
    returnPolicy: "7 Days Replacement",
    sellerInfo: "SuperCom Retail",
    isNewArrival: true,
    tags: ["oneplus", "oneplus12", "mobile", "android"]
  },
  {
    title: "Dell XPS 15 Laptop",
    brand: "Dell",
    category: "Laptops",
    price: 1899,
    mrp: 2099,
    discount: 9,
    images: [
      "https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?w=800&auto=format&fit=crop&q=60"
    ],
    description: "Experience premium craftsmanship. Dell XPS 15 offers a stunning OLED infinity-edge display, high performance Intel cores, and lightweight aluminum body.",
    highlights: [
      "OLED Touch Display: Immersive 3.5K Resolution screen",
      "Intel Core i7-13700H: 14 cores for processing huge files",
      "NVIDIA RTX 4050: Extra power for video edits and light games",
      "Carbon Fiber Deck: Cool-to-the-touch, lightweight design"
    ],
    specifications: {
      ram: "32 GB DDR5",
      storage: "1 TB NVMe SSD",
      processor: "Intel Core i7 13th Gen",
      screenSize: "15.6 inches",
      os: "Windows 11 Pro"
    },
    rating: 4.5,
    reviewCount: 51,
    stock: 5,
    inStock: true,
    warranty: "1 Year Dell Premium Support",
    returnPolicy: "7 Days Replacement",
    sellerInfo: "Dell Retail Direct",
    tags: ["dell", "xps", "laptop", "windows"]
  },
  {
    title: "Crucial X9 Pro 2TB Portable SSD",
    brand: "Crucial",
    category: "SSD",
    price: 139,
    mrp: 159,
    discount: 12,
    images: [
      "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&auto=format&fit=crop&q=60"
    ],
    description: "Accelerate your workflow. The Crucial X9 Pro delivers speeds up to 1050 MB/s inside a durable, sandblasted anodized aluminum shell.",
    highlights: [
      "Speeds up to 1050MB/s: Instant backups and video edits",
      "IP55 Water Resistant: Dust, water, and 7.5-foot drop proof",
      "USB-C Connectivity: Syncs with Mac, PC, Android, and iPad",
      "Anodized Aluminum body: Sleek, lightweight, and durable"
    ],
    specifications: {
      storage: "2 TB External SSD",
      interface: "USB 3.2 Gen 2",
      formFactor: "Portable"
    },
    rating: 4.6,
    reviewCount: 33,
    stock: 25,
    inStock: true,
    warranty: "3 Years Crucial Warranty",
    returnPolicy: "7 Days Replacement",
    sellerInfo: "Crucial Store",
    tags: ["crucial", "ssd", "portable", "storage"]
  }
];

const SAMPLE_COUPONS = [
  {
    code: "WELCOME10",
    discountType: "percentage",
    value: 10,
    minPurchase: 100
  },
  {
    code: "TECH20",
    discountType: "percentage",
    value: 20,
    minPurchase: 500
  },
  {
    code: "FLAT150",
    discountType: "fixed",
    value: 150,
    minPurchase: 1000
  },
  {
    code: "FREESHIP",
    discountType: "fixed",
    value: 50,
    minPurchase: 150
  }
];

const SAMPLE_REVIEWS = [
  {
    rating: 5,
    comment: "Absolutely stunning device! The screen is extremely bright, the camera is professional, and the titanium chassis feels premium. Battery easily lasts 1.5 days. Highly recommend!",
    userName: "Alex Johnson",
    likes: ["uid1", "uid2"]
  },
  {
    rating: 4,
    comment: "Excellent performance and build. The pricing is on the higher side but the hardware quality is undisputed. The action button is super handy.",
    userName: "Sara Smith",
    likes: []
  },
  {
    rating: 5,
    comment: "Switched from Android and I am blown away by the ecosystem. The 5x telephoto camera makes zooming crisp. The best buy this year!",
    userName: "Rohan Patel",
    likes: ["uid3"]
  }
];

export const seedDatabase = async (): Promise<{ success: boolean; message: string }> => {
  try {
    const productsCol = collection(db, 'products');
    const existingSnap = await getDocs(query(productsCol, limit(1)));
    
    if (!existingSnap.empty) {
      return { success: false, message: "Database is already seeded with products!" };
    }

    const batch = writeBatch(db);

    // 1. Seed Products and create respective Reviews
    const productIds: string[] = [];
    SAMPLE_PRODUCTS.forEach((product) => {
      const prodRef = doc(productsCol);
      productIds.push(prodRef.id);
      batch.set(prodRef, {
        ...product,
        createdAt: new Date().toISOString()
      });

      // Add a couple of reviews for this product
      SAMPLE_REVIEWS.forEach((review, idx) => {
        const reviewRef = doc(collection(db, 'reviews'));
        batch.set(reviewRef, {
          ...review,
          id: reviewRef.id,
          productId: prodRef.id,
          userId: `mock_user_${idx + 1}`,
          userPhoto: `https://api.dicebear.com/7.x/adventurer/svg?seed=mock_user_${idx + 1}`,
          createdAt: new Date(Date.now() - idx * 24 * 60 * 60 * 1000).toISOString()
        });
      });
    });

    // 2. Seed Coupons
    const couponsCol = collection(db, 'coupons');
    SAMPLE_COUPONS.forEach((coupon) => {
      const couponRef = doc(couponsCol, coupon.code);
      batch.set(couponRef, coupon);
    });

    // 3. Seed Categories
    const categories = [
      "Mobiles",
      "Laptops",
      "Gaming",
      "PC Components",
      "Keyboard",
      "Mouse",
      "SSD",
      "HDD",
      "Pendrive",
      "Monitor",
      "Printer",
      "Networking",
      "Smart Watch",
      "Tablet",
      "Accessories"
    ];
    const categoriesCol = collection(db, 'categories');
    categories.forEach((cat) => {
      const catRef = doc(categoriesCol, cat.toLowerCase());
      batch.set(catRef, {
        name: cat,
        slug: cat.toLowerCase(),
        image: `https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=100&auto=format&fit=crop&q=60`
      });
    });

    // 4. Seed basic settings
    const settingsRef = doc(db, 'settings', 'general');
    batch.set(settingsRef, {
      taxRate: 0.18,
      shippingThreshold: 500,
      shippingFee: 50,
      maintenanceMode: false
    });

    await batch.commit();
    return { success: true, message: `Successfully seeded ${SAMPLE_PRODUCTS.length} products, categories, coupons, and mock reviews!` };
  } catch (error: any) {
    console.error("Error seeding database: ", error);
    return { success: false, message: error.message || "Failed to seed database" };
  }
};
