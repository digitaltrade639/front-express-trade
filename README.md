# Express Tradecom Frontend

Nuxt 3/4, Vue 3, TypeScript and Vuetify frontend for the Express Tradecom enquiry-led catalogue.

## Setup

Requires Node.js 22.22+ or a compatible current LTS release.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Environment variables

Create `.env`:

```env
NUXT_PUBLIC_API_BASE=
NUXT_PUBLIC_FORMS_API_BASE=https://backend-express-trade.onrender.com
NUXT_PUBLIC_WHATSAPP_NUMBER=
NUXT_PUBLIC_GA4_ID=
NUXT_PUBLIC_CONTACT_EMAIL=hello@expresstradecom.com
```

- `NUXT_PUBLIC_API_BASE`: leave empty for mock data. Set to the Django REST base URL to enable live API calls.
- `NUXT_PUBLIC_FORMS_API_BASE`: base URL for the live careers, contact, product enquiry, and newsletter forms. Defaults to the Express Tradecom API.
- `NUXT_PUBLIC_WHATSAPP_NUMBER`: international WhatsApp number without `+` or punctuation.
- `NUXT_PUBLIC_GA4_ID`: GA4 measurement ID. Analytics is loaded only after cookie consent.
- `NUXT_PUBLIC_CONTACT_EMAIL`: publicly visible contact email.

## Mock to live API

Mock content is in `app/data/mock.ts`. API-shaped functions are in `app/services/api.ts`. The four integrated forms use `NUXT_PUBLIC_FORMS_API_BASE`; catalogue data stays on mock data unless `NUXT_PUBLIC_API_BASE` is configured.

For the catalogue, homepage slides, and form API endpoints, request/response
examples, and field requirements, see [Frontend API Contract](./docs/product-category-api.md).

## Structure

- `app/components`: reusable layout, cards, forms and consent components
- `app/composables`: visitor type and analytics helpers
- `app/data`: mock CMS-ready content
- `app/layouts`: shared layout
- `app/pages`: route pages
- `app/plugins`: consent-gated analytics
- `app/services`: mock/live API boundary
- `app/types`: strict domain types
- `public/images/home`: hard-coded public URLs used for hero, category and sample product imagery

Replace the sample imagery in `public/images/home` with approved final photography using the same filenames, or update the URLs in `app/data/mock.ts`. No public prices are shown.
