/* Bhramari Book Mart cloud configuration.
   Create a Supabase project, then paste its Project URL and anon/public key below.
   NEVER put a service_role/secret key in this file. */
window.BBM_SUPABASE_CONFIG = {
  url: 'https://oasrdcwxnsqvelsrqpzl.supabase.co',       // e.g. https://YOUR-PROJECT.supabase.co
  anonKey: 'sb_publishable_UZin7KqrIAViGRiLCuUONg_jCe2jV7V'    // Supabase anon/public key only
};

/* REQUIRED for public UPI checkout when Supabase is not configured.
   Replace the empty string with the shop owner's REAL UPI ID/VPA, verified in their UPI app.
   Example format only: ownername@bank (do not copy this example).
   This value is public and is not a secret. */
window.BBM_PUBLIC_UPI_ID = '';
