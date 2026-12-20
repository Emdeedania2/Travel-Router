# travel
# TRAVEL ROUTER

A metasearch platform for flights and trains in Nigeria. Compare prices, find the best routes, and book with confidence.

## Features

- Search flights and trains
- Best Value, Price sorting
- Personalized recommendations
- Recent searches
- Travel plans (Pro)
- Price alerts (Pro)
- Dark mode
- Admin panel

## Tech Stack

- Next.js 14
- React
- Tailwind CSS
- Prisma (PostgreSQL)
- Redis (Upstash)
- Travelpayouts API
- Flutterwave

## Setup

1. Clone the repository
2. Copy `.env.example` to `.env.local` and fill in your credentials
3. Install dependencies: `npm install`
4. Set up database: `npx prisma db push`
5. Seed data: `npm run db:seed`
6. Run development: `npm run dev`

## Environment Variables

See `.env.example` for all required variables.

## Deployment

Deploy to Vercel with your environment variables configured.

## License

Proprietary