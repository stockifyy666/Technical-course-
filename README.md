# Stockifyy — Technical Analysis Course

Next.js 16 · Tailwind CSS 4 · Supabase

## Setup (5 minutes)

1. Create a project at https://supabase.com.
2. In **SQL Editor**, run everything in `supabase/schema.sql`.
3. Fill in `.env.local` from **Project Settings → API**:
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
4. Create the default admin (uses `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env.local`):
   `npm run seed`
5. Optional: **Authentication → Sign In / Providers → Email** → turn off *Allow new users to sign up* (only you create accounts).
6. `npm install` then `npm run dev` → http://localhost:3000

## How it works

- **Admin** (`/admin`): create student accounts, add MCQs (one at a time or bulk paste), see every result and each student's answers, reset or delete a student.
- **Student** (`/student`): starts the test and gets 20 random questions from the bank in random order (add more than 20 so papers differ). Progress auto-saves. Submit unlocks after all 20 are answered; the score and answer review appear immediately.
- Correct answers never reach the student's browser before they submit; grading happens on the server.

Change the number of questions in `lib/config.ts`.
