# Pixel Craft website (Phases 1 and 2)

## Run it
Needs Node.js 20.9 or newer.

    npm install
    npm run dev        # http://localhost:3000

Production: `npm run build && npm start`. Set NEXT_PUBLIC_SITE_URL to your real domain (see .env.example).

## Chatbot
`components/Assistant.tsx`: scripted answers and a request form. Requests are saved to the database and can also be sent by WhatsApp or email. It is not an AI model.

## Owner dashboard (/admin)
1. Run `supabase/002_bookings.sql` once, after `schema.sql`.
2. Supabase > Authentication > Users > Add user (tick auto confirm).
3. SQL Editor: `insert into public.admins select id from auth.users where email = 'OWNER_EMAIL';`
4. After publishing, set Authentication > URL Configuration > Site URL to your domain and add `https://your-domain/admin` to Redirect URLs (needed for password reset).
Also turn off new user sign-ups in Authentication settings.

Not in the dashboard yet: testimonials, website settings, analytics, chatbot logs, two-factor login.

## Security
Run `supabase/003_security.sql` after the other two files. The dashboard then needs a password and an authenticator code.
Lost your phone? In the Supabase SQL Editor: `delete from auth.mfa_factors where user_id = (select id from auth.users where email = 'OWNER_EMAIL');`

## Bot check (Cloudflare Turnstile)
1. Cloudflare > Turnstile > add widget for your domain.
2. Supabase > Edge Functions > Secrets: `TURNSTILE_SECRET_KEY`. Deploy `submit-booking` with JWT verification off.
3. Set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` in Netlify and redeploy.
4. After a test booking works, run `supabase/004_turnstile.sql`.

## Client emails
Run `supabase/005_notifications.sql`, deploy `notify-client` (JWT verification off; it checks the owner itself), and add the secret `GMAIL_APP_PASSWORD` (a Google app password for the business Gmail).

WhatsApp: add `WHATSAPP_TOKEN` and `WHATSAPP_PHONE_ID` secrets and get a Utility template named `booking_update` (language English) approved with this body:

    Hello {{1}}, your Pixel Craft request {{2}} is now {{3}}. {{4}} Reply to this message if you have questions.

## Edit text
Services, contact details and links: `lib/site.ts`. Page sections and FAQ: `app/page.tsx`.

## Done
Design system, navigation, 3D hero, scroll animations, home page sections, footer, WhatsApp and email links, SEO basics.

## Portfolio (Phase 2): connect Supabase
1. Supabase > SQL Editor > New query: paste all of `supabase/schema.sql` and Run (once).
2. Copy `.env.example` to `.env.local`. Add the Project URL and the publishable key. Never the secret key.
3. Restart `npm run dev` (rebuild in production).

Until the dashboard (Phase 3) exists, add projects in Supabase:
- Storage > portfolio: upload images or short videos (50 MB each), then copy the public URL.
- Table Editor > projects: add a row (category, slug such as `wedding-film-01`, title, cover_url). Set status to `published`.
- Table Editor > project_media: add rows with kind `image` or `video` and the URL (YouTube links work).
Changes show on the site within about a minute (refresh twice).
To add a new category, add a row in project_categories.

## Not built yet
Owner dashboard (/admin), booking form, chatbot,
automatic WhatsApp/email/Calendar notifications, testimonials, privacy policy, terms, social links.

Check the "How it works" and FAQ wording: it was drafted for you and must match how you really work.

## Accounts to arrange for later phases
- Supabase (database, login, file storage)
- Vercel or similar (hosting) and a domain
- Meta WhatsApp Business Platform: business account, a sending number, approved message template
- Resend or SendGrid (email; a verified domain is needed to send to clients)
- Google Cloud project with the Calendar API and OAuth
- An AI API key for the chatbot
