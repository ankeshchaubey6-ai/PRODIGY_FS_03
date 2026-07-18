# LocalMart — Local Store E-Commerce Platform

Production-grade, full-stack e-commerce platform for a local store, built with Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui, Prisma, PostgreSQL, and Clerk Authentication.

> **Status:** Group 1 of 15 — project scaffold. Database schema, auth, and feature modules are generated in subsequent groups.

## Tech Stack

- **Framework:** Next.js 14 (App Router, Server Actions, Server Components)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS + shadcn/ui + Lucide Icons
- **Auth:** Clerk (Customer / Admin roles)
- **Database:** PostgreSQL + Prisma ORM
- **Validation:** Zod + react-hook-form
- **State:** Zustand (cart), URL search params (filters/sort)
- **Payments:** Stripe
- **Uploads:** UploadThing
- **Email:** Nodemailer

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy the example file and fill in your own keys:

```bash
copy .env.example .env
```

You will need accounts/keys for:
- [Clerk](https://dashboard.clerk.com) — authentication
- PostgreSQL — local or hosted (e.g. Neon, Supabase, Railway)
- [Stripe](https://dashboard.stripe.com/apikeys) — payments (added in Group 8)
- [UploadThing](https://uploadthing.com/dashboard) — product image uploads (added in Group 5/11)

### 3. Set up the database

> Prisma schema arrives in **Group 2**. Once added, run:

```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

### 4. Run the dev server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

## Folder Structure

```
src/
├── app/            # Routes (App Router)
├── components/      # ui/ (shadcn), shared/, layout/, animations/
├── features/        # Feature-based modules (products, cart, orders, ...)
├── hooks/            # Shared React hooks
├── lib/              # prisma client, utils, constants
├── schemas/          # Shared Zod schemas
├── types/            # Shared TS types
├── actions/          # Cross-feature server actions
prisma/
├── schema.prisma     # (Group 2)
└── seed.ts           # (Group 2)
```

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | TypeScript check with no emit |
| `npm run prisma:studio` | Open Prisma Studio |
| `npm run prisma:seed` | Seed the database |

## Generation Roadmap

1. ✅ Project setup, config, dependencies
2. ✅ Prisma schema, migrations, seed
3. ✅ Clerk auth, middleware, protected routes
4. ✅ Landing page
5. ✅ Products module
6. ✅ Categories
7. ✅ Shopping cart
8. ✅ Checkout
9. ✅ Orders
10. ✅ Wishlist & Reviews
11. ✅ Admin dashboard
12. ✅ Inventory management
13. ✅ Search, filters, sorting
14. ✅ Notifications, coupons, email
15. ✅ Final testing, optimization, deployment

## Deployment

See [`DEPLOYMENT.md`](./DEPLOYMENT.md) for the full production setup guide (database, Clerk, UploadThing, email, Vercel).

## Testing

See [`TESTING.md`](./TESTING.md) for the manual QA checklist covering every module.
