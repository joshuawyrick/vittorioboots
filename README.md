# Vittorio Handcrafted Boots

Import joshuawyrick/vittorioboots in Bolt. Use Node 20+ and npm run dev (port 5173). No frontend dependencies. For hosting use npm run build and serve dist with directory index support. Rebuild for newly added routes and serve 404.html for missing paths. Run npm test before building. Tests rebuild dist in isolated demo configuration.

## Preview

With no environment variables, everything is a local simulation. Use Workshop login in the footer, then Media. No login or money transfer in this mode. Use invented customer data only. Browser storage is limited. To create an offline demo run node build.js then node preview.js. Download dist/preview.html and open in a browser.

The 14 numbered listings and USD prices come from the five owner-supplied collection screenshots. The shared catalog in supabase/functions/_shared/catalog.js replaces the provisional seed. Back up any pre-edition-2 catalog before saving from Admin. The next save persists the replacement products and groups. Rebuild after publishing edits. Inventory is unconfirmed and checkout defaults to workshop review.

## Connect a separate staging project

1. Use a fresh Supabase project. Apply supabase/migrations/202612290001_store.sql, then create the owner in Supabase Auth and grant the owner claim from the SQL editor using the verified account UUID. Disable open signup if unnecessary.

    update auth.users set raw_app_meta_data = coalesce(raw_app_meta_data,'{}'::jsonb) || '{"owner":true}'::jsonb where id = 'OWNER_UUID';

2. Set SUPABASE_URL and SUPABASE_ANON_KEY (legacy public anon JWT only) in the Bolt build environment. Set SITE_URL to the exact HTTPS origin without a trailing slash. Never put service keys or payment secrets there. Rebuild, sign in and save Storefront to initialize the shared catalog. Browser sessions expire, so sign in again as needed. Everything in catalog and the public photo bucket is public, including archived metadata and tags. Never include private files or customer information there.
3. Deploy supabase/functions/store from the Supabase CLI using supabase functions deploy store. The function accepts guest orders and verifies signed Stripe notifications itself. Set SITE_URL, STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET in Supabase function secrets. Use test keys first. Configure Stripe checkout.session.completed and checkout.session.async_payment_succeeded at https://PROJECT.supabase.co/functions/v1/store. Configure rate limits and abuse protection before public exposure.
4. By default all requests require review. Confirm the address, destination restrictions, capacity and all taxes and shipping, set the inclusive final total and select Quoted. Share the private order reference with the buyer. They use Track and their email to pay. Confirm Stripe settlement and the Paid stage before production. Record carrier and tracking when shipping. Refunds are issued externally and recorded manually. Restock manually if appropriate. For an expired session verify expiration in Stripe and clear the session field on the unpaid order before retrying with a renewed quote and new idempotency key.
5. DIRECT_US=yes in function secrets enables immediate Stripe Checkout for eligible US Buffalo or Roughout products marked Direct sale with stock and standard options. Only enable for products with verified all-inclusive pricing and replenishable stock. Capacity decrements at payment, with no reservation during checkout, so use quotes for limited inventory. Review payment exceptions and cancellations against Stripe. No automated tax, carrier, label, email or refund service is provisioned.
6. Test anonymous access, owner permissions, duplicate submissions, storage uploads, quotes, refunds and webhook delivery. Verify mobile and desktop, add approved legal and returns policies, map existing site redirects and retain backups. Set PUBLIC_LAUNCH=yes and rebuild only when ready. The live domain is not changed by this repository.

## Photos and organic search

Media accepts multiple JPEG, PNG or WebP files up to 6 MB each. Keep originals separately. Images are converted to WebP at up to 2200 pixels. Use a descriptive filename and natural alt text specific to the view. Captions appear in the gallery. Tags support search and are public metadata. Filter for missing alt or unused items. Change cover and gallery associations in Products and hero in Storefront. Removing a record leaves existing storage URLs intact. Connected renames write a new object and preserve the old one. Preview renames are local metadata only.

Rebuild after catalog changes for updated static titles, product JSON-LD, canonical URLs, image sitemap and initial HTML. Keep slugs stable. Set redirects before renaming collections. Catalog changes also load at runtime. If edits conflict, refresh before saving again.

## Scope

Owner tools include order stages, gross paid sales, customers, CSV export, products, basic stock, collections, media and homepage settings. Separate staff permissions, buyer accounts, promotions, automated fulfillment, margin reporting, shopping feeds, analytics and historical imports are outside this build.

## Custom shop

