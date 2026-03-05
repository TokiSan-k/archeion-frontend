# Archeion — Frontend

Next.js frontend for the Archeion job application tracker. Connects to the [archeion-backend](https://github.com/your-username/archeion-backend) API.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Icons | Lucide React |
| Theme | Solarized (dark/light toggle) |
| Hosting | Vercel |

## Features

- **Solarized dark/light theme** — toggled per-session, persisted to `localStorage`
- **Auth guard** — unauthenticated users redirected to the info page
- **Add application form** — UJI, job link, company, category, country, city, status, email, resume upload, referral, notes
- **Resume upload** — 1 MB max; LOCAL mode triggers renamed browser download, CLOUD mode uploads to R2
- **Records page** — paginated list with expandable rows, status filter, company filter, category filter, inline status editing, delete, resume download button
- **Profile page** — manage companies & categories, toggle LOCAL/CLOUD storage mode

## Project Structure

```
archeion-frontend/
├── app/
│   ├── globals.css              # Solarized theme + Tailwind v4 @theme block
│   ├── layout.tsx               # Root layout (Inter font)
│   ├── info/page.tsx            # Public landing page
│   ├── (auth)/                  # Centered card layout (no navbar)
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   └── (app)/                   # Protected layout — auth guard + Navbar
│       ├── page.tsx             # Home: add application form
│       ├── records/page.tsx     # Paginated records list
│       └── profile/page.tsx     # Companies, categories, storage pref
├── context/
│   └── AuthContext.tsx          # User session (login/logout/register/refresh)
├── lib/
│   └── api.ts                   # Typed fetch wrapper for all API endpoints
└── components/
    ├── Navbar.tsx
    ├── StatusBadge.tsx          # Color-coded status chips (Solarized)
    └── ThemeToggle.tsx
```

## Getting Started

### 1. Clone & install

```bash
git clone https://github.com/your-username/archeion-frontend.git
cd archeion-frontend
npm install
```

### 2. Environment variables

Create `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

For production, point this at your Render.com backend URL.

### 3. Start the dev server

```bash
npm run dev
```

App runs at `http://localhost:3000`. Make sure the backend is also running.

## Deployment (Vercel)

1. Push to GitHub
2. Import the repo on [vercel.com](https://vercel.com)
3. Add environment variable: `NEXT_PUBLIC_API_URL=https://your-backend.onrender.com`
4. Deploy — Vercel auto-detects Next.js and handles everything else

## Notes

- **Resume upload limit:** 1 MB — enforced both client-side (instant feedback) and server-side (multer)
- **Resume naming convention:** `FirstLastname_UJI_YYYYMMDD.ext`
- **Storage modes:**
  - `LOCAL` — file downloaded to browser's Downloads folder with standardized name; filename stored in DB
  - `CLOUD` — file uploaded to Cloudflare R2; 15-minute presigned URL generated on download request

## License

MIT
