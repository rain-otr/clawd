// Rain — Supabase Configuration
// Replace these values with your actual Supabase project URL and anon key.
// Find them at: https://supabase.com/dashboard → Your Project → Settings → API

export const SUPABASE_URL = "PASTE_SUPABASE_URL_HERE";
export const SUPABASE_ANON_KEY = "PASTE_SUPABASE_ANON_KEY_HERE";

// PayFast — direct checkout for Open Edition / Limited Edition tiers.
// Collector tier never touches PayFast — it always routes to the enquiry form.
// TODO confirm with Rain: live PayFast merchant credentials before launch.
export const PAYFAST_MERCHANT_ID = "PASTE_PAYFAST_MERCHANT_ID";
export const PAYFAST_MERCHANT_KEY = "PASTE_PAYFAST_MERCHANT_KEY";
export const PAYFAST_SANDBOX = true; // flip to false at launch
export const PAYFAST_URL = PAYFAST_SANDBOX
  ? "https://sandbox.payfast.co.za/eng/process"
  : "https://www.payfast.co.za/eng/process";
