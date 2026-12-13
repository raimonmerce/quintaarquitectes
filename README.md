# Quinta Arquitectes

The site and Payload CMS run together as a Next.js application. Payload stores project records in Cloudflare D1 and uploaded images in Cloudflare R2.

Use Node 22.23.5+ or 24.22.3+. OpenNext warns that Windows builds may be unreliable; use WSL for Cloudflare builds and deployment.

## Local setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and set `PAYLOAD_SECRET` to a private random value.
3. Create a D1 database named `quintaarquitectes` and an R2 bucket named `quintaarquitectes-media`.
4. Put the D1 database ID in both `wrangler.jsonc` and `wrangler.remote.jsonc`.
5. Apply the included Payload schema migration to local Wrangler storage with `npm run cf:migrate:local`.
6. Import the existing project records and images with `npm run cf:seed:local`.
7. Start the website and CMS with `npm run dev`.

The site is served at `/quintaarquitectes/projects`. The Payload admin is at `/admin`; create the first user there. The Projects REST endpoint is `/api/projects`. Name, description, and location have Catalan (`cat`), Spanish (`es`), and English (`en`) translations. The CMS uses `key`, date, type, state, thumbnail, and gallery fields from the former project data.

`npm run cf:seed:local` is safe to rerun: project and media records are matched by their project key and source image path. To populate the live database instead, run `npm run cf:migrate:remote` followed by `npm run cf:seed:remote`.

When collection schemas change, create and commit a new migration with `npm run cf:migrate:create -- <migration-name>`, then apply it locally or remotely.

## Cloudflare

The Worker uses a D1 binding named `DB` and an R2 binding named `R2`. Create the resources with Wrangler (`wrangler d1 create quintaarquitectes` and `wrangler r2 bucket create quintaarquitectes-media`), then replace the D1 ID placeholder in both Wrangler configs. Set `PAYLOAD_SECRET` as a Worker secret before deployment. `PAYLOAD_PUBLIC_SERVER_URL` is configured as a non-secret Worker variable in `wrangler.jsonc`. Payload password hashing is configured to 100,000 PBKDF2 iterations because Cloudflare Workers do not support the default 600,000.

Use `npm run cf:preview` for a local Worker preview and `npm run cf:deploy` to apply remote schema migrations and deploy. Cloudflare account setup and the required Workers plan are managed outside this repository.

## Validation

- `npm run lint`
- `npm run build`
