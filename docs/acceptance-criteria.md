# WeatherSphere — Acceptance Criteria

---

## Version History

| Version | Date       | Author          | Changes                         |
|---------|------------|-----------------|----------------------------------|
| 1.0     | 2026-06-03 | QA Team         | Initial release                 |

---

## 1. Acceptance Criteria Convention

Each acceptance criterion follows the **Gherkin** format where applicable:

```
Given [precondition]
When [action]
Then [expected result]
```

### Priority Levels

| Level | Definition |
|-------|------------|
| **Must Have** | Blocking — feature not complete without this |
| **Should Have** | Important — minor issues acceptable |
| **Nice to Have** | Desirable — can be deferred |

---

## 2. Authentication

### AC-AUTH-001: User Registration

| Criterion | Priority |
|-----------|----------|
| Registration form displays fields: full name, email, password, confirm password | Must Have |
| Form validates email format with client-side and server-side validation | Must Have |
| Password must meet complexity requirements (12+ chars, upper, lower, digit, special) | Must Have |
| Password and confirm password must match | Must Have |
| Submitting valid data creates account with UNVERIFIED status | Must Have |
| Verification email is sent to the provided email address within 30 seconds | Must Have |
| Verification link expires after 24 hours | Must Have |
| Clicking verification link marks email as verified and returns success message | Must Have |
| Duplicate email returns "Email already registered" error | Must Have |
| Registration with empty fields shows validation errors | Must Have |
| Rate limiting: max 3 registration attempts per IP per hour | Should Have |

### AC-AUTH-002: Social Login (Google/Apple)

| Criterion | Priority |
|-----------|----------|
| "Sign in with Google" button is displayed on login page | Must Have |
| "Sign in with Apple" button is displayed on login page (iOS) | Must Have |
| Clicking social button redirects to OAuth provider consent screen | Must Have |
| Successful OAuth creates account (if new) or links (if existing email) | Must Have |
| OAuth flow completes and user is redirected back to dashboard | Must Have |
| Error from OAuth provider shows friendly error message | Should Have |

### AC-AUTH-003: Login

| Criterion | Priority |
|-----------|----------|
| Login form accepts email and password | Must Have |
| Successful login redirects to dashboard within 2 seconds | Must Have |
| Valid credentials return JWT access token and refresh token | Must Have |
| Invalid credentials return "Invalid email or password" error | Must Have |
| After 5 failed attempts, account is locked for 15 minutes | Must Have |
| Locked account shows "Account temporarily locked" message with retry time | Must Have |
| Unverified email shows "Please verify your email" prompt with resend option | Must Have |
| MFA-enabled account shows MFA challenge after password validation | Must Have |
| "Remember me" extends session to 30 days | Should Have |

### AC-AUTH-004: MFA Setup & Verification

| Criterion | Priority |
|-----------|----------|
| MFA setup page displays QR code for TOTP authenticator app | Must Have |
| User can scan QR code with Google Authenticator, Authy, or similar | Must Have |
| User enters 6-digit code to verify setup | Must Have |
| Backup codes (10 codes) are generated and displayed once | Must Have |
| User is prompted to download or copy backup codes | Should Have |
| On subsequent login, MFA code is required after password | Must Have |
| MFA code is valid for 30 seconds (TOTP standard) | Must Have |
| Invalid MFA code shows error, allows retry up to 3 times | Must Have |
| "Remember this device for 30 days" option is available | Should Have |

### AC-AUTH-005: Password Reset

| Criterion | Priority |
|-----------|----------|
| "Forgot Password" link is available on login page | Must Have |
| User enters email and receives reset link within 30 seconds | Must Have |
| Reset link expires after 15 minutes | Must Have |
| Expired link shows "Link expired, request a new one" | Must Have |
| Reset page enforces password complexity rules | Must Have |
| Successful reset shows confirmation and redirects to login | Must Have |
| All active sessions are invalidated after password change | Should Have |

---

## 3. Weather Data

### AC-WEA-001: Current Weather Display

| Criterion | Priority |
|-----------|----------|
| Dashboard displays current temperature in user's preferred units (°C/°F) | Must Have |
| Weather condition icon is displayed (sunny, cloudy, rainy, etc.) | Must Have |
| "Feels-like" temperature is displayed | Must Have |
| Humidity percentage is displayed | Must Have |
| Wind speed and direction (compass) are displayed | Must Have |
| Atmospheric pressure in hPa is displayed | Must Have |
| UV index with scale label (Low, Moderate, High, Very High, Extreme) is displayed | Should Have |
| Visibility distance is displayed | Should Have |
| Sunrise and sunset times are displayed | Should Have |
| Dew point temperature is displayed | Nice to Have |
| Auto-detected location name is displayed at the top of dashboard | Must Have |
| Data freshness timestamp ("Updated 5 min ago") is displayed | Should Have |
| Pull-to-refresh updates data | Should Have |
| Loading skeleton is shown while data is loading | Must Have |
| Error state shows friendly message with retry button | Must Have |

### AC-WEA-002: Location Search

