# Post-Deployment Checklist for Vercel

When you deploy to `wizang.vercel.app`, you must update your Supabase configuration to allow the new domain to play nicely with Authentication.

Here are the exact steps:

## 1. Update Supabase Auth Settings
Go to your [Supabase Dashboard](https://supabase.com/dashboard/project/fslxmffidlzbxyqhfvnv/auth/url-configuration) -> **Authentication** -> **URL Configuration**.

### Site URL
Change **Site URL** to your production domain:
*   Value: `https://wizang.vercel.app`

### Redirect URLs
You must specifically whitelist your Vercel domain so that `emailRedirectTo` and OAuth logins work.

Add the following to **Redirect URLs**:
*   `https://wizang.vercel.app/**`
*   `https://wizang.vercel.app`

*(Note: The `**` wildcard ensures that redirects like `/welcome` or `/reset-password` work correctly.)*

## 2. Check Environment Variables (Vercel)
Ensure your Vercel project has the correct environment variables (Settings -> Environment Variables):

| Variable | Value |
| :--- | :--- |
| `VITE_SUPABASE_URL` | `https://fslxmffidlzbxyqhfvnv.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | *(Your public Anon key)* |

## 3. Google OAuth (If used)
If you enable "Sign in with Google" later:
*   You don't need to change anything in Google Cloud Console regarding Vercel.
*   The Google OAuth callback always goes to Supabase (`https://fslxmffidlzbxyqhfvnv.supabase.co...`), so enabling the Redirect URL in Supabase (Step 1) is sufficient.

## 4. Test It
Once updated:
1.  Go to `https://wizang.vercel.app/signup`
2.  Create a new account.
3.  Verify that it correctly redirects you to `/welcome` or `/developer` instead of crashing or staying on `localhost`.
