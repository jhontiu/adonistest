# AdonisJS CRUD Dashboard

A full-stack web application built with **AdonisJS v6** featuring session-based authentication, role-based access control, and a complete CRUD interface for managing posts.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | AdonisJS v6 (TypeScript) |
| ORM | Lucid (Active Record) |
| Database | SQLite via `better-sqlite3` |
| Auth | `@adonisjs/auth` — session guard |
| Templating | Edge.js v6 |
| Validation | VineJS |
| Styling | Tailwind CSS (Play CDN) |
| Bundler | Vite |

---

## Requirements

- Node.js >= 20
- npm >= 9

---

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env` and adjust values if needed. The defaults work out of the box:

```env
TZ=UTC
PORT=3333
HOST=localhost
LOG_LEVEL=info
APP_KEY=<generated automatically>
NODE_ENV=development
SESSION_DRIVER=cookie
```

The SQLite database file is created automatically at `tmp/db.sqlite3`.

### 3. Run database migrations

```bash
node ace migration:run
```

This creates three tables: `users`, `posts`, and adds the `role` column to `users`.

### 4. Start the development server

```bash
npm run dev
```

The app is available at **http://localhost:3333**.

---

## Roles

The system has two roles:

| Role | Description |
|---|---|
| `user` | Default role. Can register, log in, and manage their own posts. |
| `admin` | All user permissions plus full access to the admin panel (manage all users, assign roles). |

### Promote a user to admin

After registering your first account, run:

```bash
node ace promote:admin your@email.com
```

---

## Routes

### Public (guest only — redirect to `/dashboard` if already logged in)

| Method | URL | Description |
|---|---|---|
| GET | `/login` | Login page |
| GET | `/register` | Registration page |
| POST | `/login` | Submit login |
| POST | `/register` | Submit registration |

### Authenticated (all logged-in users)

| Method | URL | Description |
|---|---|---|
| GET | `/dashboard` | Dashboard with post statistics |
| GET | `/profile` | View & edit own profile |
| PUT | `/profile` | Save profile changes |
| POST | `/logout` | Log out |
| GET | `/posts` | List own posts (paginated) |
| GET | `/posts/create` | New post form |
| POST | `/posts` | Create post |
| GET | `/posts/:id` | View single post |
| GET | `/posts/:id/edit` | Edit post form |
| PUT | `/posts/:id` | Update post |
| DELETE | `/posts/:id` | Delete post |

### Admin only (`/admin/*`)

| Method | URL | Description |
|---|---|---|
| GET | `/admin/users` | List all users (searchable, paginated) |
| GET | `/admin/users/create` | New user form |
| POST | `/admin/users` | Create user |
| GET | `/admin/users/:id/edit` | Edit user form |
| PUT | `/admin/users/:id` | Update user (name, email, role, optional password reset) |
| DELETE | `/admin/users/:id` | Delete user |

---

## Project Structure

```
├── app/
│   ├── controllers/
│   │   ├── admin/
│   │   │   └── users_controller.ts     # Admin user management
│   │   ├── auth_controller.ts          # Login, register, logout
│   │   ├── dashboard_controller.ts     # Dashboard stats
│   │   ├── posts_controller.ts         # Posts CRUD
│   │   └── profile_controller.ts       # Profile view & edit
│   ├── middleware/
│   │   ├── auth_middleware.ts          # Require authenticated user
│   │   ├── admin_middleware.ts         # Require admin role
│   │   └── guest_middleware.ts         # Redirect if already logged in
│   ├── models/
│   │   ├── user.ts                     # User model (withAuthFinder)
│   │   └── post.ts                     # Post model
│   └── validators/
│       ├── auth_validator.ts           # Register / login rules
│       ├── post_validator.ts           # Post create / update rules
│       ├── profile_validator.ts        # Profile update rules
│       └── user_validator.ts           # Admin create / update user rules
├── commands/
│   └── promote_admin.ts               # `node ace promote:admin <email>`
├── config/
│   ├── app.ts                          # allowMethodSpoofing: true
│   ├── auth.ts                         # Session guard → User model
│   └── database.ts                     # SQLite (better-sqlite3)
├── database/
│   └── migrations/
│       ├── 1_create_users_table.ts
│       ├── 2_create_posts_table.ts
│       └── 3_add_role_to_users.ts
├── resources/
│   └── views/
│       ├── layouts/
│       │   ├── app.edge                # Authenticated dashboard layout
│       │   └── auth.edge               # Login / register layout
│       └── pages/
│           ├── dashboard.edge
│           ├── profile.edge
│           ├── admin/users/
│           │   ├── index.edge
│           │   ├── create.edge
│           │   └── edit.edge
│           ├── auth/
│           │   ├── login.edge
│           │   └── register.edge
│           └── posts/
│               ├── index.edge
│               ├── create.edge
│               ├── edit.edge
│               └── show.edge
└── start/
    ├── kernel.ts                       # Middleware registration
    ├── routes.ts                       # All HTTP routes
    └── env.ts                          # Environment variable schema
```

---

## Database Schema

### `users`

| Column | Type | Notes |
|---|---|---|
| `id` | integer PK | Auto-increment |
| `full_name` | string | Nullable |
| `email` | string(254) | Unique |
| `password` | string | Hashed with scrypt |
| `role` | enum | `admin` \| `user` — default `user` |
| `created_at` | timestamp | |
| `updated_at` | timestamp | |

### `posts`

| Column | Type | Notes |
|---|---|---|
| `id` | integer PK | Auto-increment |
| `user_id` | integer FK | → `users.id` CASCADE DELETE |
| `title` | string(255) | |
| `content` | text | |
| `status` | enum | `draft` \| `published` — default `draft` |
| `created_at` | timestamp | |
| `updated_at` | timestamp | |

---

## Key Design Decisions

**Method spoofing** — HTML forms only support GET and POST. `config/app.ts` sets `allowMethodSpoofing: true`, so PUT and DELETE actions use a hidden `_method` field:

```html
<form action="/posts/1?_method=DELETE" method="POST">...</form>
```

**Edge.js component model** — layouts use `@component` / `@slot` (not `@layout` / `@section`). Slot content is rendered via `{{{ await $slots.content() }}}` inside layout files.

**Auth middleware chain** — `InitializeAuthMiddleware` (from `@adonisjs/auth`) must be registered globally in `start/kernel.ts` before the named `auth` and `admin` middleware run, so that `ctx.auth` is populated on every request.

**Password hashing** — the `User` model uses `withAuthFinder` with the `scrypt` driver. Raw passwords are never stored or compared directly.

**Tailwind CDN** — custom CSS using `@apply` requires `<style type="text/tailwindcss">` so the Play CDN intercepts and processes the directives.

---

## Available Commands

```bash
# Development
npm run dev             # Start dev server with HMR
npm run build           # Compile TypeScript + bundle assets
npm run typecheck       # Type-check without emitting

# Database
node ace migration:run          # Run pending migrations
node ace migration:rollback     # Roll back last batch
node ace migration:status       # Show migration status

# Admin utility
node ace promote:admin <email>  # Promote a user to admin role

# Code quality
npm run lint            # ESLint
npm run format          # Prettier
```

---

## Development Notes

- The SQLite database is stored at `tmp/db.sqlite3`. This directory is created automatically.
- Session data is stored in a signed cookie (`SESSION_DRIVER=cookie`).
- Deleting a user also deletes all of their posts (CASCADE).
- An admin cannot delete their own account from the admin panel.
- All form validation errors are flashed back to the view via `inputErrorsBag` and shown inline.
