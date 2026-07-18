# LocalMart — Manual Testing Checklist

Run through this before each deploy. Check off as you go.

## Auth & Access
- [ ] Sign up creates a `User` row (via Clerk webhook)
- [ ] Sign in / sign out works
- [ ] `/checkout`, `/orders`, `/profile`, `/wishlist` redirect to sign-in when logged out
- [ ] `/admin` redirects non-admins to `/unauthorized`
- [ ] Promoting a user's `publicMetadata.role` to `ADMIN` grants `/admin` access after re-login

## Landing Page
- [ ] Hero, categories, featured/trending/new-arrivals/offers sections render with seeded data
- [ ] All sections show skeletons while streaming, then resolve
- [ ] Newsletter form validates email and shows a success toast

## Products
- [ ] Listing page paginates, sorts, and filters (price/rating/stock/sale) correctly via URL params
- [ ] Product detail shows gallery, price/discount, stock badge, specs, related products
- [ ] Add to cart respects stock limits
- [ ] Wishlist heart toggles and persists across reload

## Categories
- [ ] `/categories` lists all categories with subcategory chips
- [ ] `/categories/[slug]` filters products correctly and shows breadcrumbs

## Cart & Checkout
- [ ] Cart drawer and `/cart` page stay in sync
- [ ] Coupon codes `WELCOME10` / `FLAT100` apply and respect minimum order value
- [ ] Tax/shipping/free-shipping threshold calculate correctly
- [ ] Checkout: add a new address, select payment method, place order
- [ ] Stock decrements and `InventoryLog` entries are created after an order
- [ ] Order confirmation email sends (or logs a skip message if SMTP isn't configured)

## Orders
- [ ] Order history paginates
- [ ] Order detail shows the correct tracker state for each status
- [ ] Cancel order only available for `PENDING`/`PROCESSING`, restocks inventory
- [ ] Return request only available within 7 days of `DELIVERED`
- [ ] Invoice page prints cleanly (no header/footer chrome)

## Reviews & Wishlist
- [ ] Review form only appears for verified purchasers who haven't reviewed yet
- [ ] Submitting a review updates the product's average rating immediately
- [ ] Wishlist page reflects additions/removals

## Admin
- [ ] Dashboard stats, sales chart, top products, and recent orders all load
- [ ] Create/edit/delete a product; image upload works (requires `UPLOADTHING_TOKEN`)
- [ ] Bulk stock update via CSV-style textarea applies correctly
- [ ] Inventory page filters by low-stock/out-of-stock and manual adjustments log correctly
- [ ] Coupon CRUD works; deleting a used coupon deactivates instead of removing it

## Search
- [ ] Header instant search returns suggestions after 2+ characters
- [ ] "View all results" lands on `/search` with matching results
- [ ] Empty search states render sensibly

## Notifications
- [ ] Bell badge shows unread count
- [ ] Mark-all-read clears the badge
- [ ] `/notifications` paginates correctly

## SEO / Infra
- [ ] `/sitemap.xml` includes all active products and categories
- [ ] `/robots.txt` disallows admin/account/cart/checkout routes
- [ ] `/api/health` returns `200` with DB connected
- [ ] 404s render the custom not-found page; thrown errors render the custom error boundary
- [ ] Dark mode toggle persists across reload

## Performance
- [ ] Run Lighthouse on `/`, `/products`, and a product detail page — aim for 90+ Performance/SEO
- [ ] Confirm images use `next/image` with proper `sizes` (no layout shift)
- [ ] Confirm `revalidate` is set on the landing page and category pages (ISR, not full SSR on every hit)
