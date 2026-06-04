# WeatherSphere — Use Case Documentation

---

## 1. Use Case Diagram (Text Representation)

```
                    ┌──────────────────────────────────────────────────┐
                    │                 WeatherSphere                     │
                    │                                                   │
    ┌──────────┐    │  ┌─────────────┐  ┌─────────────┐               │
    │          │    │  │  Register    │  │  Login       │               │
    │  Guest   │────┼──│  Account     │  │  with Email  │               │
    │  User    │    │  └─────────────┘  └─────────────┘               │
    └──────────┘    │                                                   │
                    │         ┌──────────────────┐                      │
    ┌──────────┐    │         │   View Current   │                      │
    │          │    │         │   Weather        │                      │
    │  General │────┼─────────│   Search Location │                      │
    │  User    │    │         │   View Forecast   │                      │
    └──────────┘    │         │   View AQI        │                      │
                    │         │   Save Favorites  │                      │
                    │         └──────────────────┘                      │
                    │                                                   │
    ┌──────────┐    │  ┌──────────────────┐  ┌───────────────┐         │
    │          │    │  │  Set Alerts      │  │  View Maps    │         │
    │  Farmer  │────┼──│  Custom Thresholds │  │  Agricultural │         │
    └──────────┘    │  └──────────────────┘  │  Data         │         │
                    │                        └───────────────┘         │
    ┌──────────┐    │                                                   │
    │  Admin   │────┼─── User Management ─── System Analytics           │
    └──────────┘    │   Content Management ─ API Key Management         │
                    │                                                   │
    ┌──────────┐    │  ┌────────────────────────────────┐              │
    │ 3rd Party│────┼──│   Consume Weather API           │              │
    │  Dev     │    │  └────────────────────────────────┘              │
    └──────────┘    │                                                   │
                    └──────────────────────────────────────────────────┘
```

---

## 2. Actors

| Actor | Type | Description |
|-------|------|-------------|
| Guest User | Primary | Unauthenticated user browsing public weather data |
| General User | Primary | Registered user with full personal features |
| Farmer | Primary | Registered user with agricultural-specific needs |
| Traveler | Primary | User focused on multi-location and route weather |
| Government Agent | Primary | User needing official data for public safety |
| Logistics Manager | Primary | User needing fleet-route weather intelligence |
| Admin | Primary | System administrator managing platform |
| Third-Party Developer | Secondary | External developer consuming WeatherSphere API |
| Weather Data Provider | External | Third-party weather data source |
| Notification System | External | Push notification delivery service |

---

## 3. Use Case Specifications

### UC-001: Register Account

| Field | Value |
|-------|-------|
| Use Case ID | UC-001 |
| Use Case Name | Register Account |
| Actor | Guest User |
| Description | User creates a new WeatherSphere account |
| Precondition | User is on registration page, not authenticated |
| Postcondition | User account created, verification email sent |
| Main Flow | 1. User navigates to registration page 2. User enters email, password, confirm password 3. User submits form 4. System validates input 5. System creates account (status: UNVERIFIED) 6. System sends verification email 7. System returns success with instructions |
| Alternate Flow | 2a. User clicks "Sign in with Google" → OAuth flow 2b. User clicks "Sign in with Apple" → Apple Sign-In flow |
| Exception Flow | 4a. Email already exists → return error "Email already registered" 4b. Invalid email format → return validation error 4c. Password too weak → return password requirements |

### UC-002: Authenticate User

| Field | Value |
|-------|-------|
| Use Case ID | UC-002 |
| Use Case Name | Authenticate User |
| Actor | General User |
| Description | User logs into the platform |
| Precondition | User has verified account |
| Postcondition | User receives JWT access and refresh tokens |
| Main Flow | 1. User navigates to login page 2. User enters email and password 3. User submits 4. System validates credentials 5. System checks account status (verified, not locked) 6. System issues access token (24h) and refresh token (7d) 7. System redirects to dashboard |
| Exception Flow | 4a. Invalid credentials → increment failed attempts, return error 4b. Account locked (>5 attempts) → return lockout message 4c. Account unverified → return verification reminder 4d. MFA enabled → redirect to MFA challenge |

