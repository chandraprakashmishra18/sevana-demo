# Sevana fictional demo data

This package includes a repeatable seed for a **separate local PostgreSQL database named `sevana_demo`**. All names, email addresses, phone numbers, organizations, campaigns, products, camps and contact messages created by this seed are fictional. No real donor payments or bank transactions are created.

## Demo accounts

All four accounts use the same local-only password: `SevanaDemo@2026`.

| Role | Email |
|---|---|
| Platform admin | `admin@sevana.demo` |
| NGO owner | `ngo.owner@sevana.demo` |
| Community organization owner | `school.owner@sevana.demo` |
| Individual / volunteer | `donor@sevana.demo` |

These credentials are deliberately public demo credentials. **Never use them in production or expose a demo instance publicly.**

## Safe setup

1. Create a new, empty PostgreSQL database named exactly `sevana_demo`. Do not point this demo setup at `sevana_community` or any production database.
2. In `backend`, copy `.env.demo.example` to `.env` and replace the local PostgreSQL username/password. Keep the database name `sevana_demo`.
3. Install backend dependencies with `npm ci`.
4. Generate Prisma Client with `npx prisma generate`.
5. Apply the repository migrations to this dedicated demo database with `npx prisma migrate deploy`.
6. Run `npm run seed:demo`.
7. Start the backend with `npm start` and the frontend from `sevana-platform` with `npm run dev`.

The seed script checks the database name and refuses to run unless it is exactly `sevana_demo`. It uses stable IDs and upserts, does not truncate tables, and is safe to rerun. The script is not a migration and does not alter the production database.

## Included records

- One platform admin, one individual/volunteer, and two organization owners
- Two fictional organizations in Mumbai and Bengaluru (one verified, one pending)
- Organization memberships
- Two marketplace products and a demo category
- Two active sample campaigns (no payments or real donations)
- Two published sample camps and one volunteer registration
- One synthetic contact message for the admin inbox

This seed supports a realistic preview of the primary user, organization, admin, camps and marketplace views. It does not fabricate successful Cashfree transactions, verified identity documents, live bank settlements, or cloud-storage scan results.
