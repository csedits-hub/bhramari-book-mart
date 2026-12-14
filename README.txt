BHRAMARI BOOK MART — INK & PAPER LUXURY EDITION
Owner-friendly online inventory edition

CUSTOMER PAGES
- index.html: homepage, interactive 3D book stage, categories and featured books
- catalog.html: searchable catalogue and filters
- novels-bhajana.html: novels and devotional books
- reference-guides.html: dictionaries and competitive exam guides
- kids-crafts.html: colouring and craft books
- wellness-culinary.html: herbal and food books
- checkout.html: cart, delivery calculation, UPI/QR link, card/netbanking demo, COD and WhatsApp ordering
- about-contact.html: store information and contact links

OWNER TOOLS
- admin.html: owner dashboard with add/edit/delete, cover upload, prices, stock, featured status, inventory export/import
- admin.js: owner interface
- cloud-config.js: paste Supabase Project URL and anon/public key here; set BBM_PUBLIC_UPI_ID to the shop owner’s verified real UPI ID for public checkout
- cloud-store.js: online catalogue and image storage integration
- supabase-setup.sql: database and secure access policies
- SETUP-ONLINE-STORE.md: step-by-step Supabase and Vercel setup

HOW TO PREVIEW LOCALLY
1. Extract this folder and open it in VS Code.
2. Run index.html using Live Server.
3. Open admin.html in the same Live Server host/port.
4. With blank cloud config, admin uses local browser storage only.

HOW TO ENABLE ONLINE BOOK UPDATES
1. Create a Supabase project.
2. Run all SQL in supabase-setup.sql in Supabase SQL Editor.
3. Create the owner's account under Authentication > Users.
4. Add that user's UUID to public.book_admins (see SETUP-ONLINE-STORE.md).
5. Add Supabase Project URL and anon/public key to cloud-config.js. Never use a service-role/secret key in browser code.
6. Deploy the entire folder to Vercel.
7. Visit /admin.html and sign in. Books and cover photos will then sync across customer devices.

EXACT STORE DETAILS
Bhramari Book Mart
Illantila, Belthangadi 574241, D.K., Karnataka
Phone/WhatsApp: +91 8296352905
Email: bhramaribooks2025@gmail.com
UPI: 8296352905
Currency: INR (₹)
Delivery: ₹50 below ₹499; free at ₹499 and above.

NOTES
- Catalogue entries currently in data.js are example inventory and should be verified against the shop's actual books/prices.
- Set BBM_PUBLIC_UPI_ID in cloud-config.js to the owner’s verified real UPI ID so customers on their own devices can pay. Supabase must be configured before admin changes will sync online. The frontend intentionally falls back to local browser storage when cloud config is blank.
- Card/netbanking are front-end demonstrations; no real payment gateway is connected. UPI payments must be checked manually before dispatch.
- Third-party CDNs (Google Fonts, GSAP, Three.js, Supabase JS, QRCode) require internet access.

OWNER STUDIO UPDATE
- Open admin.html to manage owner-added books.
- The dashboard has a 3D CSS book illustration, subtle entrance/hover animations, summary metrics, inventory search, cover previews, and edit/remove actions.
- To edit a book, click Edit in the inventory list; the form is populated, then click Update book.
- To remove a book, click Remove beside it and confirm.
- To add a new book, fill the form and click Save book.
- The inventory list only manages owner-added records. The original built-in sample catalogue is preserved.
- Browser/local preview mode stores changes only in that browser. For customer-wide online sync, complete SETUP-ONLINE-STORE.md and configure Supabase first.
- Motion is reduced automatically when the visitor has prefers-reduced-motion enabled.
Brand assets: assets/bhramari-logo.png is the supplied full Bhramari Books logo; assets/bhramari-mark.png is the compact symbol used in the site header/footer; assets/favicon.png is used as the browser favicon.


PRIVACY & STORE POLICIES
- privacy-policy.html and store-policies.html are included and linked in the footer.
- Review the policy text with the shop owner before publishing, especially cancellation/returns, order-data retention and any online database configuration.


UPDATED CATEGORIES
The catalogue and admin category selector include 12 categories: Novels (English & Kannada), Bhajana and devotional books, Dictionaries, Children’s Books & Colouring Books, Craft Books, Herbal Medicine Books, Food Preparation & Cooking Books, Competitive Exam Guides, Biographies & Inspirational Books, History & Military Books, Epics/Mythology/Religious Scriptures, and Other Books. Newly added categories will show books when the owner adds titles to them.


DPDP / PRIVACY NOTICE UPDATE (13 Dec 2026)
- privacy-policy.html contains a plain-language privacy and data protection notice with contact links for access/correction/deletion/withdrawal requests.
- Checkout now requires an affirmative order-processing privacy consent and records the notice version/timestamp in the order object.
- This is a readiness improvement, not a legal compliance guarantee. Owner must verify actual database/email/provider practices, secure admin and backend settings, define retention, and seek qualified Indian legal review before launch.