Use /custom-cowboy-boots or the legacy /#boots link. The leather and color preview is illustrative. Four shaft references, seven toe shapes and six heel heights are selectable. Use Media to upload approved assets and Custom shop in the dashboard to assign them. Check the proposed colors, fit ranges and approximate heights with Vittorio before going live. Alligator tail cut and lizard are inquiry only. Every custom cart item, including in a mixed order, requires workshop review. Request this design opens an email draft and does not save or send it automatically. Deploy the updated store function with its sibling _shared folder before enabling connected custom orders.

### Custom boot preview

The build prepends boot.js to the app. The SVG renderer draws an illustrative boot and detail views from the same five options recorded in the cart. Materials and embroidery use sample textures. Inquiry-only hides use a neutral fill. Size, width, custom text and natural hide variations are not simulated. These illustrations are not manufacturing patterns.

To substitute a photo of a completed design, upload an approved image through Media, add alt text and choose Custom shop → Finished pair photographs. Assign the exact leather, color, toe, heel and shaft combination. Check a second combination to confirm it returns to the illustration. The Photo button separately shows a general leather reference.

### WebGL designer and image archive

Open /custom-cowboy-boots to orbit the 3D estimate. Drag in both directions, pinch to zoom, or use the arrow keys, +, − and Home. Use Sole for the underside. The model retains the viewing angle when a choice changes. Sketch and detail views are available without WebGL. Pair displays a workshop photograph if an exact option match is assigned.

The procedural mesh is built in model.js. Material references include photo crops of the lion mane stitching, scrollwork and sole stamp. Hides are example textures. Hidden surfaces, construction and shape are modeled estimates, not scans. Width, size and free-text requests are order instructions only. Confirm the leather, last and shaft with the workshop before selling. For closer modeling, photograph the same boot from the front, rear, both sides, overhead and underneath alongside a scale, plus an evenly lit orbit with consistent focal length and exposure.

media-archive contains 62 unique WebP copies for 64 input files. Two duplicates share their copies. The archive is tracked in Git and excluded from dist. photos.json supplies workshop references only. Listings 01, 02, 04, 07, 10 and 12 use matching archive photos. The other eight use the 350 × 438 photo areas from the owner’s cards. Replace with matching high-resolution originals in Media when available.

## Product discovery and launch checks

The shopping pages are /mens-cowboy-boots and /womens-cowboy-boots. Nos. 03 and 13 are the labeled women's designs. The remaining twelve are grouped under Men for browsing pending owner verification. Check each product's Shopping page in Admin before launch. Both and Neither are supported. The original catalog names remain in Materials and construction. Earlier product URLs redirect to the new public paths. Saved IDs, images and prices stay stable. The one-time copy update preserves manual descriptions and stock.

The build writes HTML for shoppers and crawlers, including product facts, department listings, linked fit guides, social cards, breadcrumbs and a sitemap. Single-product material collections remain navigable with noindex. Keep preview noindex until the live domain and catalog are ready. The public robots file allows search crawlers, including OAI-SearchBot. Check that CDN or bot protection does not block legitimate crawlers. For verified direct sales only, an Offer includes price and stock. Quote-only listings deliberately have no declared online availability. Do not add invented reviews, policies or identifiers.

Use static directory indexes with the generated 404 page. Rebuild after catalog edits. Confirm live redirects from the previous site's URLs and use the canonical HTTPS hostname. Submit /sitemap.xml in Google Search Console and Bing Webmaster Tools. Check Rich Results Test, URL Inspection, mobile and desktop PageSpeed Insights on home, shop, both departments, a product and /custom-cowboy-boots. Measure LCP, INP and CLS with field data after launch. Verify compression, cache headers and image selection on the host. The bundled offline HTML is a review copy only.

responsive.json lists static WebP sizes, with 400 and 720 pixel variants for the six large catalog photos. Use a new source URL for replacement images. The live admin upload flow falls back to the original upload when no variants are provided. The hosting platform must support _headers for custom caching rules to take effect. The production test uses local fixture data only.

## Shopping URLs and editorial copy

Use the public paths in urls.js. The catalog slug remains an internal key for cart, stock and order continuity. The build generates 301 rules in dist/_redirects and static immediate redirects at the earlier paths. The preview server responds with HTTP 301. Verify status codes and query preservation on the deployed host. If it ignores _redirects, configure equivalent permanent rules at the edge. The offline preview uses hashes for navigation and never sends HTTP redirects.

Edit product buying advice and two questions in Admin → Products → Edit. The defaults in reading.json are keyed by internal product ID. The last array entry lists related boot numbers. Only active designs are linked. Rebuild after saving to update the initial HTML. Update comparisons if a referenced material changes. The full heel chart and six controls are visible without opening the optional toe guide.
