# company-portal
# Company Portal API & CMS

A secure, modular MERN-stack company portal, REST API, and content management system (CMS) built with **Node.js**, **Express**, **MongoDB Atlas**, and **React**. Features role-based access control (RBAC), `HttpOnly` JWT cookie authentication, a role-aware admin/staff dashboard, and complete REST APIs for site settings, dynamic CMS pages, job postings, candidate applications, and contact inquiries.

---

## Tech Stack

- **Frontend:** React (Vite), Tailwind CSS, Axios
- **Runtime & Framework:** Node.js, Express
- **Database:** MongoDB Atlas with Mongoose ODM
- **Authentication & Security:** JWT (`HttpOnly` cookies), `bcryptjs` password hashing, `cookie-parser`, CORS, custom `protect` & `authorize` RBAC middleware
- **Package Manager:** `pnpm`
- **Testing:** Postman Collection (v2.1)

---

## Features & Modules

- **Auth & RBAC:** Secure login, logout, and `/me` session verification with role enforcement (`admin`, `editor`, `hr`).
- **Role-Aware Dashboard:**
  - `admin`: Company Settings, CMS Pages, Jobs, Applications, Inquiries
  - `editor`: CMS Pages
  - `hr`: Jobs, Applications
- **Site Settings (Singleton):** Global company configuration (name, tagline, contact details, socials, maintenance mode) with automatic default initialization.
- **Page Content (CMS):** Dynamic page management supporting polymorphic lookups (`_id` or `slug`), section filtering, `?all=true` draft/published queries for the dashboard, and publish/unpublish toggles.
- **Jobs & Applications:** Public job listings and candidate submissions paired with protected HR/Admin review workflows.
- **Contact Inquiries:** Public inquiry submission with a protected admin/editor inbox and status tracking.

---

## Project Structure

```text
company-portal/
├── client/
│   └── src/
│       ├── api/             # Axios client configuration
│       ├── context/         # AuthContext (HttpOnly cookie session state)
│       └── pages/           # Dashboard, Login, Careers, etc.
└── server/
    ├── src/
    │   ├── config/          # Database & environment configuration
    │   ├── controllers/     # Route logic for each module
    │   ├── middleware/      # Auth (protect / authorize) & error handlers
    │   ├── models/          # Mongoose schemas (User, SiteSetting, PageContent, Jobs, Application, ContactInquiry)
    │   ├── routes/          # Express route definitions
    │   ├── seed/            # Seeding & user scripts (seedAdmin.js, createUser.js)
    │   └── app.js           # Express app & route mounting
    ├── .env.example
    └── package.json
```

---

## Getting Started

### 1. Prerequisites
- **Node.js** (v18+ recommended)
- **pnpm** (`npm install -g pnpm`)
- **MongoDB Atlas** cluster (or local MongoDB instance)

### 2. Installation
```bash
cd server
pnpm install
```

### 3. Environment Variables
Copy `.env.example` to `.env` and fill in your credentials:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d

# Admin seed credentials
ADMIN_NAME=Admin User
ADMIN_EMAIL=admin@companyportal.com
ADMIN_PASSWORD=ChooseAStrongPassword123
```

### 4. Seed Users & Staff Accounts
Seed the initial admin account:

```bash
node src/seed/seedAdmin.js
```

Create or update `editor`, `hr`, or additional `admin` accounts via the CLI script (passwords are automatically hashed by the `User` model's `pre('save')` hook; `server/.env` is resolved automatically regardless of working directory):

```bash
node src/seed/createUser.js "Abdi Editor" editor@companyportal.com "EditorPass123!" editor
node src/seed/createUser.js "Abdi HR" hr@companyportal.com "HrPass123!" hr
```

> Note: Avoid inserting raw passwords directly in MongoDB Atlas—always use a seed/CLI script or a Mongoose-backed endpoint so `bcrypt` hashing runs.

### 5. Run the Server & Client
```bash
# Backend API (from server/)
pnpm dev
```

The API will be available at `http://localhost:5000/api`.

---

## API Endpoints

### Auth (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/login` | Public | Authenticate user & set `HttpOnly` JWT cookie |
| `GET` | `/me` | Private | Get currently authenticated user profile |
| `POST` | `/logout` | Private | Clear JWT cookie and end session |

### Site Settings (`/api/settings`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | Fetch global site settings (auto-creates default if empty) |
| `PUT` | `/` | `admin` | Update global site settings |

### Page Content CMS (`/api/pages`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | Get published pages (supports `?section=` and `?all=true` for drafts) |
| `GET` | `/:slug` | Public | Get a single published page by slug |
| `POST` | `/` | `admin`, `editor` | Create a new page (supports `body` or `content`, `isPublished`) |
| `PUT` | `/:idOrSlug` | `admin`, `editor` | Update a page by MongoDB `_id` or `slug` |
| `DELETE` | `/:idOrSlug` | `admin`, `editor` | Delete a page by MongoDB `_id` or `slug` |

### Jobs (`/api/jobs`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | List open jobs (`?department=`, `?status=`, `?all=true`) |
| `GET` | `/:id` | Public | Get a single job posting |
| `POST` | `/` | `admin`, `hr` | Create a job posting |
| `PUT` | `/:id` | `admin`, `hr` | Update a job posting |
| `DELETE` | `/:id` | `admin`, `hr` | Delete a job posting |

### Applications (`/api/applications`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/` | Public | Submit a job application |
| `GET` | `/` | `admin`, `hr` | List all applications (`?job=`, `?status=`) |
| `PATCH` | `/:id` | `admin`, `hr` | Update application status or HR notes |
| `DELETE` | `/:id` | `admin`, `hr` | Delete an application |

### Contact Inquiries (`/api/inquiries`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/` | Public | Submit a contact inquiry |
| `GET` | `/` | `admin`, `editor` | List all inquiries (`?status=`) |
| `PATCH` | `/:id` | `admin`, `editor` | Update inquiry status (`new`, `read`, `replied`, `archived`) |
| `DELETE` | `/:id` | `admin`, `editor` | Delete an inquiry |

---

## Testing with Postman
1. Import the **Company Portal API** collection JSON into Postman.
2. Select the **Company Portal - Local** environment (`baseUrl = http://localhost:5000/api`).
3. Run `POST /auth/login` first — Postman automatically stores the `HttpOnly` `jwt` cookie for all protected requests.
4. Run `POST /auth/logout` last and confirm protected routes return `401 Unauthorized`.

---

## License
MIT