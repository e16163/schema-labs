# Schema Labs

The customer intake site (UC-01) and the Schema Labs Admin page (UC-02) from Ba's design use cases.

- `/` is the intake page. A visitor sends their name, company web site, a summary of requirements and contact info, and gets a user name back, for example `janedoe-4821`.
- `/admin.html` is the admin page, behind a sign-in. It lists every submission, newest first. Click a row to set App Category, Detailed Requirements, Notes and Status.

The data is in one table, `schemaLabsCustomers` in the `schema_labs` database (`src/main/resources/db/migration/V1__schema_labs_customers.sql`). Its columns are exactly those in Ba's spec.

## Run it locally

Stack: Spring Boot 4, Java 21, MySQL and Flyway, the same as ACH-Payments. The pages are plain HTML and JavaScript in `src/main/resources/static`.

The pages are light and follow ramp.com's layout. Text is Host Grotesk; the admin queue shows user names in JetBrains Mono. Assets are in `static/assets`:

- `logo.svg` is the Schema Labs mark, and `favicon.svg` is the mark on a dark square.
- `ach-demo-light.jpg` is a screenshot of the ACH Payments Demo (ACH Receiving Processing, made-up data), shown on the intake page.
- `render.svg` is the drawing next to it, a placeholder until a generated image replaces it.

Credentials come from environment variables. The local ones are in `~/dev/schema-labs-credentials.txt`, not in this repo:

| Variable | Used for |
|---|---|
| `SCHEMA_LABS_DB_USER`, `SCHEMA_LABS_DB_PASSWORD` | the MySQL user that owns `schema_labs` |
| `SCHEMA_LABS_ADMIN_USERNAME`, `SCHEMA_LABS_ADMIN_PASSWORD` | the admin sign-in |
| `DB_HOST`, `DB_PORT` | MySQL (default `localhost:3306`) |

```bash
cd ~/Documents/GitHub/Schema-Labs && set -a && source ~/dev/mysql-credentials.txt && source ~/dev/schema-labs-credentials.txt && set +a && mvn spring-boot:run
```

Then open http://localhost:8090. Flyway creates the table on the first start.

## Rules the code follows

- **Required fields.** All four intake fields are required. The web site must look like `example.com`. Contact info needs an email address or a phone number with at least 10 digits.
- **User name.** It is the name's letters and digits, lowercase with accents removed (`Trần Bảo` becomes `tranbao`), cut to 20 characters, plus `-` and 4 random digits. If that name is taken, the server tries a new suffix, up to 20 times. A name with no letters or digits becomes `customer-1234`.
- **New records.** A new record starts as `Pending`. App category, detailed requirements and notes stay empty until the admin fills them in.
- **Statuses.** The admin can set Pending, In Review, Qualified, Approved - 2-Week Build or Declined. Saving always refreshes `updated_date_timestamp`.
