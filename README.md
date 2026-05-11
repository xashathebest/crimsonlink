# CrimsonLink

Modern mobile-first campus community and real-time chat MVP for college students.

## Stack

- Expo React Native + TypeScript
- NativeWind glassmorphism UI
- Express + Socket.IO API
- Supabase Auth, Postgres, Realtime, and Storage
- Prisma schema for database modeling
- Zustand, Zod, React Hook Form

## Structure

```txt
crimsonlink/
  mobile/   Expo app
  backend/  Express API, Prisma, Socket.IO, Supabase SQL
```

## Quick Start

```bash
cd mobile
npm install
npm start
```

```bash
cd backend
npm install
npm run dev
```

Apply `backend/supabase/schema.sql` in the Supabase SQL editor, then set `DATABASE_URL` in `backend/.env` if you want Prisma migrations/introspection.

