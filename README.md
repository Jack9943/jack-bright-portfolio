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

## Railway deployment

1. Deploy this repository as a Node.js service and provision a MySQL service in the same Railway project.
2. Set these variables on the Node.js service, using Railway references for the MySQL service:
   - `DB_HOST=${{MySQL.MYSQLHOST}}`
   - `DB_USER=${{MySQL.MYSQLUSER}}`
   - `DB_PASSWORD=${{MySQL.MYSQLPASSWORD}}`
   - `DB_NAME=portfolio`
   - `NODE_ENV=production`
   - `JWT_SECRET` to a unique, random value of at least 32 characters
3. Run `npm run setup-db` once from the app service to create the schema and seed sample data. It preserves existing data and only seeds when the projects table is empty.
4. Create an admin account with `npm run create-admin` from the app service.
5. Generate a public domain for the Node.js service. Configure SMTP variables separately if email notifications are needed.

## Test URLs

- Home page: http://localhost:3000/
- Health check: http://localhost:3000/api/health
- Admin dashboard: http://localhost:3000/admin/

## Security notes

- `.env` is not committed.
- `JWT_SECRET` must be at least 32 characters long.
- The cookie is `httpOnly` and `sameSite=strict`.
- The server refuses to start without the required environment settings.
