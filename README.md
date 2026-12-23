<div align="center">

# OKS-NOTES

**A fast, lightweight, open-source notes & tasks workspace with built-in authentication, AR/FR/EN support, and self-hosting.**

[![Status](https://img.shields.io/badge/status-active%20development-7C3AED?style=for-the-badge)](https://github.com/oks-77/OKS-NOTES)
[![License: MIT](https://img.shields.io/badge/license-MIT-10B981?style=for-the-badge)](./LICENSE)
[![Made by OKS77](https://img.shields.io/badge/made%20by-OKS77-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/oks-77)

<br />

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare%20Workers-F38020?style=flat-square&logo=cloudflare&logoColor=white)
![i18n](https://img.shields.io/badge/i18n-AR%20%7C%20FR%20%7C%20EN-7C3AED?style=flat-square)

<br />

[Features](#-features) · [Preview](#-preview) · [Quick Start](#-quick-start-local) · [OAuth & Env](#-oauth--environment-variables) · [Deployment](#-deployment) · [Roadmap](#-roadmap) · [Connect](#-connect)

</div>

---

## Preview

> **Desktop** — Arabic (RTL Light) & English (Dark) login/signup views

<p align="center">
  <img src="./desk.png" alt="OKS-NOTES Desktop Auth UI - Arabic Light and English Dark" width="100%" />
</p>

> **Mobile** — Responsive layouts across Arabic (Light & Dark) and French (Light)

<p align="center">
  <img src="./mob.png" alt="OKS-NOTES Mobile Auth UI - Arabic Light, Arabic Dark, and French Light" width="100%" />
</p>

<sub><em>Note: Social sign-in buttons (Google, Apple, Facebook) appear automatically only when their credentials are configured in <code>.env</code>.</em></sub>

---

## Features

### Notes & Productivity
* **Clean, minimal workspace** focused on writing and organizing notes and tasks without bloat.
* **Lightweight architecture** built with vanilla HTML5, CSS3, JavaScript, and SQLite.
* **Math & voice tooling** featuring KaTeX math rendering and a Gemini-powered voice assistant.
* **Local-first control** — self-host on your own machine or deploy to your own infrastructure.

### Authentication & Security
* **Local accounts** with username (2–40 chars) & salted **`scrypt`** password hashing.
* **Session management** with server-side expiration (**8-hour sessions**) and proper logout handling.
* **Built-in password tools** — one-click strong password generator, copy button, visibility toggle, and live strength meter.
* **Production OAuth 2.0** support for **Google**, **Apple**, and **Facebook** (using one shared auth module across local dev and the public Cloudflare Worker).
* **Zero dead buttons** — unconfigured OAuth providers are cleanly hidden from end users.

### Interface & Localization
* **3 languages out of the box:** Arabic (**RTL**), French, and English (`AR` · `FR` · `EN`).
* **3 theme modes:** Light, Dark, and System preference sync.
* **Fully responsive** layout designed for both desktop and mobile screens.

---

## Quick Start (Local)

```bash
# 1. Clone the repository
git clone [https://github.com/oks-77/OKS-NOTES.git](https://github.com/oks-77/OKS-NOTES.git)
cd OKS-NOTES

# 2. Install dependencies
npm install

# 3. Create your local environment file
cp .env.example .env
# (On Windows PowerShell: Copy-Item .env.example .env)

# 4. Generate a random SESSION_SECRET (32+ chars)
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# 5. Start the dev server
npm run dev
```

Open **`http://127.0.0.1:3000/local/login`** in your browser *(use `127.0.0.1`, not `localhost`, when testing OAuth cookies and callbacks locally)*.

### Running Tests
All 8 test scripts under `scripts/test*.mjs` (including `scripts/test-auth.mjs`) can be run locally with Node:
```bash
node scripts/test-auth.mjs
```

---

## OAuth & Environment Variables

Copy `.env.example` to `.env` and fill in only the providers you want to enable. **Never commit `.env`, `.local/`, or downloaded OAuth JSON secret files to GitHub.**

| Variable | Required | Purpose |
| :--- | :---: | :--- |
| `PUBLIC_ORIGIN` | Yes | Base URL (`http://127.0.0.1:3000` locally, or `https://YOUR-DOMAIN`) |
| `SESSION_SECRET` | Yes | Random secret string (32+ characters) |
| `GOOGLE_CLIENT_ID` | Optional | Google OAuth 2.0 Client ID |
| `GOOGLE_CLIENT_SECRET` | Optional | Google OAuth 2.0 Client Secret |
| `APPLE_CLIENT_ID` | Optional | Apple Services ID |
| `APPLE_TEAM_ID` | Optional | Apple Developer Team ID |
| `APPLE_KEY_
