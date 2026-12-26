# FatickChari Blood-Seba: server

Express API for the FatickChari Blood-Seba blood donation platform.

## Run it locally

1. `npm install`
2. Copy `.env.example` to `.env` and fill in the values
3. `npm run dev`

The client app must be running too, because the API checks tokens against its public keys.

## Structure

```
src/
  config/        environment and database connection
  constants/     roles and statuses
  middlewares/   token check, role guards, error handler
  modules/       one folder per feature: routes, controller, service
  utils/         shared helpers
```
