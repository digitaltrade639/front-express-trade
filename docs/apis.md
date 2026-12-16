# Frontend API Contract: Catalogue and Forms

This contract describes the API endpoints exposed by `app/services/api.ts`.
The four integrated forms use `NUXT_PUBLIC_FORMS_API_BASE`. Catalogue endpoints
use `NUXT_PUBLIC_API_BASE`.

## Conventions

- These public endpoints do not currently send authentication credentials.
- Responses use JSON and UTF-8.
- `id` values are strings in API responses.
- Image and document URLs may be absolute URLs or paths resolvable by the
  frontend (for example, `/media/products/switch.jpg`).
- Category and product slugs are URL-safe, lowercase identifiers. A product's
  `category` and `subcategory` fields are display names; use category/subcategory
  slugs for URL and query filtering.
- The frontend expects normal HTTP error statuses, especially `404` when a
  product slug does not exist.

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/categories` | List product categories and their subcategories |
| `GET` | `/products/` | List/filter/sort products |
| `GET` | `/products/{slug}/` | Return one product by its unique slug |
| `POST` | `/api/v1/enquiries/product/` | Submit a product enquiry |
| `POST` | `/api/v1/enquiries/contact/` | Submit a general contact enquiry |
| `POST` | `/api/v1/careers/apply/` | Submit a career application with resume |
| `POST` | `/meetings/request/` | Request a meeting (not yet connected to a form) |
| `POST` | `/api/v1/newsletter/subscribe/` | Request a newsletter subscription |

Form paths are relative to `NUXT_PUBLIC_FORMS_API_BASE`, which defaults to
`https://backend-express-trade.onrender.com`.

## `GET /categories`

Returns an array (not a paginated wrapper). Category ordering is the order
intended for display in the catalogue.

```json
[
  {
    "id": "6",
    "name": "Electrical Products",
    "slug": "electrical-products",
    "image": "/images/home/hero-4-electrical.png",
    "subcategories": [
      { "id": "61", "name": "Switches", "slug": "switches" }
    ]
  }
]
```

`subcategories` can be an empty array or omitted when a category has none.

## `GET /hero-slides`

Returns an array of homepage carousel slides. The frontend displays slides
where `enabled` is `true`.

```json
[
  {
    "id": "express",
    "enabled": true,
    "eyebrow": "Express Tradecom",
    "headline": "Modern Solutions for",
    "highlightedText": "Brighter Spaces.",
    "copy": "Explore lighting, ceiling fans, home automation and electrical products for homes and workplaces.",
    "ctaLabel": "Explore Products",
    "destination": "/products",
    "image": "/images/home/hero-1-express.png",
    "alt": "Modern living room with ring pendant lights",
    "mobileImagePosition": "right center"
  }
]
```

`mobileImagePosition` is optional. `destination` should be an internal path or a
valid URL understood by the frontend router.

## `GET /products/`

Returns `{ "items": Product[], "total": number }`. `total` is the count after
filters are applied and before pagination.

### Query parameters

| Name | Type | Meaning |
| --- | --- | --- |
| `category` | string | Category slug, e.g. `electrical-products` |
| `subcategory` | string | Subcategory slug, e.g. `switches` |
| `application` | string | One application value, e.g. `Residential` |
| `finish` | string | One finish value, e.g. `White` |
| `sort` | `name` \| `newest` | `name`: ascending by product name; `newest`: descending by `createdAt` |
| `page` | positive integer | One-based page number; defaults to `1` |

Combine supplied filters with AND semantics. For `application` and `finish`,
match a product when the requested value is present in its corresponding array.
String comparisons for these two filters should be case-insensitive.

The current frontend does not send a page size. Use a consistent server default
(20 items is suitable) when paginating; `total` must still report the full
filtered count. The current UI reads only `items` and `total`. When `sort` is
omitted, return a stable, curated catalogue order; the homepage displays the
first six products from this default order.

Example:

```http
GET /products/?category=electrical-products&application=Residential&sort=newest
```

Example response:

```json
{
  "items": [
    {
      "id": "6",
      "name": "Modular Switch - 6M",
      "slug": "modular-switch-6m",
      "category": "Electrical Products",
      "subcategory": "Switches",
      "image": "/images/home/hero-4-electrical.png",
      "gallery": ["/images/home/hero-4-electrical.png"],
      "brand": "Express",
      "description": "A modular switch for a clean, contemporary electrical finish.",
      "overview": "Modular Switch - 6M is designed for coordinated installation with compatible modular plates and accessories.",
      "application": ["Residential", "Commercial", "Hospitality"],
      "finish": ["White"],
      "features": ["Modular Format", "Smooth Operation", "Clean Finish", "Easy Installation"],
      "specs": {
        "Brand": "Express",
        "Category": "Electrical Products",
        "Application": "Residential / Commercial",
        "Mounting Type": "Wall mounted",
        "Material": "Electrical grade polymer",
        "Finish": "White"
      },
      "variants": [{ "name": "Module", "value": "6M" }],
      "documents": [],
      "createdAt": "2026-02-18"
    }
  ],
  "total": 1
}
```

