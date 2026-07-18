import { PrismaClient, ProductStatus, CouponType, UserRole } from "@prisma/client";
import slugify from "slugify";

const prisma = new PrismaClient();

type SeedProduct = {
  title: string;
  description: string;
  price: number;
  discountPrice?: number;
  stock: number;
  images: string[];
  isFeatured?: boolean;
  isNewArrival?: boolean;
  specs?: Record<string, string>;
};

const CATEGORY_SEED: { name: string; slug: string; image: string; products: SeedProduct[] }[] = [
  {
    name: "Electronics",
    slug: "electronics",
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475",
    products: [
      {
        title: "Wireless Noise-Cancelling Headphones",
        description:
          "Over-ear wireless headphones with active noise cancellation, 30-hour battery life, and plush memory-foam ear cushions.",
        price: 4999,
        discountPrice: 3799,
        stock: 42,
        images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e"],
        isFeatured: true,
        specs: { Battery: "30 hrs", Connectivity: "Bluetooth 5.3", Weight: "250g" },
      },
      {
        title: "Smart Fitness Band",
        description:
          "Track heart rate, sleep, and steps with a 7-day battery life and a vivid AMOLED display.",
        price: 1999,
        discountPrice: 1499,
        stock: 80,
        images: ["https://images.unsplash.com/photo-1576243345690-4e4b79b63288"],
        isNewArrival: true,
        specs: { Display: "AMOLED", Battery: "7 days", WaterResistance: "5ATM" },
      },
      {
        title: "Portable Bluetooth Speaker",
        description:
          "Compact speaker with 360° sound, IPX7 water resistance, and 12-hour playtime — perfect for outdoor use.",
        price: 2499,
        stock: 60,
        images: ["https://images.unsplash.com/photo-1608043152269-423dbba4e7e1"],
        specs: { Battery: "12 hrs", Waterproof: "IPX7" },
      },
    ],
  },
  {
    name: "Groceries",
    slug: "groceries",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e",
    products: [
      {
        title: "Organic Basmati Rice (5kg)",
        description: "Premium long-grain organic basmati rice, aged for extra aroma and fluffiness.",
        price: 699,
        stock: 150,
        images: ["https://images.unsplash.com/photo-1586201375761-83865001e31c"],
        isFeatured: true,
      },
      {
        title: "Cold-Pressed Sunflower Oil (1L)",
        description: "100% pure cold-pressed sunflower oil, rich in vitamin E.",
        price: 249,
        discountPrice: 209,
        stock: 200,
        images: ["https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5"],
      },
      {
        title: "Assorted Dry Fruits Box (500g)",
        description: "A festive mix of almonds, cashews, pistachios, and raisins.",
        price: 899,
        stock: 75,
        images: ["https://images.unsplash.com/photo-1599599810769-bcde5a160d32"],
        isNewArrival: true,
      },
    ],
  },
  {
    name: "Fashion",
    slug: "fashion",
    image: "https://images.unsplash.com/photo-1445205170230-053b83016050",
    products: [
      {
        title: "Men's Cotton Casual Shirt",
        description: "Breathable 100% cotton shirt with a tailored slim fit, ideal for everyday wear.",
        price: 1299,
        discountPrice: 999,
        stock: 90,
        images: ["https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf"],
      },
      {
        title: "Women's Handwoven Cotton Saree",
        description: "Traditional handwoven cotton saree with intricate border work, locally sourced.",
        price: 2499,
        stock: 35,
        images: ["https://images.unsplash.com/photo-1610189844889-9ee9e9a1d318"],
        isFeatured: true,
      },
      {
        title: "Unisex Canvas Sneakers",
        description: "Lightweight canvas sneakers with cushioned insoles for all-day comfort.",
        price: 1799,
        discountPrice: 1399,
        stock: 110,
        images: ["https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77"],
        isNewArrival: true,
      },
    ],
  },
  {
    name: "Home",
    slug: "home",
    image: "https://images.unsplash.com/photo-1484101403633-562f891dc89a",
    products: [
      {
        title: "Non-Stick Cookware Set (5pc)",
        description: "Durable 5-piece non-stick cookware set with heat-resistant handles.",
        price: 2999,
        stock: 55,
        images: ["https://images.unsplash.com/photo-1584990347449-39b550cb87ed"],
      },
      {
        title: "Memory Foam Pillow (Set of 2)",
        description: "Ergonomic memory foam pillows that contour to your neck and shoulders.",
        price: 1499,
        discountPrice: 1199,
        stock: 70,
        images: ["https://images.unsplash.com/photo-1505693416388-ac5ce068fe85"],
      },
    ],
  },
  {
    name: "Beauty",
    slug: "beauty",
    image: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9",
    products: [
      {
        title: "Vitamin C Brightening Serum",
        description: "Lightweight serum with 10% Vitamin C to even skin tone and boost radiance.",
        price: 799,
        discountPrice: 649,
        stock: 100,
        images: ["https://images.unsplash.com/photo-1620916566398-39f1143ab7be"],
        isFeatured: true,
      },
      {
        title: "Herbal Shampoo & Conditioner Combo",
        description: "Sulfate-free herbal shampoo and conditioner combo for nourished, frizz-free hair.",
        price: 549,
        stock: 130,
        images: ["https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d"],
      },
    ],
  },
  {
    name: "Stationery",
    slug: "stationery",
    image: "https://images.unsplash.com/photo-1568205612837-017257d2310a",
    products: [
      {
        title: "Premium Hardbound Notebook Set (3pc)",
        description: "A5 hardbound notebooks with dotted pages, perfect for journaling and planning.",
        price: 449,
        stock: 200,
        images: ["https://images.unsplash.com/photo-1531346878377-a5be20888e57"],
        isNewArrival: true,
      },
    ],
  },
  {
    name: "Local Specials",
    slug: "local-specials",
    image: "https://images.unsplash.com/photo-1488459716781-31db52582fe9",
    products: [
      {
        title: "Handmade Clay Pottery Set",
        description: "Locally handcrafted clay pottery set, sourced from regional artisans.",
        price: 1299,
        stock: 25,
        images: ["https://images.unsplash.com/photo-1565193298357-c5b46a3a4cb8"],
        isFeatured: true,
      },
      {
        title: "Artisanal Honey Jar (500g)",
        description: "Raw, unfiltered honey harvested from local apiaries.",
        price: 399,
        discountPrice: 349,
        stock: 90,
        images: ["https://images.unsplash.com/photo-1587049352846-4a222e784d38"],
      },
    ],
  },
];

