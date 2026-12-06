# SEREIN test

Eight-page fictional skin and hair care brand built with ChatGPT Sites, Vinext, React, D1 and R2. Owner-only review site; do not change audience without approval.

## Owner editing

Open `/studio` while signed into the site's owning ChatGPT account. Runtime secret `OWNER_EMAIL` identifies the authorised email; all administrative reads and writes check it server-side. No initial registration or public owner-claim endpoint exists. A missing secret denies editing.

- Products: Add item, enter title and description, upload JPEG/PNG/WebP (5 MB maximum), select Published and Save & publish.
- Homepage banner: select the existing banner, change its title/message/destination, Save & publish.
- Featured items: edit a product or treatment and check Feature on homepage.
- Journal: Add article, enter title/summary/body with blank lines between paragraphs. Save draft, then reopen and select Published to publish.
- Treatments, equipment, events and announcements use the same forms. Delete asks for confirmation and creates a database tombstone.

D1 records override illustrative defaults. Drafts are filtered out of public reads and rendering. Public pages query current data at request time and refresh on window focus. R2 uploads are immutable media assets. Do not store sensitive documents in product imagery. Removing an image reference does not destroy its R2 object.

WhatsApp is intentionally a clearly labelled placeholder dialogue. No messages, payments, shopping cart or account system for purchasing are implemented.

## Validation

`node --experimental-strip-types --test tests/content.test.ts`
`node node_modules/typescript/bin/tsc --noEmit`
Use the Sites skill build helper for production. Database schema lives in `db/schema.ts`; immutable generated migrations are in `drizzle/`.

## Imagery

Built-in ImageGen was used for six project images in `public/images/`. Prompt direction: realistic editorial photography, warm ivory stone, olive and espresso, restrained luxury; hero natural skin portrait, three fictional SEREIN products, a hands-and-oil ritual still life and a professional task lamp. The full authored directions are retained in `DESIGN.md`.
"# DC-COSMO" 
