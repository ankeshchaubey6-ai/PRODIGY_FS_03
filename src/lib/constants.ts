export const APP_NAME = "LocalMart";

export const SITE_DESCRIPTION =
  "Shop groceries, electronics, fashion, and local specials online with fast delivery and great prices.";

export const PRODUCT_CATEGORIES = [
  { slug: "electronics", name: "Electronics" },
  { slug: "groceries", name: "Groceries" },
  { slug: "fashion", name: "Fashion" },
  { slug: "home", name: "Home" },
  { slug: "beauty", name: "Beauty" },
  { slug: "stationery", name: "Stationery" },
  { slug: "local-specials", name: "Local Specials" },
] as const;

export const ORDER_STATUS = {
  PENDING: "PENDING",
  PROCESSING: "PROCESSING",
  SHIPPED: "SHIPPED",
  DELIVERED: "DELIVERED",
  CANCELLED: "CANCELLED",
  RETURNED: "RETURNED",
} as const;

export type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Pending",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  RETURNED: "Returned",
};

export const PAYMENT_METHODS = {
  CARD: "CARD",
  UPI: "UPI",
  COD: "COD",
} as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[keyof typeof PAYMENT_METHODS];

export const USER_ROLES = {
  CUSTOMER: "CUSTOMER",
  ADMIN: "ADMIN",
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating", label: "Highest Rated" },
  { value: "popularity", label: "Most Popular" },
] as const;

export const DEFAULT_PAGE_SIZE = 12;
export const ADMIN_TABLE_PAGE_SIZE = 10;

export const TAX_RATE = 0.05; // 5% flat tax for demo purposes
export const FREE_SHIPPING_THRESHOLD = 999;
export const STANDARD_SHIPPING_FEE = 49;

export const MAIN_NAV_LINKS = [
  { href: "/products", label: "Shop" },
  { href: "/categories", label: "Categories" },
  { href: "/products?filter=new-arrivals", label: "New Arrivals" },
  { href: "/products?filter=offers", label: "Offers" },
] as const;

export const FOOTER_LINKS = {
  company: [
    { href: "/about", label: "About Us" },
    { href: "/contact", label: "Contact" },
    { href: "/careers", label: "Careers" },
  ],
  support: [
    { href: "/orders", label: "Track Order" },
    { href: "/returns", label: "Returns" },
    { href: "/faq", label: "FAQ" },
  ],
  legal: [
    { href: "/privacy", label: "Privacy Policy" },
    { href: "/terms", label: "Terms of Service" },
  ],
} as const;
