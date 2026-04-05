# Village Canopy

Village Canopy is a full-stack eco-tourism homestay management and booking platform for Wayanad. The project combines a Next.js frontend, an Express API, and a Supabase-backed PostgreSQL database.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js 14, Tailwind CSS, TypeScript |
| Backend | Node.js, Express.js |
| Database | PostgreSQL via Supabase |
| Auth | JWT plus Supabase Auth |
| Payments | Razorpay (planned) |
| AI Chatbot | OpenAI GPT-4o-mini |
| Maps | Google Maps API |
| Currency | ExchangeRate-API |
| Storage | Cloudinary (planned) |
| Deployment | Vercel for frontend, Render for backend |

## Project Structure

```text
village-canopy/
|-- database/
|   `-- schema.sql
|-- backend/
|   |-- src/
|   |   |-- index.js
|   |   |-- config/
|   |   |-- controllers/
|   |   |-- middleware/
|   |   |-- routes/
|   |   `-- services/
|   |-- .env.example
|   `-- package.json
|-- frontend/
|   |-- src/
|   |   |-- app/
|   |   |-- components/
|   |   |-- lib/
|   |   `-- types/
|   |-- .env.local.example
|   `-- package.json
`-- README.md
```

## Setup Guide

### 1. Create Supabase resources

1. Create a project at [supabase.com](https://supabase.com).
2. Open the SQL Editor and run the contents of `database/schema.sql`.
3. Copy the project URL and service role key from `Settings -> API`.
4. Copy the anon key for frontend use.

### 2. Start the backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

Fill in `.env` before starting the server.

Required backend variables:

```env
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_SERVICE_KEY=eyJ...
JWT_SECRET=any-long-random-string
OPENAI_API_KEY=sk-...
GOOGLE_MAPS_API_KEY=...
EXCHANGE_RATE_API_KEY=...
FRONTEND_URL=http://localhost:3000
```

The backend runs on `http://localhost:5000` by default.

### 3. Start the frontend

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```

Required frontend variables:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

The frontend runs on `http://localhost:3000` by default.

### 4. Create an admin user

After signing up, promote your account in Supabase:

```sql
UPDATE public.users
SET role = 'admin'
WHERE email = 'your@email.com';
```

Then sign in and visit `/admin`.

### 5. Seed initial inventory

Use the admin dashboard to add rooms, experiences, and slots so the public flows have data to show.

## API Endpoints

### Auth

| Method | Route | Auth |
| --- | --- | --- |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | JWT |
| PUT | `/api/auth/profile` | JWT |

### Rooms

| Method | Route | Auth |
| --- | --- | --- |
| GET | `/api/rooms` | Public |
| GET | `/api/rooms/:id` | Public |
| GET | `/api/rooms/availability` | Public |
| GET | `/api/rooms/recommendations` | Public |

### Bookings

| Method | Route | Auth |
| --- | --- | --- |
| GET | `/api/bookings/estimate` | Public |
| GET | `/api/bookings` | JWT |
| POST | `/api/bookings` | JWT |
| GET | `/api/bookings/:id` | JWT |
| PATCH | `/api/bookings/:id/cancel` | JWT |

### Experiences

| Method | Route | Auth |
| --- | --- | --- |
| GET | `/api/experiences` | Public |
| GET | `/api/experiences/:id` | Public |
| GET | `/api/experiences/slots` | Public |

### Travel

| Method | Route | Auth |
| --- | --- | --- |
| GET | `/api/travel/options` | Public |
| GET | `/api/travel/hubs` | Public |

### Currency

| Method | Route | Auth |
| --- | --- | --- |
| GET | `/api/currency` | Public |
| GET | `/api/currency/rates` | Public |
| GET | `/api/currency/convert` | Public |

### Chat

| Method | Route | Auth |
| --- | --- | --- |
| POST | `/api/chat` | Public |

### Admin

All admin endpoints require a valid admin JWT.

| Method | Route |
| --- | --- |
| GET | `/api/admin/stats` |
| GET | `/api/admin/bookings` |
| PATCH | `/api/admin/bookings/:id` |
| POST | `/api/admin/rooms` |
| PUT | `/api/admin/rooms/:id` |
| POST | `/api/admin/experiences` |
| POST | `/api/admin/slots` |
| PATCH | `/api/admin/slots/:id/guide` |
| GET | `/api/admin/meals` |

### Health

| Method | Route | Auth |
| --- | --- | --- |
| GET | `/api/health` | Public |

## Deployment

### Frontend on Vercel

```bash
cd frontend
npx vercel --prod
```

Configure the frontend environment variables in Vercel.

### Backend on Render

1. Create a new web service for the `backend/` directory.
2. Set the build command to `npm install`.
3. Set the start command to `node src/index.js`.
4. Add the backend environment variables from `.env`.

### Database on Supabase

No separate deployment step is needed beyond your hosted Supabase project.

## Feature Checklist

- [x] Room browsing
- [x] Experience browsing with category filter
- [x] Room availability checking
- [x] Dynamic pricing
- [x] Booking flow with meal preferences
- [x] JWT authentication
- [x] Guest dashboard
- [x] Admin dashboard for stats, bookings, and meals
- [x] Admin room and experience creation
- [x] AI chatbot
- [x] Currency switching and conversion
- [x] Travel planner
- [x] Rule-based room recommendations
- [x] Security middleware with rate limiting, CORS, and Helmet
- [ ] Razorpay payment integration
- [ ] Image uploads via Cloudinary
- [ ] Guest reviews
- [ ] Email notifications

## License

MIT