### UC-003: View Current Weather

| Field | Value |
|-------|-------|
| Use Case ID | UC-003 |
| Use Case Name | View Current Weather |
| Actor | General User |
| Description | User views current weather conditions for a location |
| Precondition | User is on weather dashboard |
| Postcondition | Weather data displayed |
| Main Flow | 1. System detects user location (GPS/IP) 2. System calls Weather Service 3. Weather Service checks Redis cache 4. Cache miss → call external weather API 5. System normalizes and stores data 6. System returns current conditions 7. UI renders weather dashboard |
| Alternate Flow | 1a. User searches for specific location → skip auto-detect 1b. User selects saved favorite → use saved coordinates |
| Exception Flow | 3a. External API unavailable → return cached data with freshness indicator 4a. Invalid coordinates → return location error 5a. Rate limited → queue and retry with backoff |

### UC-004: View 7-Day Forecast

| Field | Value |
|-------|-------|
| Use Case ID | UC-004 |
| Use Case Name | View 7-Day Forecast |
| Actor | General User |
| Description | User views 7-day weather forecast |
| Precondition | User has selected a location |
| Postcondition | Forecast data displayed in daily and hourly views |
| Main Flow | 1. User navigates to Forecast tab 2. System retrieves forecast data 3. System returns daily summary cards 4. User can expand each day for hourly breakdown |
| Exception Flow | 2a. Forecast data unavailable → display message "Forecast unavailable" |

### UC-005: Set Weather Alerts

| Field | Value |
|-------|-------|
| Use Case ID | UC-005 |
| Use Case Name | Set Weather Alerts |
| Actor | Farmer / General User |
| Description | User configures custom weather alert thresholds |
| Precondition | User is authenticated and logged in |
| Postcondition | Alert rules saved and monitoring active |
| Main Flow | 1. User navigates to Alert Settings 2. User selects location for alert 3. User sets threshold type (temp/wind/precip) 4. User sets threshold value 5. User selects notification channels (push/email/SMS) 6. User configures quiet hours 7. User saves alert rule 8. System confirms and begins monitoring |
| Alternate Flow | 3a. User selects "Severe Weather Only" → uses government-issued alerts |
| Exception Flow | 7a. Too many rules (max 10) → display limit error |

### UC-006: Admin — Manage Users

| Field | Value |
|-------|-------|
| Use Case ID | UC-006 |
| Use Case Name | Manage Users |
| Actor | Admin |
| Description | Admin views and manages platform users |
| Precondition | Admin is authenticated with ADMIN or SUPER_ADMIN role |
| Postcondition | User list displayed, actions performed |
| Main Flow | 1. Admin navigates to Admin → Users 2. System displays paginated user list 3. Admin searches/filters users 4. Admin selects user to view details 5. Admin performs action (suspend/activate/change role) 6. System confirms action |
| Exception Flow | 5a. Admin cannot modify own role 5b. SUPER_ADMIN role cannot be assigned via UI |

### UC-007: Consume Weather API

| Field | Value |
|-------|-------|
| Use Case ID | UC-007 |
| Use Case Name | Consume Weather API |
| Actor | Third-Party Developer |
| Description | External developer consumes WeatherSphere REST API |
| Precondition | Developer has valid API key with appropriate rate limits |
| Postcondition | JSON response returned |
| Main Flow | 1. Developer sends HTTP request with API key in header 2. API Gateway validates API key 3. Rate limiter checks usage 4. Request routed to appropriate service 5. Service processes request 6. Response returned in standard format |
| Exception Flow | 2a. Invalid API key → 401 Unauthorized 3a. Rate limit exceeded → 429 Too Many Requests 4a. Service unavailable → 503 with Retry-After header |

---

*End of Use Case Documentation*
