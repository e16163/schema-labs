# Schema Labs

The customer intake site (UC-01) and the Schema Labs Admin page (UC-02) from Ba's design use cases.

Live demo: https://e16163.github.io/schema-labs/ (runs in the browser on made-up data). Its "See the ACH demo" button opens the product, the [ACH Payments Demo](https://e16163.github.io/ACH-Payments/).

- The front page (`#`) is the intake page. A visitor sends their name, company web site, a summary of requirements and contact info, and gets a user name back, for example `janedoe-4821`.
- `#/about` is About Schema Labs: the manifesto and a short introduction, laid out after machina.how/manifesto (`frontend/src/AboutPage.tsx`). The front page's footer links to it.
- `#/admin` is the Schema Labs Admin page, behind a sign-in. It lists every submission, newest first. Open a row to set App Category, Detailed Requirements, Notes and Status.

The data is in one table, `schemaLabsCustomers` in the `schema_labs` database (`src/main/resources/db/migration/V1__schema_labs_customers.sql`). Its columns are exactly those in Ba's spec.

## Run it locally

Stack: Spring Boot 4, Java 21, MySQL and Flyway, the same as ACH-Payments. The pages are React (Vite) in `frontend/`; Maven builds them into the jar.

- `frontend/src/SchemaLabsPage.tsx` is the front page. Its hero shows the ACH Receiving screen drawn in HTML (`HeroDemo.tsx`) over the illustration `public/schema-labs-render.webp`.
- `frontend/src/AdminPage.tsx` is the sign-in and `CustomerQueuePage.tsx` the queue.
- `frontend/src/demo/server.ts` answers the same API in the browser for the GitHub Pages build (`npm run build:demo`, published by `.github/workflows/pages.yml`).

API: `POST /api/intake` is open. `POST /api/login` (form post), `POST /api/logout`, `GET /api/me`, `GET /api/admin/customers` and `PUT /api/admin/customers/{id}` are for the admin. Writes other than the intake send the `XSRF-TOKEN` cookie back in an `X-XSRF-TOKEN` header.

Credentials come from environment variables. The local ones are in `~/dev/schema-labs-credentials.txt`, not in this repo:

| Variable | Used for |
|---|---|
| `SCHEMA_LABS_DB_USER`, `SCHEMA_LABS_DB_PASSWORD` | the MySQL user that owns `schema_labs` |
| `SCHEMA_LABS_ADMIN_USERNAME`, `SCHEMA_LABS_ADMIN_PASSWORD` | the admin sign-in |
| `DB_HOST`, `DB_PORT` | MySQL (default `localhost:3306`) |
| `SPRING_MAIL_HOST`, `SPRING_MAIL_PORT`, `SPRING_MAIL_USERNAME`, `SPRING_MAIL_PASSWORD` | the SMTP account that sends request emails (for Gmail: `smtp.gmail.com`, `587`, the address, and an app password). Without `SPRING_MAIL_HOST` no email is sent. |
| `SCHEMA_LABS_NOTIFY_EMAILS` | the team addresses, comma separated, that get each new request |
| `SCHEMA_LABS_MAIL_FROM` | the From address (default: `SPRING_MAIL_USERNAME`) |

```bash
cd ~/Documents/GitHub/Schema-Labs && set -a && source ~/dev/mysql-credentials.txt && source ~/dev/schema-labs-credentials.txt && set +a && mvn spring-boot:run
```

Then open http://localhost:8090. Flyway creates the table on the first start. For page work, `cd frontend && npm run dev` serves the UI on :5173 and forwards `/api` to the server.

## Rules the code follows

- **Required fields.** All four intake fields are required. The web site must look like `example.com`. Contact info needs an email address or a phone number with at least 10 digits.
- **Request emails.** After a request is saved, the server emails the customer a copy if their contact info has an email address, and sends the team a separate notice, so the customer never sees the team's addresses. If mail fails, the request is still saved, the server logs a warning, and the page leaves out the "We sent a copy" line. The demo site has no server, so it sends no email.
- **User name. It is the name's letters and digits, lowercase with accents removed (`Trần Bảo` becomes `tranbao`), cut to 20 characters, plus `-` and 4 random digits. If that name is taken, the server tries a new suffix, up to 20 times. A name with no letters or digits becomes `customer-1234`.
- **New records.** A new record starts as `Pending`. App category, detailed requirements and notes stay empty until the admin fills them in.
- **Statuses.** The admin can set Pending, In Review, Qualified, Approved - 2-Week Build or Declined. Saving always refreshes `updated_date_timestamp`.