async function main() {
  console.log("Seeding database…");

  // ---- Admin user (mirrors a Clerk account — update clerkId after sign-up) ----
  await prisma.user.upsert({
    where: { email: "admin@localmart.com" },
    update: {},
    create: {
      clerkId: "REPLACE_WITH_REAL_CLERK_ID",
      email: "admin@localmart.com",
      name: "LocalMart Admin",
      role: UserRole.ADMIN,
    },
  });

  // ---- Categories + Products ----
  for (const category of CATEGORY_SEED) {
    const createdCategory = await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name, image: category.image },
      create: {
        name: category.name,
        slug: category.slug,
        image: category.image,
      },
    });

    for (const product of category.products) {
      const slug = slugify(product.title, { lower: true, strict: true });
      const sku = `${category.slug.slice(0, 3).toUpperCase()}-${slug.slice(0, 6).toUpperCase()}-${Math.floor(
        Math.random() * 9000 + 1000
      )}`;

      await prisma.product.upsert({
        where: { slug },
        update: {},
        create: {
          slug,
          title: product.title,
          description: product.description,
          price: product.price,
          discountPrice: product.discountPrice ?? null,
          sku,
          stock: product.stock,
          images: product.images,
          specs: product.specs ?? undefined,
          status: ProductStatus.ACTIVE,
          isFeatured: product.isFeatured ?? false,
          isNewArrival: product.isNewArrival ?? false,
          categoryId: createdCategory.id,
        },
      });
    }
  }

  // ---- Coupons ----
  await prisma.coupon.upsert({
    where: { code: "WELCOME10" },
    update: {},
    create: {
      code: "WELCOME10",
      type: CouponType.PERCENT,
      value: 10,
      minOrderValue: 500,
      usageLimit: 500,
      isActive: true,
    },
  });

  await prisma.coupon.upsert({
    where: { code: "FLAT100" },
    update: {},
    create: {
      code: "FLAT100",
      type: CouponType.FLAT,
      value: 100,
      minOrderValue: 999,
      usageLimit: 1000,
      isActive: true,
    },
  });

  console.log("Seeding complete.");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
