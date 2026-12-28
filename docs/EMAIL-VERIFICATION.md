# Email verification that does not block sign-in

Decided 28 December 2026: verification stays, but it never locks a
reader out. Email/password readers sign up, land on their dashboard
straight away, and keep seeing a friendly note there until they click
the confirmation link in their inbox. Google readers never see the
note — Google has already proved the address.

## How it works

- Sign-up creates the account and a session immediately (needs
  Supabase **Confirm email OFF**, step 3 below). The sign-up form then
  asks the server to mail a confirmation link.
- The link goes to `/verify-email/?token=…`. That page posts the
  token to `/api/auth/verify-email/`, so mail scanners that only
  fetch the page cannot use the link up. Tokens are 32 random bytes;
  only the SHA-256 hash is stored (`email_verification_tokens`),
  48-hour expiry, single use, and a fresh send cancels older links.
- Clicking sets `profiles.email_verified_at`. That column — not
  `auth.users.email_confirmed_at` — is the honest record, because
  with Confirm email off Supabase stamps `email_confirmed_at` for
  every new sign-up whether or not anyone opened the inbox.
- The dashboard note (`components/EmailVerificationBanner.tsx`) shows
  while `email_verified_at` is empty for an email/password reader,
  with a resend button and a spam-folder hint. Resends are limited
  to one a minute and five an hour per account, and only ever mail
  the signed-in reader's own address.
- Mail goes through Resend from `AUTH_FROM_EMAIL` (default
  `EverydayNaira <noreply@everydaynaira.com>`, the verified domain
  already used for auth mail). The plain token exists only in the
  email link; logs carry status codes, never the link.

## Rollout order — do not reorder

1. **Run the migration**
   `supabase/migrations/20261228210000_soft_email_verification.sql`
   in the Supabase SQL editor. Its backfill marks readers who
   already proved their address (Google, or clicked the old blocking
   confirmation link) as verified. That backfill is only truthful
   while the old flow is still on, which is why it runs first.
2. **Merge and deploy this code.** Before step 3, sign-up still shows
   the old "check your email" screen (no session is returned), so
   nothing breaks mid-rollout. The dashboard note already works for
   anyone signed in.
3. **Switch Supabase Confirm email OFF**: dashboard →
   Authentication → Sign In / Providers → Email → "Confirm email"
   off. From here, new sign-ups get a session immediately and the
   confirmation link comes from us, not Supabase. Supabase's own
   confirmation template is then unused; password-reset mail is
   unaffected.
4. **Unlock earlier unconfirmed readers** with the statement at the
   bottom of the migration file. Turning the setting off does not
   rescue accounts created under the old flow — Supabase still
   refuses their password sign-in while `email_confirmed_at` is
   empty. The statement opens the sign-in door only;
   `profiles.email_verified_at` stays empty, so they see the
   dashboard note and confirm properly. It also clears
   `confirmation_sent_at` so re-running the migration can never
   mistake them for verified readers.

## Trade-offs accepted

- Someone can register an address they do not own and use the
  account. They cannot receive password resets or account email at
  that address, and the dashboard note keeps asking. Nothing on
  EverydayNaira grants privileges by email domain, so the risk is
  low; the gain is no sign-up drop-off when confirmation mail lands
  in spam.
- If the real owner later signs up with the same address, Supabase
  reports the account exists. They can use password reset (the reset
  mail reaches the real inbox) to take the account over — which is
  the correct outcome.
- `profiles` write grants were narrowed to `display_name` in the
  migration. Before that, the own-rows policy plus table-wide grants
  would have let a reader set their own `email_verified_at` — or
  `is_admin` — through the Data API.

## Test plan after rollout

1. Fresh email sign-up → lands on dashboard, note visible,
   confirmation email arrives from noreply@everydaynaira.com.
2. Click link → "Email confirmed", note gone on dashboard.
3. Click the same link again → friendly failure, account unaffected.
4. Resend from the note → new email; old link no longer works;
   second resend inside a minute is refused politely.
5. Sign out and back in without confirming → sign-in works, note
   still there.
6. Google sign-in → no note.
7. An account created before rollout that never confirmed → can
   sign in after step 4, sees the note, confirms via resend.
8. Password reset still arrives.
