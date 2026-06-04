# WeatherSphere — Launch Readiness Report

**Generated:** 2026-06-03
**Score:** 58/100 — MVP, NOT production-ready

---

## Critical Issues (7) — Must fix before launch

| # | Issue | File | Impact |
|---|-------|------|--------|
| 1 | Plaintext refresh tokens stored in DB | `prisma/schema.prisma` (Session.refreshToken) | Token theft → permanent account hijack |
| 2 | Deprecated OpenWeatherMap daily endpoint used | `src/services/weather.service.ts` | Daily forecasts will break when OWM sunsets 2.5 |
| 3 | Hardcoded default JWT/encryption/db secrets | `src/config/index.ts:90-96,132-135` | Zero-effort credential stuffing on fresh deploy |
| 4 | No Prisma migrations in repo | `prisma/migrations/` (empty/missing) | Cannot `migrate deploy` — manual SQL only |
| 5 | No SSL enforcement for production DB | `prisma/schema.prisma` | Credentials + data in plaintext over public internet |
| 6 | CSP fully disabled | `src/server.ts` (`helmet.contentSecurityPolicy(false)`) | XSS vulnerability — all script sources allowed |
| 7 | Error handler leaks Prama internals to client | `src/middleware/errorHandler.ts:29-40` | Information disclosure (table/column names, constraints) |

## High Issues (12) — Fix before launch or soon after

| # | Issue | File | Impact |
|---|-------|------|--------|
| 1 | `requeryPermission` middleware broken (dead import) | `src/middleware/auth.middleware.ts` | Role-based access control non-functional |
| 2 | `CHANGES_BY` alert condition buggy | `src/services/alert.service.ts` | Alerts on `CHANGES_BY` trigger incorrectly |
| 3 | Circuit breaker race condition | `src/utils/circuitBreaker.ts` | Concurrent requests can bypass open state |
| 4 | Redis cache date deserialization | `src/database/redis.ts` | Date objects stored as ISO strings → data loss |
| 5 | Missing AQI description/color in response | `src/controllers/aqi.controller.ts` (description/color mapped but baked inconsistently) | Frontend can't display AQI label |
| 6 | Missing transactions on critical multi-write ops | Various repositories | Partial failure → inconsistent DB state |
| 7 | Shared loading/error flags in weather slice | `frontend/src/store/slices/weather-slice.ts:138-148` | All 4 API calls share one loading/error state |
| 8 | No error boundary on frontend | Any page component | Any render crash → white screen |
| 9 | Token refresh race condition | `frontend/src/services/axios-instance.ts` | Concurrent 401s → multiple refresh calls |
| 10 | i18n bloat — all locales bundled | `next.config.js` missing `localeDetection` config | Unnecessary bundle size |
| 11 | Hardcoded dashboard coordinates | `frontend/src/lib/constants.ts` (DEFAULT_LOCATION) | Users outside default location see wrong weather |
| 12 | Email service removed but routes remain | `src/services/auth.service.ts` calls `emailService` | Verification/password-reset routes fail at runtime |

## Medium Issues (18)

- No httpOnly cookies for tokens (stored in `localStorage`)
- `refreshToken` stored in Redux store (XSS-readable)
- `User-Agent` check on auth routes non-existent
- No CSRF protection (token-based auth partially mitigates this)
- Password complexity not enforced server-side (frontend-only)
- No account lockout on failed login attempts
- Rate-limit headers not exposed in responses
- Weather provider API keys not encrypted at rest
- No CI/CD pipeline configured
- No health check endpoint for Docker (missing from routes)
- Prisma `rawResponse` field stores full API response — potential PII leak
- No request ID tracking across logs
- `winston-daily-rotate-file` not installed — rotation is file-size based only
- Frontend has no PWA/offline support
- No Sentry or error monitoring configured
- No database migration validation step in Docker entrypoint
- Frontend lacks meta tags for SEO on dynamic pages
- No unit tests for frontend

## Low Issues (3)

- Frontend console warnings from unused imports (cosmetic)
- `any` types in controller mappers
- Missing JSDoc on public service methods

## Production Checklist

### Before First Deploy
- [ ] Override all defaults: `JWT_SECRET`, `JWT_REFRESH_SECRET`, `ENCRYPTION_KEY`, `DATABASE_PASSWORD`, `COOKIE_SECRET`
- [ ] Encrypt `refreshToken` before DB storage (e.g., `crypto.createCipheriv`)
- [ ] Enable `sslmode=require` in `DATABASE_URL` for Neon
- [ ] Resolve CSP: set `helmet.contentSecurityPolicy` with proper directives or remove the disable
- [ ] Fix `errorHandler.ts` — strip Prisma error details in production
- [ ] Run `prisma migrate dev` to generate migration files, then commit
- [ ] Set `NODE_ENV=production` in Render env vars
- [ ] Set frontend `NEXT_PUBLIC_API_URL` to Render backend URL

### Before Going Live
- [ ] Add httpOnly cookie storage for access token (migrate from `localStorage`)
- [ ] Add error boundary component to frontend
- [ ] Add request IDs (`uuid` middleware) to logs
- [ ] Fix shared loading/error state in weather slice (separate per fetch type)
- [ ] Add account lockout after N failed login attempts
- [ ] Add CSRF token validation on mutation endpoints
- [ ] Configure Sentry or similar error tracking
- [ ] Configure CI/CD (GitHub Actions or Render auto-deploy)
- [ ] Remove `email.service.ts` dependency or stub it gracefully

### First Month
- [ ] Migrate refresh tokens to httpOnly cookies
- [ ] Add unit + integration tests for frontend
- [ ] Replace `any` types in controller mappers
- [ ] Add PWA support (manifest, service worker)
- [ ] Add `winston-daily-rotate-file` for date-based log rotation
- [ ] Add audit logging for admin actions
- [ ] Add database connection pooling (PgBouncer via Neon)
- [ ] Add user-configurable default location

## Strengths

- TypeScript strict mode across both projects — 0 errors
- Clean layered architecture (routes → controllers → services → repositories)
- Proper error class hierarchy (`ApiError` with status codes)
- Circuit breaker pattern for external API resilience
- Provider fallback chain (Open-Meteo → WeatherAPI → OpenWeatherMap)
- Explicit Prisma `select` clauses — no over-fetching of sensitive fields
- Request validation with Joi + `stripUnknown`
- Graceful shutdown handling (SIGTERM/SIGINT)
- Structured JSON logging with file rotation
- Helmets + CORS + rate limiting on critical routes
- Frontend-backend contract now fully aligned (6 mismatches resolved)
- Render Blueprint + Dockerfile prepared for deployment
