This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Admin dashboard

Go to `/admin/login` and log in with the admin email/password to add,
edit or delete projects, and control which projects show on the
homepage (featured, visible, order). Projects are stored in MongoDB
(`portfolio_projects` collection). If the database is not connected,
the homepage falls back to the static list in `src/data/projects.ts`.

Set these environment variables in Vercel (see `.env.example`):
`ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SESSION_SECRET`, `MONGODB_URI`.
Never commit real values.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Admin Dashboard

`/admin` lets Rahad add/edit/delete projects and control which ones
show on the homepage (featured, visible, order). Login uses
[Better Auth](https://www.better-auth.com) email + password stored
in MongoDB. Public sign-up is disabled: only the emails in
`ADMIN_EMAIL` / `ADMIN_EMAILS` can log in, all with the shared
`ADMIN_PASSWORD`. The Better Auth account is created automatically
on first login — no setup script needed.

Environment variables (set in Vercel, see `.env.example`):

- `ADMIN_EMAIL` — main admin login email
- `ADMIN_EMAILS` (optional) — extra admin emails, comma-separated
- `ADMIN_PASSWORD` — shared admin password
- `BETTER_AUTH_SECRET` — long random secret (`openssl rand -hex 32`);
  old `SESSION_SECRET` name also works as fallback
- `BETTER_AUTH_URL` — `https://rahad-one-lac.vercel.app`
- MongoDB: full connection string in `MONGODB_URI` or `MONGO_URL`,
  or `MONGO_USR` + `MONGO_PASS` + `MONGO_CLUSTER` (optional `MONGO_DB`)
