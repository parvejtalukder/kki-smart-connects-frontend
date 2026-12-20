# KKI Smart Connects — Frontend

The client application for **KKI Smart Connects**, an *Integrated Publication, Editorial and Communication Platform* built for **Kavya Kishor International (KKI)**.

| | |
|---|---|
| **Organization** | Kavya Kishor International (KKI) |
| **Project** | KKI Smart Connects |
| **Title** | Integrated Publication, Editorial and Communication Platform |
| **Submitted By** | Md Parvej Husen Talukder (48002) |
| **Department** | Department of Computer Science and Engineering |
| **Institution** | Sylhet International University |

---

## 1. Project Overview

The frontend is the user-facing web application of the KKI Smart Connects platform. It is built with **Next.js (App Router)** and **React**, and it provides every screen a reader, author, or administrator needs to interact with the platform.

Its responsibilities are:

- Present the public **KKI Magazine** — a feed of published poems, articles, stories and essays, individual article pages, an author directory and public author profiles.
- Provide the **sign-in / sign-up** experience (email/password and Google) through Firebase Authentication.
- Provide the **Author Studio**, where verified authors manage their own drafts and pending submissions.
- Provide the **Admin Dashboard**, where administrators review applications, verify authors, manage publications, users and the media library.
- Provide **Smart Connects**, the real-time messaging interface with automatic translation.
- Provide the **My Profile** interface for users to manage their own account details.

The frontend works together with the `kki-smart-connects-backend` REST API and Socket.IO server. It does not talk to a database directly.

> **Note on the original vision:** the original proposal described KKI Smart Connects as an integrated platform connecting publication, editorial and communication activities. The current implementation delivers the core of that vision — authentication, authorship applications, author verification, publishing, a public magazine, and member messaging — but does **not** include every proposed feature (for example a full multi-stage peer-review workflow with additional roles). The public KKI Magazine at `en.kavyakishor.com` is a separate system and is **not** replaced or served by this project.

---

## 2. Main Features

### Authentication screens
- Login with email/password or Google.
- Registration for a new account.
- Password reset ("forgot password").
- Session handling via Firebase Authentication; the app tracks the signed-in user and their database profile.

### Public Magazine
- `/m` — the magazine feed with **search**, **category filters**, and **pagination**. It only shows *published* works by *verified* authors.
- `/m/article/[slug]` and canonical `/m/[category]/[slug]` — the article reading page (the legacy `/m/article/[slug]` path redirects to the canonical route).
- Reading time, author byline, share button, and related/recent reads.

### Author directory and public profiles
- `/m/authors` — directory of verified authors with search and pagination.
- `/m/author/[id]` — a public author profile showing bio, photo, social links and published work, with a **Message Author** action.

### My Profile
- `/m/profile` — the signed-in user can update their display name, bio, gender, profile photo and social links, and choose their messaging language.

### Author Studio (verified authors only)
- `/m/studio` — the studio shell with tabs for **Overview**, **Applications**, **My Posts** and **Published**.
- `/m/studio/new` — the submission editor. A verified author can create a new draft, save it as a draft, submit it for review (`pending`), edit an unpublished draft, or delete it. A **featured image** can be chosen from the media library. (Only administrators can publish.)

### Admin Dashboard (administrators only)
- `/admin` — overview with key counts.
- `/admin/applications` — review authorship applications (move to under review, approve, reject, with a review note).
- `/admin/authors` — verify or revoke author verification.
- `/admin/publications` — create, read, edit, publish/unpublish and delete publications.
- `/admin/users` — list, search, change role and block/unblock users.
- `/admin/media` — the media library (upload, search, edit metadata, delete).

### Smart Connects (messaging)
- `/chat` — one-to-one messaging with a conversation list, a "find people" list, live message delivery over Socket.IO, per-user language selection, and background translation updates.

### Responsive and accessible UI
- Responsive layouts for desktop and mobile (including a mobile admin drawer and mobile chat panels).
- Consistent loading, empty and error states, a shared KKI loader, and accessible controls (labels, ARIA and keyboard handling).

---

## 3. Technologies Used

| Category | Technology / Library |
|---|---|
| Framework | Next.js 16 (App Router) |
| UI library | React 19 |
| Language | JavaScript (JSX) |
| Styling | Tailwind CSS v4, daisyUI, shadcn/ui and Radix UI primitives |
| Authentication | Firebase Authentication SDK (`firebase`) |
| Real-time | `socket.io-client` |
| Icons | `lucide-react`, `react-icons` |
| Notifications | `react-hot-toast`, `sonner` |
| Editor / text tooling | TipTap packages (listed dependency) |
| Media | `next-cloudinary` (listed dependency; images are managed by the backend/Cloudinary) |
| Path aliasing | `@/*` → `./src/*` (see `jsconfig.json`) |

---

## 4. Project Structure

