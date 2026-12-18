# Rod Ian Pasubillo — Portfolio

A responsive Next.js portfolio with a Supabase-protected administration area, mandatory TOTP two-factor authentication, editable navigation and content, and PostgreSQL persistence.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000` for the portfolio and `http://localhost:3000/admin/login` for secure content settings.

## Environment setup

1. Copy `.env.example` to `.env.local`.
2. Set `DATABASE_URL` to the Supabase PostgreSQL connection string.
3. Add the Supabase project URL and publishable key.
4. Set `ADMIN_EMAIL` to the exact email of the authorized Supabase Auth user.
5. Run the database migration:

```bash
npm run db:migrate
```

Restart the development server after changing environment variables. Sign in with the configured Supabase user. The first login enrolls a TOTP authenticator; all admin pages and content API mutations require the resulting AAL2 session.

Never commit `.env.local`. It is ignored by Git.

## Deployment

Push the repository to GitHub, then import it into Vercel. Add all four environment variables from `.env.local` to the Vercel project under Settings → Environment Variables. GitHub Pages is not suitable for this project because the portfolio uses server-rendered routes, authentication middleware, an API route, and PostgreSQL.

Before publishing, replace the template projects and articles in Admin, then add the real email address, résumé URL, and live project/article URLs.

## Verification

```bash
npm run lint
npm run build
```
