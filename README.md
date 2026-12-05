# Jack Bright Portfolio

A full-stack portfolio website for Jack Bright built with HTML, CSS, vanilla JavaScript, Express, and MySQL.

## Features

- Responsive portfolio landing page with sticky header, sidebar, featured projects, services, testimonials, and contact form
- Express API with MySQL integration and parameterized queries
- Admin dashboard for projects, testimonials, and inquiries
- JWT-based admin authentication using an httpOnly cookie
- Server-side validation, rate limiting, honeypot, and security headers
- Email notification support via Nodemailer when SMTP configuration is present

## Setup

1. Open the project folder and copy the sample environment file:
   ```bash
   copy .env.example .env
   ```
2. Update `.env` with your local MySQL details and optional SMTP settings.
3. Create the database and tables:
   ```bash
   mysql -u root -p < schema.sql
   ```
4. Seed the sample data:
   ```bash
   mysql -u root -p < seed.sql
   ```
5. Install the dependencies:
   ```bash
   npm install
   ```
6. Create the admin account:
   ```bash
   npm run create-admin
   ```
7. Start the server:
   ```bash
   npm start
   ```

## Test URLs

- Home page: http://localhost:3000/
- Health check: http://localhost:3000/api/health
- Admin dashboard: http://localhost:3000/admin/

## Security notes

- `.env` is not committed.
- `JWT_SECRET` must be at least 32 characters long.
- The cookie is `httpOnly` and `sameSite=strict`.
- The server refuses to start without the required environment settings.
