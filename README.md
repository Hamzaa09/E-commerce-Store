# JOGKAR - E-Commerce Store

A fully custom-built, production-grade MERN e-commerce platform with a polished storefront, a role-protected admin dashboard, hardened backend security, and an AI chat assistant to help customers about the store.

<p align="right">

[View Source Code](https://github.com/Hamzaa09/E-commerce-Store) &nbsp; | &nbsp;
[Live Demo](https://e-commerce-store-clientside.vercel.app)

</p>

## Overview

A complete storefront-to-checkout experience backed by an admin dashboard that gives full visibility and control over the store - products, orders, users, blogs, and customer queries - all in one place. Engineered with dual-token JWT authentication, Redis-backed rate limiting, atomic database transactions, and centralized error handling.

## Key Features

**Storefront**

- Polished, responsive UI with pagination and loading skeletons for a smooth browsing experience
- Client-side form validation powered by `react-hook-form` for fast, reliable user inputs
- AI-powered chat assistant that answers questions about the store
- Multi-provider authentication - sign in with Google (via Google Sign-In), Facebook, or email
- Shopping cart and secure checkout with full Stripe payment integration

**Admin Dashboard**

- Protected via Role-Based Access Control (RBAC) to restrict administrative routes and actions
- Complete store analytics and statistics at a glance
- Manage products, users, blogs, and customer queries
- Upload product media via Cloudinary and publish new products and blog posts directly from the dashboard

**Backend Architecture & Security**

- **Authentication & Authorization:** Dual-token JWT flow (short-lived Access Tokens + Refresh Tokens) paired with Role-Based Access Control (RBAC)
- **Rate Limiting & Security Hardening:** Redis-backed rate limiting to prevent brute-force and API abuse, alongside security middlewares (`helmet`, strict CORS, and request sanitization)
- **Database Integrity:** MongoDB ACID transactions to ensure atomic order creation and inventory updates
- **Code Quality & Reliability:** Centralized global error-handling middleware for consistent API error responses

## Tech Stack

**Frontend**

![React](https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=white)
![Redux Toolkit](https://img.shields.io/badge/Redux%20Toolkit-764ABC?style=flat-square&logo=redux&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![DaisyUI](https://img.shields.io/badge/DaisyUI-5A0EF8?style=flat-square&logo=daisyui&logoColor=white)
![MUI](https://img.shields.io/badge/MUI-007FFF?style=flat-square&logo=mui&logoColor=white)
![ApexCharts](https://img.shields.io/badge/ApexCharts-008FFB?style=flat-square)

**Backend**

![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=flat-square&logo=jsonwebtokens&logoColor=white)

**Services & Integrations**

![Stripe](https://img.shields.io/badge/Stripe-635BFF?style=flat-square&logo=stripe&logoColor=white)
![Cloudinary](https://img.shields.io/badge/Cloudinary-3448C5?style=flat-square&logo=cloudinary&logoColor=white)
![n8n](https://img.shields.io/badge/n8n-EA4B71?style=flat-square&logo=n8n&logoColor=white)
![Google](https://img.shields.io/badge/Google%20Sign--In-4285F4?style=flat-square&logo=google&logoColor=white)
![Facebook](https://img.shields.io/badge/Facebook%20Login-1877F2?style=flat-square&logo=facebook&logoColor=white)
![Nodemailer](https://img.shields.io/badge/Nodemailer-22B573?style=flat-square)

## Project Structure

```text

├── backEnd/
│   ├── connection/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routers/
│   ├── store/
│   ├── uploads/
│   ├── utilities/
│   ├── .env.example
│   ├── .gitignore
│   ├── index.js
│   ├── package-lock.json
│   ├── package.json
│   └── vercel.json
├── frontEnd/
│   ├── public/
│   ├── src/
│   ├── store/
│   ├── utilities/
│   ├── .env.example
│   ├── .gitignore
│   ├── eslint.config.js
│   ├── index.html
│   ├── package-lock.json
│   ├── package.json
│   ├── README.md
│   ├── vercel.json
│   └── vite.config.js
├── .gitignore
├── index.js
└── README.md
```

## Setup & Run

**1. Clone the repo**

```bash
git clone https://github.com/Hamzaa09/E-commerce-Store.git
cd E-commerce-Store
```

**2. Backend setup**

```bash
cd backEnd
npm install
```

Create a `.env` file in `backEnd/` with:

```env
PORT=
NODE_ENV=
MONGO_URI=
FRONTEND_URI=
JWT_TOKEN_PERIOD=
JWT_TOKEN_PERIOD_LIMIT=
JWT_TOKEN_SECRET=
CLIENT_ID=
CLIENT_SECRET=
BACKEND_URI=
IMAGE_URI=
STRIPE_SECRET=
EMAIL_USER=
EMAIL_PASS=
CLOUDINARY_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CLOUDINARY_URL=

ACCESS_TOKEN_SECRET=
REFRESH_TOKEN_SECRET=
REDIS_URL=
```

```bash
npm run dev
```

**3. Frontend setup**

```bash
cd frontEnd
npm install
```

Create a `.env` file in `frontEnd/` with:

```env
VITE_URI=
VITE_GOOGLE_CLIENT_ID=
VITE_FACEBOOK_ID=
VITE_STRIPE_PUBLISHABLE_KEY=
VITE_CHAT_WEBHOOK_URL=
```

```bash
npm run dev
```

## Author

Muhammad Hamza - [github.com/Hamzaa09](https://github.com/Hamzaa09) | [LinkedIn](https://www.linkedin.com/in/muhammad-hamza-109413300/)
