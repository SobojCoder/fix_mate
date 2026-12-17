# FixMate — Frontend

FixMate is a home-repair marketplace where customers can find verified technicians, book repair services, and pay online. Technicians can publish and manage their services, while admins approve services and monitor bookings and payments.

- **Live app:** https://fixmate-ruddy.vercel.app
- **Backend API:** https://fixmateserver-three.vercel.app
- **Frontend repository:** https://github.com/SobojCoder/fix_mate
- **Backend repository:** https://github.com/SobojCoder/fix_mate_server

## Admin credentials

Admin passwords are not stored in this repository. Add the demo account before sharing the README with evaluators:

| Role  | Email           | Password           |
| ----- | --------------- | ------------------ |
| Admin | `<admin email>` | `<admin password>` |

To create or promote an admin account:

1. Sign up normally on the live app.
2. In MongoDB (`FixMate` database → `user` collection), set `role: "admin"` and `accountType: "admin"` on that user.
3. Sign out and sign in again. `/dashboard/admin` and the admin-only API routes will then be available.

## Key features

### Public

- Landing page with featured services, categories, and how-it-works sections.
- Services page with search, category/mode filters, and price/newest sorting.
- Service details page with images, pricing, technician information, and booking form.
- About, FAQ/contact-style sections, dark/light theme, and responsive layout.

### Authentication

- Email + password sign-up/sign-in through Better Auth.
- Google and GitHub social sign-in.
- Session-aware navbar and profile menu.
- Protected dashboard/profile routes: logged-out users are redirected to `/sign-in` with a `callbackUrl` and returned to the page they came from after login.
- Role-based dashboards for Customer, Technician, and Admin accounts.
- JWT access tokens (`/api/auth/token`) sent as `Authorization: Bearer <token>` to the Express API.

### Customer

- Customer dashboard overview.
- Book a repair service (phone, address, preferred date, problem description).
- My bookings page with status tracking (Requested → Accepted → In Progress → Completed/Rejected) and cancellation.
- Saved services, stored per user in `localStorage`.
- Payment history and Stripe Checkout for completed bookings.

### Technician

- Technician dashboard overview.
- Create, edit, and delete services with image upload.
- View incoming service requests and update their status.
- Earnings/payment history.

### Admin

- Admin dashboard overview.
- Approve or reject technician services (pending/approved/rejected/all filters).
- View every booking on the platform.
- Manage users and assign the `technician` or `admin` role.
- View all transactions/payments.

### Profile and media

- Edit name, phone, area, and bio.
- Profile image upload through ImgBB.

## Tech stack

- **Framework:** Next.js 16 (App Router, React Server Components, route handlers, Proxy)
- **UI:** React 19, Tailwind CSS v4, shadcn/base-ui primitives, lucide-react, react-icons
- **Auth:** Better Auth with MongoDB adapter, admin plugin, JWT plugin, Google/GitHub OAuth
- **Database:** MongoDB (Better Auth data)
- **Payments:** Stripe Checkout
- **Notifications:** react-hot-toast

## npm packages used

### Dependencies

| Package                   | Purpose                                                              |
| ------------------------- | -------------------------------------------------------------------- |
| `next`                    | App Router, server components, API route handlers, auth proxy         |
| `react`, `react-dom`      | UI runtime                                                           |
| `better-auth`             | Email/password + social auth, sessions, admin and JWT plugins         |
| `@better-auth/mongo-adapter` | Stores Better Auth users/sessions in MongoDB                      |
| `mongodb`                 | MongoDB driver used by the Better Auth configuration                 |
| `stripe`                  | Server-side Stripe helpers                                           |
| `@stripe/stripe-js`       | Stripe client-side helpers                                           |
| `tailwindcss`             | Utility-first styling                                                |
| `@tailwindcss/turbopack`  | Tailwind loader for Turbopack                                        |
| `tw-animate-css`          | Animation utilities                                                  |
| `lucide-react`            | Icon set                                                             |
| `react-icons`             | Additional brand/social icons                                        |
| `react-hot-toast`         | Toast notifications                                                  |
| `shadcn`                  | shadcn CLI/component tooling                                         |
| `@base-ui/react`          | Accessible UI primitives used by shadcn components                   |
| `class-variance-authority`| Component variant styles                                             |
| `cn`                      | Class-name merging helper                                            |

### Dev dependencies

| Package                     | Purpose                              |
| --------------------------- | ------------------------------------ |
| `typescript`                | Type checking                        |
| `@types/node`               | Node.js types                        |
| `@types/react`, `@types/react-dom` | React types                   |
| `eslint`                    | Linting                              |
| `eslint-config-next`        | Next.js ESLint rules                 |
| `babel-plugin-react-compiler` | React Compiler support             |

## Project structure

```text
src/
├── app/                 # Routes, layouts, API route handlers
│   ├── (auth)/          # Sign-in / sign-up
│   ├── dashboard/       # Customer, technician, admin dashboards
│   ├── services/        # Service listing and details
│   ├── api/             # Auth, upload, admin user route handlers
│   ├── profile/         # Profile page
│   ├── success/, cancel/ # Stripe return pages
│   └── unauthorized/    # Role mismatch page
├── components/          # Navbar, footer, dashboard, services, home sections, UI
├── fetch/               # API clients (services, bookings, payments, auth token, upload)
├── api/                 # Server-side API helpers
├── lib/                 # Auth config, callback helpers, theme, Stripe, utilities
├── types/               # Shared TypeScript types
└── proxy.ts             # Auth guard for /dashboard and /profile
```

## Getting started

### Requirements

- Node.js 20+
- npm
- A MongoDB database (the same one used by the backend/Better Auth)

### Install and run

```bash
npm install
npm run dev
```

Open http://localhost:3000.

### Available scripts

| Command             | Description                              |
| ------------------- | ---------------------------------------- |
| `npm run dev`       | Start the Turbopack development server   |
| `npm run build`     | Create a production build                |
| `npm start`         | Serve the production build               |
| `npm run lint`      | Run ESLint                               |
| `npx tsc --noEmit`  | Type-check the project                   |

### Environment variables

Create `.env.local` (or `.env`) and provide:

| Variable                          | Purpose                                              |
| --------------------------------- | ---------------------------------------------------- |
| `BETTER_AUTH_SECRET`              | Secret used by Better Auth                           |
| `BETTER_AUTH_URL`                 | Public URL of this frontend (e.g. `http://localhost:3000`) |
| `BETTER_AUTH_DB_URL`              | MongoDB connection string for Better Auth            |
| `NEXT_PUBLIC_API_BASE_URL`        | Express API URL (e.g. `http://localhost:5000`)       |
| `STRIPE_SECRET_KEY`               | Stripe secret key                                    |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key (client-side, if used)     |
| `IMGBB_API_KEY`                   | ImgBB API key for profile/service image uploads      |
| `BETTER_AUTH_GOOGLE_CLIENT_ID`    | Google OAuth client ID                               |
| `BETTER_AUTH_GOOGLE_CLIENT_SECRET`| Google OAuth client secret                           |
| `BETTER_AUTH_GITHUB_CLIENT_ID`    | GitHub OAuth client ID                               |
| `BETTER_AUTH_GITHUB_CLIENT_SECRET`| GitHub OAuth client secret                           |

> Never commit real secrets. `.env*` files are gitignored.

## Related repositories

- Frontend: https://github.com/SobojCoder/fix_mate
- Backend: https://github.com/SobojCoder/fix_mate_server