## `GET /products/{slug}/`

Returns one `Product` object directly (not wrapped in `items` or `product`).
The `slug` is unique across products. Return `404 Not Found` for an unknown
slug.

The detail page also requests `/products/` with the product's category slug and
`sort=newest` to show related products, so category filtering and the list
response shape above are used on both listing and detail pages.

## Product fields

Every product response must provide the following fields:

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | Stable product identifier |
| `name` | string | Display name |
| `slug` | string | Unique URL identifier |
| `category` | string | Category display name |
| `subcategory` | string | Subcategory display name; use `""` when none |
| `image` | string | Primary product image URL/path |
| `gallery` | string array | Additional image URLs/paths; may be empty |
| `brand` | string | Brand display name |
| `description` | string | Short summary for cards and metadata |
| `overview` | string | Longer detail-page description |
| `application` | string array | Values used by application filtering |
| `finish` | string array | Values used by finish filtering |
| `features` | string array | Product highlights |
| `specs` | object of string values | Key/value technical specifications |
| `variants` | `{ name, value }[]` | Displayable options such as finish or module |
| `documents` | `{ name, url, type }[]` | Downloadable documents |
| `createdAt` | string | ISO 8601 date or datetime, used by `sort=newest` |
| `isAmbiance` | boolean | Optional flag for Ambiance products |

Allowed `documents[].type` values are `Datasheet` and `Catalogue`.

Each document may also carry `orientation`: `horizontal` (landscape) or `vertical` (portrait). The PDF viewer lays pages out accordingly; if it is missing, the viewer reads it from the first page.

## Form submission endpoints

The backend wraps successful form responses in a common JSON envelope. The
frontend displays its user-facing `message`.

```json
{
  "status": "success",
  "message": "Thank you. Your enquiry has been received.",
  "data": null
}
```

The form endpoints return `201 Created`, except newsletter subscribe, which
returns `202 Accepted`. The frontend handles non-2xx responses as failed
submissions.

### `POST /api/v1/enquiries/product/`

Sent from the product detail enquiry form.

```json
{
  "product": "modular-switch-6m",
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "phone": "+91 98765 43210",
  "preferred_contact": "call",
  "callback_at": "2026-12-01T09:00:00.000Z",
  "message": "Please share availability for a home project."
}
```

- `product` is the product slug; `name`, `email`, and `phone` are required.
- `preferred_contact` is `call`, `email`, or `google_meet`.
- `callback_at` is an optional ISO 8601 date-time and must be in the future.
- `message` is optional.

### `POST /api/v1/enquiries/contact/`

Sent from the Contact page.

```json
{
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "phone": "+91 98765 43210",
  "message": "I need help choosing products for a project."
}
```

`name`, `email`, and `message` are required. `phone` is optional.

### `POST /api/v1/careers/apply/`

Sent from the Careers page as `multipart/form-data`.

The form includes `name`, `email`, `phone`, optional `message`, and the actual
selected file under `resume`. Name, email, phone, and resume are required.
Resume files must be PDF, DOC, DOCX, or an image and no larger than 5 MB.

### `POST /meetings/request/` (contract proposal)

The service function exists, but no current page calls it. The Contact page's
Google Meet action is currently an email link, not an API submission. Proposed
JSON body if this endpoint is implemented:

```json
{
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "phone": "+91 98765 43210",
  "preferredDateTime": "2026-12-01T14:30:00+05:30",
  "message": "Discuss lighting options for a new project."
}
```

This payload is not sent by the current UI; confirm it with the frontend owner
before implementation.

### `POST /api/v1/newsletter/subscribe/`

```json
{
  "email": "aarav@example.com",
  "consent": true
}
```

Both fields are required. The footer sends the request only after consent is
checked. A successful response means a confirmation email has been requested;
the visitor must follow its link to complete the subscription.

## Frontend integration checklist

- Set `NUXT_PUBLIC_FORMS_API_BASE` to the backend origin; do not append an
  endpoint path to the setting. The default is the Express Tradecom API origin.
- Allow the frontend origin in CORS for local development and deployment.
- Ensure `category`/`subcategory` slugs match the values returned by
  `/categories`.
- Ensure product `category` names and slugs consistently identify the same
  category; the frontend builds product URLs from the category display name.
- Keep media URLs publicly readable by the browser.
- Allow the frontend origin and required `GET`/`POST` methods in CORS.