| Criterion | Priority |
|-----------|----------|
| Search input is prominently displayed on dashboard | Must Have |
| Typing initiates autocomplete after 2 characters | Must Have |
| Autocomplete shows up to 10 suggestions with city name, country | Must Have |
| Search by city name returns relevant results | Must Have |
| Search by ZIP/postal code returns accurate result | Must Have |
| Search by "lat,lon" coordinates works for valid coordinates | Should Have |
| Selecting a result navigates to weather for that location | Must Have |
| Recent searches (last 5) are shown when search input is focused | Should Have |
| Clear search button is available | Must Have |
| Location not found shows "No results found" message | Must Have |

### AC-WEA-003: Favorite Locations

| Criterion | Priority |
|-----------|----------|
| "Add to Favorites" button/icon is available on weather view | Must Have |
| Favorites list displays saved locations with current temperature | Must Have |
| User can save up to 10 favorite locations | Must Have |
| Attempting to save 11th favorite shows limit message | Should Have |
| User can reorder favorites by drag-and-drop | Nice to Have |
| User can delete favorites with confirmation | Must Have |
| Favorites are synced across web and mobile devices | Must Have |
| Favorites are shown in sidebar/navigation for quick switching | Must Have |
| Clicking a favorite loads weather for that location | Must Have |

---

## 4. Forecast

### AC-FOR-001: 7-Day Forecast

| Criterion | Priority |
|-----------|----------|
| 7-day forecast cards are displayed with high/low temperatures | Must Have |
| Each card shows day name, condition icon, precipitation probability | Must Have |
| Cards are horizontally scrollable or swipeable | Must Have |
| Today's card is highlighted and shows current conditions | Must Have |
| Tapping/clicking a card expands to show hourly breakdown | Should Have |
| Loading state shows shimmer placeholders | Must Have |
| Empty state shows "Forecast unavailable" message | Should Have |

### AC-FOR-002: Hourly Forecast

| Criterion | Priority |
|-----------|----------|
| 48-hour timeline shows hourly temperature, condition, precipitation chance | Must Have |
| Timeline is horizontally scrollable | Must Have |
| Current hour is highlighted | Must Have |
| Key transition points (sunrise, sunset, weather changes) are marked | Should Have |
| Scrolling smooth at 60fps | Must Have |

### AC-FOR-003: Forecast Charts

| Criterion | Priority |
|-----------|----------|
| Temperature trend line chart is interactive (tap for exact values) | Should Have |
| Precipitation bar chart shows probability and volume | Should Have |
| Chart includes time range selector (3d, 7d, 14d) | Nice to Have |
| Charts are accessible with screen reader labels | Should Have |

---

## 5. Air Quality Index (AQI)

### AC-AQI-001: AQI Display

| Criterion | Priority |
|-----------|----------|
| AQI number is displayed with color-coded background (Green=Good, Yellow=Moderate, Orange=Unhealthy for Sensitive Groups, Red=Unhealthy, Purple=Very Unhealthy, Maroon=Hazardous) | Must Have |
| Category label is displayed (e.g., "Moderate") | Must Have |
| Dominant pollutant is identified and displayed | Must Have |
| Health implications text is displayed (e.g., "Air quality is acceptable...") | Should Have |

### AC-AQI-002: Pollutant Breakdown

| Criterion | Priority |
|-----------|----------|
| PM2.5 concentration with unit (µg/m³) and category is displayed | Must Have |
| PM10 concentration with unit and category is displayed | Must Have |
| O3 (Ozone) concentration with unit and category is displayed | Must Have |
| NO2 concentration with unit and category is displayed | Must Have |
| SO2 concentration with unit and category is displayed | Must Have |
| CO concentration with unit and category is displayed | Must Have |
| Each pollutant has a short description | Should Have |

### AC-AQI-003: Health Recommendations

| Criterion | Priority |
|-----------|----------|
| General health recommendation is displayed based on AQI level | Must Have |
| Sensitive group warnings are displayed (children, elderly, respiratory conditions) | Should Have |
| Activity suggestions (e.g., "Limit outdoor exertion") are displayed | Should Have |
| Recommendations are localized in user's language | Nice to Have |

---

## 6. Alerts & Notifications

### AC-ALE-001: Severe Weather Alerts

| Criterion | Priority |
|-----------|----------|
| Government-issued severe weather alerts are displayed on dashboard | Must Have |
| Alert shows: type, severity level, title, description, start/end time, affected area | Must Have |
| Severity is color-coded (Minor=Yellow, Moderate=Orange, Severe=Red, Extreme=Dark Red) | Must Have |
| Alert has dismiss/acknowledge action | Must Have |
| Push notification is sent for severe and extreme alerts | Must Have |
| Alert list shows active alerts sorted by severity (highest first) | Must Have |
| Tapping notification opens alert details | Must Have |

### AC-ALE-002: Custom Alert Thresholds

