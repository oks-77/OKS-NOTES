# OKS NOTES V18 • independent setup

Base commit 15bb93ae52697052fd9e1dc49abd50226b5de39f. All line numbers refer to V18. The original README and ignore file are also in originals/. No dependency lockfile was tracked. The standard build uses Node built-ins.

## Local development

Install Node 24 with npm. Open the extracted OKS-NOTES folder in VS Code. Run the following commands in that directory. On Windows use npm.cmd or npx.cmd if PowerShell blocks scripts.

```sh
npm run dev
```

Visit http://127.0.0.1:3000 and choose My account → Log in. On the login page (AR/FR/EN), use the إنشاء حساب (Create Account) tab to register or تسجيل الدخول (Log in) to sign in. Use the profile button for My profile and Log out. Restart after source edits. The local ID is synthetic. It cannot log into the hosted site. Settings are read from the shell or from a .env file (copy .env.example).

- Accounts, sessions (hashed, 8-hour expiry), tasks and pictures are stored in .local/notes.sqlite. Back up the entire .local directory with the server stopped. Sessions survive restarts only if SESSION_SECRET is set.
- scripts/dev.mjs is a loopback development server. Do not expose it.
- Authentication lives in scripts/local-auth/ and is shared with the public Worker (deploy/worker-public.mjs). Passwords use salted scrypt. The login page is /login (/local/login redirects there).
- scripts/build.mjs embeds assets and creates dist/server/index.js. Run the following before tests.

```sh
npm run build
node scripts/test.mjs
node scripts/test-auth.mjs
node scripts/test-free.mjs
node scripts/test-personal.mjs
node scripts/test-theme.mjs
node scripts/test-voice.mjs
```

Optional browser checks need separate packages and a browser download.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node scripts/test-ui.mjs
node scripts/test-math.mjs
```

## Public deployment (Cloudflare Workers, HTTPS, D1)

Visitors create their own accounts. D1 is the persistent database, R2 holds pictures, and Cloudflare serves HTTPS. GitHub Pages cannot run this. Password hashing needs more CPU time than the Workers Free plan's 10 ms limit, so plan on Workers Paid. You need a domain managed by Cloudflare.

1. Sign in and create the database and bucket.

```sh
npx wrangler@4 login
npx wrangler@4 d1 create oks-notes-db
npx wrangler@4 r2 bucket create oks-notes-avatars
node -e "require('node:fs').copyFileSync('wrangler.toml.example','wrangler.toml',1)"
```

2. In wrangler.toml set your domain (`routes` pattern), `PUBLIC_ORIGIN` (`https://` plus the same domain, no trailing slash) and `database_id`.
3. Apply the migrations and deploy.

```sh
npx wrangler@4 d1 migrations apply oks-notes-db --remote
npx wrangler@4 deploy
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
npx wrangler@4 secret put SESSION_SECRET
```

4. For each provider you want, set it up as below, then run `npx wrangler@4 secret put NAME` for each value. A button appears once all of that provider's values are set.

### Callback URLs (replace notes.example.com)

| Provider | Redirect / return URL | Variables |
| --- | --- | --- |
| Google | `https://notes.example.com/auth/google/callback` | GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET |
| Apple | `https://notes.example.com/auth/apple/callback` | APPLE_CLIENT_ID, APPLE_TEAM_ID, APPLE_KEY_ID, APPLE_PRIVATE_KEY |
| Facebook | `https://notes.example.com/auth/facebook/callback` | FACEBOOK_APP_ID, FACEBOOK_APP_SECRET |

- **Google:** Google Cloud Console → Google Auth Platform. Fill in branding and audience (External; publish the app so anyone can sign in). Clients → Create client → Web application → add the redirect URI.
- **Apple** (paid Apple Developer membership): create an App ID with Sign in with Apple, then a Services ID (this is APPLE_CLIENT_ID). Configure it with your domain and the return URL. Under Keys, create a Sign in with Apple key and download the .p8 once (APPLE_PRIVATE_KEY is its contents; APPLE_KEY_ID is its ID). APPLE_TEAM_ID is in your membership details.
- **Facebook:** developers.facebook.com → create an app with Facebook Login. Add the URL under Valid OAuth Redirect URIs, request `email` and `public_profile`, add a privacy policy URL and data deletion instructions, then switch the app to Live.

### Test Google sign-in locally

1. In the Google client, also add `http://127.0.0.1:3000/auth/google/callback`.
2. Copy .env.example to .env and set `PUBLIC_ORIGIN=http://127.0.0.1:3000`, GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.
3. Run `npm run dev` and open http://127.0.0.1:3000/login.

Apple cannot be tested on 127.0.0.1 or localhost; it needs your https domain.

### Account behaviour

- A social sign-in whose verified email already belongs to another social account is refused with a message to use the first method. Accounts are never merged automatically. Password accounts have no email, so they stay separate from social accounts.
- There is no password reset or email verification.
- Data created under a Cloudflare Access deployment is keyed to Access identities and does not move to these accounts automatically.

### Cloudflare Access variant (private, invited users only)

Copy wrangler.access.toml.example to wrangler.toml instead, protect the whole hostname with a Cloudflare Access application, and set ACCESS_ISSUER and ACCESS_AUD. It builds with deploy/build.mjs.

## Production mapping

- The original ChatGPT Sites build reads oai-authenticated-user-id at src/worker.mjs:43 and oai-authenticated-user-email at 48 and 54. Never deploy the raw npm build on a public endpoint. The public Worker strips identity headers and sets them only from its own sessions. The Access variant runs deploy/build.mjs, which adds deploy/access.mjs to the generated Worker. It validates the Access token signature, issuer, audience and expiry, strips supplied identity headers and injects verified sub and email. Keep same-origin requests and the checks at src/worker.mjs:63–64. See https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/
- The production build maps the ChatGPT sign-in links at src/index.html:21,40 to / behind Access, and /signout-with-chatgpt?return_to=%2F at 21,41,44 to /cdn-cgi/access/logout. It changes the provider labels at src/index.html:44 and src/i18n.js:100. The public and local servers map these links to /login and /logout in scripts/local-auth/core.mjs. For another provider, replace these mappings and the token verifier together.
- src/worker.mjs:79 contains the Wikipedia User-Agent preview URL. The production build substitutes your request origin. If editing the original URL, adjust deploy/build.mjs too.
- src/worker.mjs:112 uses GEMINI_API_KEY or a personal key. At line 123 check gemini-3.5-flash-lite and gemini-3.8-flash against your project's models supporting generateContent at https://ai.google.dev/api/models. Replace unavailable IDs before building. The included tests mock Gemini. No key is bundled.
- src/index.html:34 currently links to instagram.com/oks77.wb/. Change to https://www.instagram.com/oks77x/ only if that is the intended account.
- The private JSON snapshot does not seed D1. Review data-export/README.md and map historical owner IDs to new identities before any import. No live avatar bytes are included.

## GitHub

Clone https://github.com/oks-77/OKS-NOTES.git into a separate folder and create a branch with git switch -c v18-self-host. Copy project files including dotfiles, excluding data-export/, local state and any existing repository LICENSE. Preserve the repository license if it exists. Review .gitignore and the staged list. Never upload the complete private ZIP or drag the private data folder into GitHub.

```sh
git add .
git status --short
git diff --cached --stat
git commit -m "Add OKS NOTES V18 and independent deployment setup"
git push -u origin v18-self-host
```

The added src/package.json scopes CommonJS to the original browser scripts for the Node voice checks. The root is still ESM and the .mjs Worker is unaffected. FILE-TREE.txt gives exact sizes, including its own.
