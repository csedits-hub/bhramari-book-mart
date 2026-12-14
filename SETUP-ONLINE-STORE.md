# Bhramari Book Mart — secure owner-only online inventory

This project uses Supabase Auth, a shared PostgreSQL catalogue, Row Level Security (RLS), and Supabase Storage. The public website reads the catalogue; only an account explicitly listed in `public.book_admins` can add, edit, import, or remove books. The browser must contain only the Supabase Project URL and anon/public key. NEVER paste a service-role/secret key into frontend code.

## One-time setup

1. Create a project at https://supabase.com.
2. In Supabase, open **SQL Editor → New query**. Open `supabase-setup.sql`, copy all of it into the editor, and run it. If your project already has the older BBM schema, this script adds the deleted-book marker and updates the category constraint/policies.
3. Open **Project Settings → API** (or **Connect**) and copy the **Project URL** and **anon/public key**. Do not use a secret/service-role key.
4. In this project, open `cloud-config.js`. Paste the values into `url` and `anonKey`, save, then deploy the entire folder again.
5. In Supabase, open **Authentication → Users → Add user**. Create the shop owner's email/password. Keep the password private.
6. Copy that user's UUID from the Users page.
7. In Supabase **SQL Editor**, run the following with the real UUID substituted:

   ```sql
   insert into public.book_admins (user_id)
   values ('PASTE-OWNER-USER-UUID-HERE');
   ```

   Do not add customers or ordinary users to `book_admins`. If the owner account changes, remove the old UUID and add the new approved UUID.
8. Deploy the website to your host (for example, Vercel) and open `/admin.html`. Sign in with the owner's email/password. Accounts not listed in `book_admins` are rejected from the owner workspace and database writes are blocked by RLS.

## Existing catalogue and changes

The built-in catalogue continues to appear from `data.js`. When an owner edits a built-in title, the changed version is saved online under the same ID and replaces the default version for every visitor. Removing a built-in title saves an online removal marker so it does not reappear from the built-in list. New books and their cover photos are stored online. Catalogue changes are shared by all devices after refresh.

## Important checks

- Keep the project URL and anon/public key only in `cloud-config.js`; these are intended for browser use when RLS is configured correctly.
- Never put the Supabase service-role/secret key in HTML, JavaScript, Git, or a public repository.
- Confirm the owner can sign in and edit a test book; confirm a non-owner account is rejected; then verify the change on another device.
- Back up the inventory from the admin dashboard before major edits.
- The site must be deployed after changing files/configuration. Opening local files directly is not a substitute for configuring the shared online database.


## Owner-only dashboard and stock status

The admin dashboard is a separate page at `/admin.html` and is not linked in the customer navigation. Until Supabase is configured, the editable owner workspace remains locked. After the authorised owner signs in, edit any built-in or newly added book and use the **In stock — available for purchase** checkbox. Checked means customers see **In stock** and can add it to the cart; unchecked means customers see **Out of stock** and the add-to-cart button is disabled. These changes sync to the shared catalogue after the setup above is completed.


## Delivery charge settings

The owner dashboard includes **Delivery & shipping settings**. Set the delivery charge and the order subtotal at which delivery becomes free. When Supabase is configured, run the current `supabase-setup.sql` again to create the shared `store_settings` table and policies; existing settings are preserved by the script. The storefront reads these values at page load. Without Supabase, settings are saved only in that browser.

## Checkout receipts and payment status

After a customer places an order, the checkout page immediately displays an order receipt with an order ID, date, books, delivery charge, total, payment method, and delivery address. Customers can download an HTML receipt or print it. The current checkout is **not connected to a real payment gateway**: UPI transfers are not automatically verified, and card/netbanking are demo-only. The receipt therefore clearly shows that payment is awaiting shop verification (or due on delivery for COD). To issue an automatically verified payment receipt and email it immediately after successful payment, integrate a real payment provider (such as Razorpay) with a server-side payment verification/webhook and an email service; never mark a payment paid based only on a customer-entered UPI reference.


## Important: make UPI visible to all customers

If checkout says the shop has not configured its UPI ID, open `cloud-config.js` and set `window.BBM_PUBLIC_UPI_ID = 'REAL-UPI-ID-HERE';` using the exact UPI ID/VPA shown in the owner's UPI app. Do not use the phone number unless the owner's UPI app explicitly confirms that it is the UPI ID. This public fallback lets customer devices create the QR and payment link even when Supabase is not configured. With Supabase configured, the owner can also save the UPI ID in the admin dashboard for shared settings. Without Supabase, an ID saved in `admin.html` is only stored in that one browser and will not update the deployed website for other customers.

## Direct UPI orders, owner confirmation and emailed receipts

The updated website supports direct UPI orders without Razorpay. The owner must manually check the actual payment in the bank/UPI app; the website does not independently verify UPI transfers. Only after the owner presses **Confirm payment & email receipt** in `admin.html` will the server mark the order paid and attempt to email the customer.

1. Run the full updated `supabase-setup.sql` in Supabase SQL Editor. It adds the `orders` table, payment settings, and row-level security.
2. In `admin.html`, sign in as the approved owner and open **Direct UPI payment settings**. Enter the shop's real UPI ID exactly as shown in the owner's UPI app and save it. Do not use a guessed ID.
3. In the Supabase dashboard, deploy the Edge Function at `supabase/functions/confirm-upi-payment/index.ts` with function name `confirm-upi-payment`. Keep JWT verification enabled.
4. Configure function secrets in Supabase: `RESEND_API_KEY` (from Resend), `RECEIPT_FROM_EMAIL` (a sender address verified with Resend), and ensure the standard `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` function secrets are available. Never put the service-role key or Resend key in frontend files.
5. In Resend, verify the sender domain/address as required by their account. A receipt email cannot be sent until this is verified.
6. Deploy the website to HTTPS (for example Vercel), configure `cloud-config.js` with the Supabase project URL and anon/public key, and make sure the owner's account is listed in `public.book_admins`.
7. Test with a small test order. Confirm only after checking the actual UPI transaction. Verify the order status becomes `paid` and the receipt arrives in the customer's email. Check the Edge Function logs if the email is not sent.

Important: customer orders are shared online only when Supabase is configured. Local Live Server preview cannot share orders across devices or send secure receipt emails. The `Card` and `NetBanking` options are demos and are blocked from real checkout; use UPI/QR or Cash on Delivery.
