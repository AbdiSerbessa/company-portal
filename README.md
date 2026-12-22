# company-portal
# Company Portal API & CMS

A secure, modular MERN-stack backend and content management system (CMS) built with **Node.js**, **Express**, and **MongoDB Atlas**. Features role-based access control (RBAC), `HttpOnly` JWT cookie authentication, and complete REST APIs for site settings, dynamic CMS pages, job postings, candidate applications, and contact inquiries.

---

## Tech Stack

- **Runtime & Framework:** Node.js, Express
- **Database:** MongoDB Atlas with Mongoose ODM
- **Authentication & Security:** JWT (`HttpOnly` cookies), `bcryptjs` password hashing, `cookie-parser`, custom `protect` & `authorize` RBAC middleware
- **Package Manager:** `pnpm`
- **Testing:** Postman Collection (v2.1)

---

## Features & Modules

- **Auth & RBAC:** Secure login, logout, and `/me` session verification with role enforcement (`admin`, `editor`, `hr`).
- **Site Settings (Singleton):** Global company configuration (name, tagline, contact details, socials, maintenance mode) with automatic default initialization.
- **Page Content (CMS):** Dynamic, slug-based page management with section filtering and publish controls.
- **Jobs & Applications:** Public job listings and candidate submissions paired with protected HR/Admin review workflows.
- **Contact Inquiries:** Public inquiry submission with a protected admin/editor inbox and status tracking.

---

## Project Structure

```text
server/
├── src/
│   ├── config/          # Database & environment configuration
│   ├── controllers/     # Route logic for each module
│   ├── middleware/      # Auth (protect / authorize) & error handlers
│   ├── models/          # Mongoose schemas (User, SiteSetting, PageContent, Jobs, Application, ContactInquiry)
│   ├── routes/          # Express route definitions
│   ├── seed/            # Admin seeding script (seedAdmin.js)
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

### 4. Seed the Initial Admin Account
```bash
node src/seed/seedAdmin.js
```

### 5. Run the Server
```bash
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
| `GET` | `/` | Public | Get all published pages (supports `?section=`) |
| `GET` | `/:slug` | Public | Get a single published page by slug |
| `POST` | `/` | `admin`, `editor` | Create a new page |
| `PUT` | `/:slug` | `admin`, `editor` | Update a page by slug |
| `DELETE` | `/:slug` | `admin`, `editor` | Delete a page by slug |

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