```
kki-smart-connects-frontend/
├── public/                     # Static assets (logo, favicon)
├── src/
│   ├── app/                    # Next.js App Router pages and layouts
│   │   ├── (auth)/             # login, register, forgot-password
│   │   ├── admin/              # overview, applications, authors, publications, users, media
│   │   ├── chat/               # Smart Connects messaging
│   │   ├── m/                  # magazine, authors, profile, submit, studio, article routes
│   │   ├── globals.css
│   │   └── layout.jsx          # root layout (fonts, AuthProvider, Toaster)
│   ├── components/             # UI + feature components
│   │   ├── admin/              # admin dashboard components
│   │   ├── author/             # author directory & profile components
│   │   ├── chat/               # chat components
│   │   ├── home/               # hero, magazine feed, article, founder, FAQ
│   │   ├── studio/             # author studio components + post editor
│   │   ├── popups/             # e.g. language selection
│   │   └── ui/                 # shared UI primitives (button, card, badge, avatar)
│   ├── config/                 # Firebase client configuration
│   ├── context/                # AuthProvider, StudioContext
│   ├── hooks/                  # useAuth, useChat, useChatSocket, useStudio, etc.
│   ├── lib/protection/         # AllowUserOnly, AllowVerifiedAuthor, AllowAdminOnly guards
│   └── utils/                  # apiFetch, publicApi, media, studio, admin, timeAgo helpers
├── .env                        # local environment variables (git-ignored)
├── jsconfig.json               # "@/*" path alias
├── next.config.mjs             # Next.js config (remote image patterns)
├── package.json
└── eslint.config.mjs
```

Key files explained:

- `src/app/layout.jsx` — the root layout; loads the Tiro Bangla font, wraps the app in `AuthProvider` and shows the toast container.
- `src/config/config.firebase.js` — initializes the Firebase app and auth from environment variables.
- `src/context/auth/AuthProvider.jsx` — listens to Firebase auth state, loads the user's database profile from `/api/users/me`, and exposes login/register/logout helpers.
- `src/lib/protection/*` — client-side route guards:
  - `AllowUserOnly` — redirects unauthenticated users to `/login`.
  - `AllowVerifiedAuthor` — loads `/api/author/studio` and only grants access to verified authors (admins are redirected to `/admin`).
  - `AllowAdminOnly` — only allows users whose database role is `admin`.
- `src/utils/apiFetch.js` — authenticated fetch helper that attaches the Firebase ID token as a `Bearer` header and reads `NEXT_PUBLIC_SERVER_URL`.
- `src/utils/publicApi.js` — unauthenticated fetch helper for `/posts`, `/authors`, and `/articles/:slug`.

---

## 5. Installation and Setup

### Prerequisites
- Node.js (a recent LTS release is recommended)
- npm

### 1. Install dependencies

```bash
cd kki-smart-connects-frontend
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root (copy the values from your Firebase web app configuration). Never commit real secret values.

```env
# Firebase web config
NEXT_PUBLIC_FB_apiKey=your_api_key
NEXT_PUBLIC_FB_authDomain=your_project.firebaseapp.com
NEXT_PUBLIC_FB_projectId=your_project_id
NEXT_PUBLIC_FB_storageBucket=your_project.appspot.com
NEXT_PUBLIC_FB_messagingSenderId=your_sender_id
NEXT_PUBLIC_FB_appId=your_app_id

# Backend API base URL (no trailing slash)
NEXT_PUBLIC_SERVER_URL=http://localhost:5000/api

# Socket.IO server URL (for real-time messaging)
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000

# Optional: public site URL for canonical metadata
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

> The `.env` file is git-ignored (`.gitignore` contains `.env*`), so local secrets are not committed.

---

## 6. Running the Project

### Development

```bash
npm run dev
```

This starts the Next.js development server (default `http://localhost:3000`).

### Production build

```bash
npm run build
npm start
```

`npm run build` produces an optimized production build, and `npm start` serves it.

### Linting

```bash
npm run lint
```

> The backend must also be running for the frontend to work end to end — see the backend README.

---

## 7. Backend Integration

The frontend communicates with the backend in three ways:

1. **REST API (authenticated).** `src/utils/apiFetch.js` sends requests to `NEXT_PUBLIC_SERVER_URL` (for example the backend running at `http://localhost:5000/api`). It attaches the current Firebase user's ID token in the `Authorization: Bearer <token>` header so the backend can verify who is calling.

2. **REST API (public).** `src/utils/publicApi.js` fetches public data — the magazine feed (`GET /api/posts`), article pages (`GET /api/articles/:slug`), and the author directory/profiles (`GET /api/authors`) — without authentication.

3. **WebSockets (Socket.IO).** `src/hooks/useChatSocket.jsx` connects to `NEXT_PUBLIC_SOCKET_URL` and authenticates the socket using the Firebase ID token. The client listens for `newMessage` and `messageTranslated` events for real-time messaging.

### Authentication flow (simplified)

1. The user signs in through Firebase Authentication (the `AuthProvider`).
2. The app fetches `GET /api/users/me` with the Firebase ID token.
3. The backend verifies the token with Firebase Admin and returns the user's database profile (including their `role`).
4. Route guards (`AllowUserOnly`, `AllowVerifiedAuthor`, `AllowAdminOnly`) use this profile to decide what the user is allowed to see.

The real authorization is always enforced on the backend (see the backend README's "Authentication and Authorization" section); the frontend guards only control the user experience.