| Criterion | Priority |
|-----------|----------|
| Alert rules configuration page is accessible from settings | Must Have |
| User can create rule with: location, metric (temp/wind/precip/AQI), operator (>/</>=/<=), threshold value | Must Have |
| User can select notification channels per rule (push, email, SMS) | Must Have |
| User can set quiet hours per rule (start/end time) | Should Have |
| Rule can be enabled/disabled with toggle | Must Have |
| Up to 10 rules can be created | Must Have |
| When threshold is met, notification is delivered within 2 minutes | Must Have |
| Rule list shows status (active/inactive) and last triggered time | Should Have |

### AC-ALE-003: Notification History

| Criterion | Priority |
|-----------|----------|
| Notification history page lists all past notifications in reverse chronological order | Should Have |
| Filter by type (alert, forecast, system) | Should Have |
| Each notification shows title, body, timestamp, delivery status | Must Have |
| Unread notifications are visually distinguished | Must Have |
| "Mark all as read" action clears all unread badges | Should Have |

---

## 7. Admin Dashboard

### AC-ADM-001: User Management

| Criterion | Priority |
|-----------|----------|
| User list is paginated with configurable page size (10, 25, 50, 100) | Must Have |
| Search by name, email, or user ID | Must Have |
| Filter by status (active, suspended, deleted), role, registration date range | Must Have |
| Clicking a user shows detail view with profile info, activity log, sessions | Must Have |
| Admin can suspend user with reason prompt | Must Have |
| Admin can activate suspended user | Must Have |
| Admin can change user role (dropdown with confirmation) | Must Have |
| Admin cannot change own role | Must Have |
| Admin cannot delete SUPER_ADMIN role | Must Have |
| Actions are logged to audit trail | Must Have |
| Bulk actions (suspend selected, export selected) | Nice to Have |

### AC-ADM-002: System Analytics

| Criterion | Priority |
|-----------|----------|
| Overview dashboard shows: DAU, MAU, total users, API calls today, error rate, avg response time | Must Have |
| DAU/MAU chart with date range selector (7d, 30d, 90d) | Must Have |
| API usage chart by endpoint | Must Have |
| Error rate dashboard with breakdown by status code and service | Must Have |
| User growth chart | Should Have |
| Export to CSV/PDF | Should Have |
| Auto-refresh every 60 seconds | Should Have |

### AC-ADM-003: API Key Management

| Criterion | Priority |
|-----------|----------|
| API key list shows key name, prefix, status, rate limit, last used, created date | Must Have |
| Generate new API key with name and rate limit tier | Must Have |
| Copy API key on generation (shown once with warning) | Must Have |
| Revoke API key with confirmation dialog | Must Have |
| Usage chart per API key shows request volume over time | Should Have |

---

## 8. API Quality

### AC-API-001: Response Format

| Criterion | Priority |
|-----------|----------|
| All responses follow `{ "data": ..., "pagination": ... }` envelope | Must Have |
| All errors follow `{ "error": { "code": ..., "message": ..., "request_id": ..., "timestamp": ... } }` | Must Have |
| Pagination includes page, limit, total_items, total_pages, has_next, has_prev | Must Have |
| Rate limit headers (X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset) are returned | Must Have |

### AC-API-002: Error Handling

| Criterion | Priority |
|-----------|----------|
| Invalid JSON body returns 400 with PARSE_ERROR code | Must Have |
| Missing required fields return 400 with VALIDATION_ERROR | Must Have |
| Invalid auth token returns 401 with AUTH_TOKEN_INVALID | Must Have |
| Expired token returns 401 with AUTH_TOKEN_EXPIRED | Must Have |
| Insufficient permissions return 403 with FORBIDDEN | Must Have |
| Resource not found returns 404 with NOT_FOUND | Must Have |
| Rate limit exceeded returns 429 with RATE_LIMITED | Must Have |
| Server error returns 500 with INTERNAL_ERROR | Must Have |
| Error response includes unique request_id for debugging | Must Have |

---

## 9. Performance Acceptance

| Criterion | Target | Priority |
|-----------|--------|----------|
| P95 API response time | < 200ms | Must Have |
| P99 API response time | < 500ms | Must Have |
| Error rate | < 1% | Must Have |
| Page load (FCP) | < 1.5s | Must Have |
| Page load (LCP) | < 2.5s | Must Have |
| Mobile cold start | < 3s | Must Have |
| 99.9% uptime (monthly) | < 43 min downtime | Must Have |
| Concurrent user support | 10K CCU | Must Have |
| Cache hit ratio | > 90% | Should Have |
| Database query p95 | < 50ms | Must Have |

---

## 10. Non-Functional Acceptance

| Criterion | Target | Priority |
|-----------|--------|----------|
| WCAG 2.1 AA compliance | All pages pass automated audit | Must Have |
| Dark mode | All UI components support dark theme | Must Have |
| Multi-language | Phase 1: EN, ES, FR; Phase 2: DE, HI, JA | Must Have |
| Mobile responsive | All screens render correctly at 320px–4K | Must Have |
| Security headers | CSP, HSTS, X-Frame-Options, etc. present on all responses | Must Have |
| TLS 1.3 | All communications encrypted | Must Have |

---

*End of Acceptance Criteria*
