# Google sign-in shows "waveferndata.firebaseapp.com" instead of "WaveFern"

Cause: Google shows the OAuth consent screen app name, and falls back to the Firebase `authDomain` host when none is set. Repo config: `FB_CFG.authDomain` in `86-google-signin.js` (also `account/index.html`, `newsletter/index.html`).

## Step 1 (fixes the name, no code change)
Google Cloud console, project `waveferndata` > APIs & Services > OAuth consent screen (Google Auth platform > Branding):
1. App name: `WaveFern`. Support email, developer email.
2. Logo: WaveFern icon (120x120 png).
3. App domain: home page `https://wavefern.com`. Authorized domains: `wavefern.com` (and `firebaseapp.com` stays).
4. Publishing status: In production (Testing mode shows an unverified warning). Name and logo changes may need Google brand verification (days).

## Step 2 (optional: hide the firebaseapp.com URL in the popup address bar)
wavefern.com is GitHub Pages and cannot serve `/__/auth/handler`, so use a subdomain on Firebase Hosting:
1. Firebase console > Hosting > Get started (deploy the default page) > Add custom domain `auth.wavefern.com`; add the DNS records it lists.
2. Firebase console > Authentication > Settings > Authorized domains: add `auth.wavefern.com`.
3. Google Cloud > APIs & Services > Credentials > the Web OAuth client: add authorized redirect URI `https://auth.wavefern.com/__/auth/handler` and JS origin `https://auth.wavefern.com`.
4. Only when `https://auth.wavefern.com/__/auth/handler` loads: set `authDomain:'auth.wavefern.com'` in the three files above. Do this last; switching early breaks sign-in.
