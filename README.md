<div align="center">

<img src="./src/icon-192.png" width="110" alt="OKS NOTES Logo" />

# OKS-NOTES

### Organize your thoughts. Plan your day. Stay focused.

A lightweight, open-source productivity workspace for notes, tasks, personal organization and AI-powered assistance.

<br>

[![Version](https://img.shields.io/badge/VERSION-18.0-8B5CF6?style=for-the-badge)](https://github.com/oks-77/OKS-NOTES)
[![Status](https://img.shields.io/badge/STATUS-ACTIVE_DEVELOPMENT-7C3AED?style=for-the-badge)](https://github.com/oks-77/OKS-NOTES)
[![License](https://img.shields.io/badge/LICENSE-MIT-10B981?style=for-the-badge)](./LICENSE)
[![Creator](https://img.shields.io/badge/MADE_BY-OKS77-181717?style=for-the-badge&logo=github)](https://github.com/oks-77)

<br>

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=node.js&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white)
![Cloudflare](https://img.shields.io/badge/Cloudflare-F38020?style=flat-square&logo=cloudflare&logoColor=white)
![Gemini](https://img.shields.io/badge/Gemini_AI-4285F4?style=flat-square&logo=googlegemini&logoColor=white)
![Languages](https://img.shields.io/badge/Languages-AR_%7C_FR_%7C_EN-8B5CF6?style=flat-square)

<br>

English · Français · العربية

<br>

[Preview](#preview) •
[Features](#features) •
[AI Assistant](#ai-assistant) •
[Installation](#installation) •
[Security](#security) •
[Environment Variables](#environment-variables) •
[Deployment](#deployment) •
[Roadmap](#roadmap) •
[Connect](#connect)

</div>

---

## About

**OKS-NOTES** is an open-source productivity application designed for students, developers, creators and anyone who wants to organize their daily life.

Manage your notes, plan your tasks, track your goals and enjoy focused work sessions from a single workspace.

Designed with simplicity, accessibility, privacy and customization in mind.

> Your workspace. Your data. Your way.

---

## Preview

### Desktop Experience

Arabic (RTL Light) and English (Dark) account interfaces.

<p align="center">
  <img src="./desk.png" alt="OKS NOTES Desktop Preview" width="100%">
</p>

### Mobile Experience

Responsive account interfaces across Arabic (Light & Dark) and French (Light).

<p align="center">
  <img src="./mob.png" alt="OKS NOTES Mobile Preview" width="100%">
</p>

> [!NOTE]
> Social sign-in buttons (**Google**, **Apple**, **Facebook**) appear automatically only when their credentials are configured in `.env`.

---

## Features

### Notes & Task Management

- Create, edit and organize personal notes.
- Manage daily and upcoming tasks.
- Set priorities and due dates.
- Create subtasks and checklists.
- Schedule recurring tasks.
- Organize items using categories.
- Pin important notes.
- Search, filter and sort your workspace.
- Restore deleted items from Trash.
- Export and import JSON backups.

### Focus Mode

Create a distraction-free environment for studying, working and personal projects.

- Custom focus session durations.
- Flexible timers.
- Music playback controls.
- Personal music selection.
- Minimal workspace design.
- Dedicated concentration mode.

### Personal Workspace

- Personal goal management.
- Habit tracking.
- Calendar integration.
- Productivity statistics.
- Task completion tracking.
- Activity history.
- Personal workspace customization.

### Appearance & Customization

| Feature | Availability |
|:---|:---:|
| Light Mode | ✅ |
| Dark Mode | ✅ |
| System Theme | ✅ |
| Responsive Design | ✅ |
| RTL Support | ✅ |
| Profile Customization | ✅ |
| Custom Profile Picture | ✅ |
| Password Generator & Strength Meter | ✅ |
| Installable Web App | ✅ |

---

## AI Assistant

<div align="center">

### Meet OKS Voice

**Your personal productivity assistant, built directly into your workspace.**

![Gemini](https://img.shields.io/badge/Powered_by-Gemini_AI-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white)

</div>

OKS Voice combines voice interaction, productivity commands and optional artificial intelligence to help users manage everyday activities.

### Capabilities

- Voice recognition.
- Spoken responses.
- Conversational assistance.
- Weather information.
- Task creation using natural language.
- Supported football results.
- General knowledge assistance.
- Mathematical expression rendering.
- Multilingual interaction.
- Personal Gemini API key support.

### Example Commands

| Language | Example |
|:---|:---|
| English | What is the weather in Tokyo today? |
| Français | Ajoute une tâche pour demain à 10 heures. |
| العربية | اشرح لي قانون أوم بطريقة بسيطة. |
| الدارجة | زيد ليا مهمة غدا مع التسعود ديال الصباح. |

### Mathematical Support

Mathematical expressions are rendered using KaTeX.

#### Ohm's Law

$$U = R \times I$$

#### Quadratic Formula

$$x = \frac{-b \pm \sqrt{b^2-4ac}}{2a}$$

#### Electrical Power

$$P = U \times I$$

> [!IMPORTANT]
> AI-powered responses require a configured Gemini API key. Availability and usage limits depend on the selected provider and account. Speech recognition depends on browser support.

---

## Languages

OKS-NOTES supports three interface languages.

| Language | Direction | Status |
|:---|:---:|:---:|
| 🇬🇧 English | LTR | Supported |
| 🇫🇷 Français | LTR | Supported |
| 🇲🇦 العربية | RTL | Supported |

Users can switch languages and customize their preferred appearance.

---

## Technology Stack

| Technology | Purpose |
|:---|:---|
| HTML5 | Application structure |
| CSS3 | Styling and responsive layouts |
| JavaScript | Application logic |
| Node.js | Local development server |
| SQLite | Persistent local storage |
| Cloudflare Workers | Independent hosting |
| Cloudflare D1 | Hosted SQL database |
| Cloudflare R2 | Profile image storage |
| Cloudflare Access | Optional legacy hosted authentication |
| OAuth 2.0 | Google, Apple & Facebook sign-in flows |
| Gemini API | Artificial intelligence |
| KaTeX | Mathematical rendering |
| Open-Meteo | Weather information |
| Web Speech API | Voice interaction |

---

## Installation

### Requirements

- Node.js 24
- Git
- A modern web browser
- Visual Studio Code or another code editor

### 1. Clone the repository

```bash
git clone [https://github.com/oks-77/OKS-NOTES.git](https://github.com/oks-77/OKS-NOTES.git)
cd OKS-NOTES
```

### 2. Configure your local `.env`

```bash
# Linux / macOS
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

Generate a random `SESSION_SECRET` (32+ characters):

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Fill in `PUBLIC_ORIGIN=http://127.0.0.1:3000`, `SESSION_SECRET`, and any optional OAuth provider keys you want to test.

### 3. Start the development server

#### Windows PowerShell

```powershell
npm.cmd run dev
```

#### Linux & macOS

```bash
npm run dev
```

### 4. Open the application

- Main app: `http://127.0.0.1:3000`
- Login & OAuth page: `http://127.0.0.1:3000/local/login`

> Use **`127.0.0.1`**, not `localhost`, when testing OAuth cookies and callbacks locally.

### 5. Build

```bash
npm run build
```

The generated application files will be available inside the `dist/` directory.

---

## Project Structure

```text
OKS-NOTES/
│
├── deploy/
│   ├── access.mjs
│   ├── build.mjs
│   ├── build-public.mjs
│   └── worker-public.mjs
│
├── drizzle/
│   ├── 0000_tasks.sql
│   ├── 0001_profiles.sql
│   ├── 0002_theme.sql
│   ├── 0003_organizer.sql
│   ├── 0004_productivity.sql
│   ├── 0005_studio.sql
│   ├── 0006_voice_limits.sql
│   └── 0007_auth.sql
│
├── originals/
│
├── scripts/
│   ├── local-auth/
│   │   ├── brand/
│   │   ├── assets.mjs
│   │   ├── core.mjs
│   │   ├── login.css
│   │   ├── login.js
│   │   ├── oauth.mjs
│   │   ├── page.mjs
│   │   └── strings.mjs
│   ├── build.mjs
│   ├── dev.mjs
│   ├── test.mjs
│   ├── test-auth.mjs
│   ├── test-free.mjs
│   ├── test-math.mjs
│   ├── test-personal.mjs
│   ├── test-theme.mjs
│   ├── test-ui.mjs
│   └── test-voice.mjs
│
├── src/
│   ├── math/
│   │   ├── fonts/
│   │   ├── format.js
│   │   ├── katex.min.css
│   │   ├── katex.min.js
│   │   └── LICENSE
│   ├── index.html
│   ├── app.js
│   ├── style.css
│   ├── theme.js
│   ├── i18n.js
│   ├── productivity.js
│   ├── productivity.css
│   ├── voice.js
│   ├── voice-model.js
│   ├── worker.mjs
│   ├── sw.js
│   ├── manifest.webmanifest
│   ├── package.json
│   ├── favicon.png
│   ├── icon-192.png
│   └── icon-512.png
│
├── .env.example
├── .gitignore
├── FILE-TREE.txt
├── LICENSE
├── package.json
├── README.md
├── SELF-HOSTING.md
├── wrangler.access.toml.example
└── wrangler.toml.example
```

---

## Security

### Local & Shared Authentication

The unified auth core (`scripts/local-auth/`) supports both local development and public hosting:

- Salted `scrypt` password hashing.
- Randomly generated session tokens.
- Server-side session management (8-hour expiration).
- HTTP-only session cookies.
- Persistent SQLite / D1 storage.
- Account-based data isolation.
- Request origin validation.
- Dynamic OAuth button rendering (unconfigured providers remain hidden).

### Authentication Availability

| Method | Status |
|:---|:---:|
| Local Username & Password | ✅ Available |
| Account Creation, Login & Logout | ✅ Available |
| Profile Management | ✅ Available |
| Google OAuth 2.0 | ✅ Working locally (HTTPS deploy pending) |
| Apple Sign-In | ⚙️ Implemented (needs credentials & HTTPS) |
| Facebook Login | ⚙️ Implemented (needs credentials & HTTPS) |
| Cloudflare Access (legacy) | ⚙️ Optional (`wrangler.access.toml.example`) |
| Password Recovery | 🚧 Planned |
| Two-Factor Authentication | 🚧 Planned |

> [!WARNING]
> Always rotate development secrets before deploying publicly, and configure HTTPS before enabling OAuth sign-in for end users.

---

## Environment Variables

Copy `.env.example` to `.env` and fill in only what you need.

| Variable | Required | Purpose |
|:---|:---:|:---|
| `PUBLIC_ORIGIN` | Yes | Base URL (`http://127.0.0.1:3000` locally, or `https://YOUR-DOMAIN`) |
| `SESSION_SECRET` | Yes | Random secret string (32+ characters) |
| `PORT` | Optional | Local development server port (default `3000`) |
| `GEMINI_API_KEY` | Optional | Gemini AI server key |
| `GOOGLE_CLIENT_ID` | Optional | Google OAuth 2.0 Client ID |
| `GOOGLE_CLIENT_SECRET` | Optional | Google OAuth 2.0 Client Secret |
| `APPLE_CLIENT_ID` | Optional | Apple Services ID |
| `APPLE_TEAM_ID` | Optional | Apple Developer Team ID |
| `APPLE_KEY_ID` | Optional | Apple Sign-In Key ID |
| `APPLE_PRIVATE_KEY` | Optional | Apple `.p8` Private Key |
| `FACEBOOK_APP_ID` | Optional | Meta App ID |
| `FACEBOOK_APP_SECRET` | Optional | Meta App Secret |
| `ACCESS_ISSUER` | Legacy | Cloudflare Access team URL (legacy Access mode) |
| `ACCESS_AUD` | Legacy | Cloudflare Access application audience (legacy Access mode) |

### OAuth Callback URLs

| Provider | Environment | Redirect / Callback URL |
|:---|:---|:---|
| **Google** | Local test | `http://127.0.0.1:3000/auth/google/callback` |
| **Google** | Production | `https://YOUR-DOMAIN/auth/google/callback` |
| **Apple** | Production | `https://YOUR-DOMAIN/auth/apple/callback` |
| **Facebook** | Production | `https://YOUR-DOMAIN/auth/facebook/callback` |

### Get a Gemini API Key

[![Google AI Studio](https://img.shields.io/badge/Google_AI_Studio-Get_API_Key-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://aistudio.google.com/apikey)

> [!CAUTION]
> Never commit `.env`, `.local/`, downloaded OAuth JSON secret files (`client_secret_*.json`), API keys, passwords, private databases or personal backups to GitHub.

---

## Database & Storage

### Local Storage

Local application data is stored inside:

```text
.local/notes.sqlite
```

The database keeps your accounts, notes, tasks and profile images available after restarting the application.

### Database Architecture

| Table | Description |
|:---|:---|
| `tasks` | Notes and task records |
| `profiles` | User profile information |
| `productivity` | Personal workspace data |
| `task_history` | Previous task revisions |
| `shared_items` | Shared task permissions |
| `voice_limits` | AI request limits |

*(Auth tables and columns are added via migration `drizzle/0007_auth.sql`.)*

### Data Backup

Users can export and import their tasks and notes using the built-in JSON backup feature. For a complete local backup, stop the server and copy the entire `.local/` directory.

---

## Deployment

OKS-NOTES supports independent deployment on **Cloudflare Workers** (`deploy/worker-public.mjs` + `deploy/build-public.mjs` + `wrangler.toml.example`) or self-hosting with **Node.js + SQLite** behind HTTPS.

The legacy Cloudflare Access configuration is preserved in `wrangler.access.toml.example`.

> [!NOTE]
> Password hashing with `scrypt` exceeds the CPU time budget of the **Cloudflare Workers free plan**. Use the paid Workers plan or self-host on Node.js + SQLite behind HTTPS for public deployments.

### Infrastructure

```mermaid
flowchart TD
    A[User] --> B[HTTPS / OAuth 2.0]
    B --> C[Cloudflare Worker]
    C --> D[(D1 Database)]
    C --> E[R2 Storage]
    C --> F[Gemini AI]
    C --> G[External Data Services]
```

### Cloudflare Setup

```bash
# Authenticate with Cloudflare
npx wrangler@4 login

# Create database & storage bucket
npx wrangler@4 d1 create oks-notes-db
npx wrangler@4 r2 bucket create oks-notes-avatars

# Copy wrangler.toml.example to wrangler.toml and configure your domain, D1 ID & bindings

# Apply migrations (including 0007_auth.sql)
npx wrangler@4 d1 migrations apply oks-notes-db --remote

# Build the app and public Worker bundle
npm run build
node deploy/build-public.mjs

# Verify bundle and deploy
npx wrangler@4 deploy --dry-run
npx wrangler@4 deploy

# Set secrets
npx wrangler@4 secret put SESSION_SECRET
npx wrangler@4 secret put GEMINI_API_KEY
# Add OAuth secrets (GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET, etc.) as needed
```

Read the complete [Self-Hosting Guide](./SELF-HOSTING.md) before deployment.

---

## Testing

### Core Tests

```bash
node scripts/test.mjs
node scripts/test-auth.mjs
node scripts/test-free.mjs
node scripts/test-personal.mjs
node scripts/test-theme.mjs
node scripts/test-voice.mjs
```

### Browser Tests

```bash
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node scripts/test-ui.mjs
node scripts/test-math.mjs
```

### V18 Verification

| Test | Result |
|:---|:---:|
| Application Build | ✅ Passed |
| Database Operations | ✅ Passed |
| Account Isolation | ✅ Passed |
| Login & Logout | ✅ Passed |
| Google OAuth (Local Flow) | ✅ Verified locally |
| Task Persistence | ✅ Passed |
| Theme Management | ✅ Passed |
| Voice Command Parsing | ✅ Passed |
| Personal API Key Handling | ✅ Passed |
| Asset Integrity | ✅ Passed |
| Production HTTPS OAuth | ⚪ Pending |
| Browser UI Tests | ⚪ Pending |
| Mathematical Browser Rendering | ⚪ Pending |

---

## Roadmap

### Completed

- [x] Notes and task management
- [x] Local authentication (`scrypt` + 8-hour sessions)
- [x] Redesigned login & signup UI (AR RTL / FR / EN + Light / Dark / System themes)
- [x] Shared OAuth 2.0 auth core (Google working locally; Apple & Facebook wired)
- [x] Dynamic O
