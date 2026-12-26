# FatickChari Blood-Seba: server

REST API for FatickChari Blood-Seba, a platform that connects people who need blood with donors in the same upazila.

- **Live API:** https://fatickchari-blood-seba-api.vercel.app
- **Live site:** https://fatickchari-blood-seba.vercel.app
- **Client code:** https://github.com/devwithefran99/FatickChari_blood_seba

## Key features

- Checks the JWT that the client issues, using the client's public keys
- Reads the role and status from the database on every request, so a block or a role change works at once
- Three roles (donor, volunteer, admin), each with its own guards
- Donation requests with filters, pagination and the pending, in progress, done and canceled states
- Donor search by blood group, district and upazila, without exposing email addresses
- Funding through Stripe Checkout; each payment is checked with Stripe and saved only once
- Blood donation assistant with Gemini, limited per visitor

## Routes

| Method | Path | Who can use it |
| --- | --- | --- |
| GET | `/donors` | Everyone |
| GET | `/donations/pending` | Everyone |
| POST | `/messages` | Everyone |
| POST | `/chat` | Everyone, 20 questions in 10 minutes |
| GET | `/users/me` | Logged in |
| GET | `/users` | Admin |
| PATCH | `/users/:id/role`, `/users/:id/status` | Admin |
| GET | `/donations` | Admin, volunteer |
| POST | `/donations` | Active user |
| GET | `/donations/mine`, `/donations/:id` | Logged in |
| PUT, DELETE | `/donations/:id` | Requester, admin |
| PATCH | `/donations/:id/donate` | Active user |
| PATCH | `/donations/:id/status` | Requester, volunteer, admin |
| GET | `/funds` | Logged in |
| POST | `/funds/checkout`, `/funds/confirm` | Logged in |
| GET | `/stats`, `/stats/requests` | Admin, volunteer |

## npm packages

`express`, `mongodb`, `jose`, `zod`, `stripe`, `cors`, `express-rate-limit`, `dotenv`. For tests: `supertest`.

## Run it locally

1. `npm install`
2. Copy `.env.example` to `.env` and fill in the values
3. `npm run dev`

The client app must be running too, because the API checks tokens against its public keys. Run the tests with `npm test`.

## Demo data

`npm run seed` adds sample donors, requests and funds so every page has something to show. Running it again replaces the old samples. `npm run seed:clear` removes them. Both commands only touch documents marked `demo: true`, and demo accounts have no password, so nobody can log in with them.

## Structure

```
src/
  config/        environment and database connection
  constants/     roles, statuses, districts and upazilas
  middlewares/   token check, role guards, error handler
  modules/       one folder per feature: routes and service
  utils/         shared helpers
scripts/         demo data
tests/           API tests
```
