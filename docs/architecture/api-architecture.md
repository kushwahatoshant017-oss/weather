# WeatherSphere — API Architecture

---

## 1. REST API Standards

### 1.1 Base URL

| Environment | URL |
|-------------|-----|
| Development | `https://dev-api.weathersphere.com/v1` |
| Staging | `https://staging-api.weathersphere.com/v1` |
| Production | `https://api.weathersphere.com/v1` |

### 1.2 Naming Convention

- **Resources**: Plural nouns (`/users`, `/weather`, `/locations`)
- **Sub-resources**: Nested under parent (`/users/{id}/favorites`)
- **Actions**: HTTP methods (GET, POST, PUT, PATCH, DELETE)
- **Snake Case**: Request/response fields use `snake_case`
- **No verbs in URLs**: Use HTTP methods for actions

### 1.3 HTTP Methods

| Method | Usage | Idempotent |
|--------|-------|------------|
| GET | Retrieve resource(s) | Yes |
| POST | Create resource | No |
| PUT | Full update | Yes |
| PATCH | Partial update | Yes |
| DELETE | Remove resource | Yes |

### 1.4 Versioning Strategy

- **Strategy**: URL path versioning (`/v1/`, `/v2/`)
- **Deprecation**: 6-month deprecation window with `Sunset` header
- **Changelog**: Published at `/docs/changelog`

---

## 2. Authentication & Authorization

### 2.1 Authentication Methods

| Method | Header | Use Case |
|--------|--------|----------|
| JWT Access Token | `Authorization: Bearer <token>` | End-user API calls |
| API Key | `X-API-Key: <key>` | Third-party developer access |

### 2.2 JWT Token Structure

```json
{
  "sub": "user-uuid",
  "email": "user@example.com",
  "roles": ["USER"],
  "iat": 1680000000,
  "exp": 1680086400,
  "iss": "weathersphere-auth"
}
```

### 2.3 RBAC Permissions Matrix

| Resource | SUPER_ADMIN | ADMIN | USER | API Key |
|----------|-------------|-------|------|---------|
| /users | CRUD | CRUD (non-admin) | R (own) | - |
| /weather | R | R | R | R |
| /forecasts | R | R | R | R |
| /aqi | R | R | R | R |
| /alerts | CRUD | R | R | R |
| /locations | CRUD | CRUD | R | R |
| /admin/* | CRUD | R (limited) | - | - |

---

## 3. API Endpoints

### 3.1 Authentication Service

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/auth/register` | User registration | Public |
| POST | `/auth/login` | User login | Public |
| POST | `/auth/refresh` | Refresh access token | Bearer |
| POST | `/auth/logout` | Invalidate session | Bearer |
| POST | `/auth/mfa/setup` | Enable MFA | Bearer |
| POST | `/auth/mfa/verify` | Verify MFA code | Bearer |
| POST | `/auth/password/reset-request` | Request password reset | Public |
| POST | `/auth/password/reset` | Reset password | Reset Token |
| POST | `/auth/verify-email` | Verify email | Verification Token |

### 3.2 User Service

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/users/me` | Get current user profile | Bearer |
| PATCH | `/users/me` | Update profile | Bearer |
| DELETE | `/users/me` | Delete account | Bearer |
| GET | `/users/me/favorites` | List favorite locations | Bearer |
| POST | `/users/me/favorites` | Add favorite location | Bearer |
| DELETE | `/users/me/favorites/{id}` | Remove favorite | Bearer |
| PUT | `/users/me/favorites/reorder` | Reorder favorites | Bearer |
| GET | `/users/me/preferences` | Get preferences | Bearer |
| PATCH | `/users/me/preferences` | Update preferences | Bearer |
| GET | `/users/me/alert-rules` | List alert rules | Bearer |
| POST | `/users/me/alert-rules` | Create alert rule | Bearer |
| PATCH | `/users/me/alert-rules/{id}` | Update alert rule | Bearer |
| DELETE | `/users/me/alert-rules/{id}` | Delete alert rule | Bearer |

### 3.3 Weather Service

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/weather/current` | Current weather (auto-location) | Optional |
| GET | `/weather/current?lat={lat}&lon={lon}` | Current weather by coords | Optional |
| GET | `/weather/current?city={city}` | Current weather by city | Optional |
| GET | `/weather/current?zip={zip}&country={code}` | Current weather by ZIP | Optional |
| GET | `/weather/summary?lat={lat}&lon={lon}` | Weather summary card | Optional |

### 3.4 Forecast Service

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/forecasts/daily?lat={lat}&lon={lon}&days={1-7}` | Daily forecast | Optional |
| GET | `/forecasts/hourly?lat={lat}&lon={lon}&hours={1-48}` | Hourly forecast | Optional |
| GET | `/forecasts/trends?lat={lat}&lon={lon}&metric={metric}` | Forecast chart data | Optional |

### 3.5 AQI Service

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/aqi/current?lat={lat}&lon={lon}` | Current AQI | Optional |
| GET | `/aqi/forecast?lat={lat}&lon={lon}&days={1-5}` | AQI forecast | Optional |
| GET | `/aqi/history?lat={lat}&lon={lon}&days={1-7}` | Historical AQI | Optional |
| GET | `/aqi/pollutants` | Pollutant reference data | Public |

### 3.6 Alert Service

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/alerts/active?lat={lat}&lon={lon}` | Active alerts for area | Optional |
| GET | `/alerts/{id}` | Alert details | Optional |
| GET | `/alerts/history` | User alert history | Bearer |

### 3.7 Location Service

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/locations/search?q={query}&limit={10}` | Search locations | Public |
| GET | `/locations/geocode?lat={lat}&lon={lon}` | Reverse geocode | Public |
| GET | `/locations/popular` | Popular locations | Public |
| GET | `/locations/{id}` | Location details | Public |

### 3.8 Notification Service

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/notifications` | User notifications | Bearer |
| PATCH | `/notifications/{id}/read` | Mark as read | Bearer |
| PATCH | `/notifications/read-all` | Mark all as read | Bearer |
| POST | `/notifications/register-device` | Register FCM/APNs token | Bearer |

### 3.9 Admin Service

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/admin/users` | List users (paginated) | Admin |
| GET | `/admin/users/{id}` | User details | Admin |
| PATCH | `/admin/users/{id}/status` | Update user status | Admin |
| PATCH | `/admin/users/{id}/roles` | Update user roles | Admin |
| GET | `/admin/analytics/overview` | System overview KPIs | Admin |
| GET | `/admin/analytics/users` | User analytics | Admin |
| GET | `/admin/analytics/api-usage` | API usage metrics | Admin |
| GET | `/admin/analytics/errors` | Error rate dashboard | Admin |
| GET | `/admin/api-keys` | List API keys | Admin |
| POST | `/admin/api-keys` | Generate API key | Admin |
| DELETE | `/admin/api-keys/{id}` | Revoke API key | Admin |

### 3.10 Health & Monitoring

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/health` | Basic health check | Public |
| GET | `/health/ready` | Readiness probe | Internal |
| GET | `/health/live` | Liveness probe | Internal |
| GET | `/health/dependencies` | Downstream dependency status | Internal |

---

## 4. Error Response Standards

### 4.1 Error Response Format

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request payload contains invalid fields",
    "details": [
      {
        "field": "email",
        "message": "Must be a valid email address",
        "code": "INVALID_FORMAT"
      }
    ],
    "request_id": "req_abc123",
    "timestamp": "2026-06-02T14:30:00Z"
  }
}
```

### 4.2 HTTP Status Codes

| Code | Description | Usage |
|------|-------------|-------|
| 200 | OK | Successful GET, PATCH |
| 201 | Created | Successful POST |
| 204 | No Content | Successful DELETE |
| 400 | Bad Request | Validation errors |
| 401 | Unauthorized | Missing/invalid auth |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource not found |
| 409 | Conflict | Duplicate resource |
| 422 | Unprocessable Entity | Business logic violation |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Unexpected server error |
| 502 | Bad Gateway | Upstream failure |
| 503 | Service Unavailable | Temporary maintenance |
| 504 | Gateway Timeout | Upstream timeout |

### 4.3 Standard Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| VALIDATION_ERROR | 400 | Input validation failed |
| AUTH_INVALID_CREDENTIALS | 401 | Invalid email/password |
| AUTH_TOKEN_EXPIRED | 401 | Access token expired |
| AUTH_TOKEN_INVALID | 401 | Invalid token |
| FORBIDDEN | 403 | Insufficient role |
| NOT_FOUND | 404 | Resource not found |
| RATE_LIMITED | 429 | Too many requests |
| INTERNAL_ERROR | 500 | Internal server error |
| SERVICE_UNAVAILABLE | 503 | Service temporarily down |
| DEPENDENCY_FAILURE | 502 | External API failure |

---

## 5. Pagination Standards

### 5.1 Request

```http
GET /admin/users?page=1&limit=20&sort=created_at:desc&filter[status]=active
```

### 5.2 Response

```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total_items": 1523,
    "total_pages": 77,
    "has_next": true,
    "has_prev": false,
    "next_url": "/v1/admin/users?page=2&limit=20",
    "prev_url": null
  }
}
```

---

## 6. Rate Limiting Standards

| Tier | Rate Limit | Burst | Window |
|------|------------|-------|--------|
| Anonymous | 30 req/min | 50 | 1 min sliding |
| Authenticated User | 100 req/min | 150 | 1 min sliding |
| API Key (Free) | 1000 req/min | 2000 | 1 min sliding |
| API Key (Pro) | 5000 req/min | 10000 | 1 min sliding |
| API Key (Enterprise) | Custom | Custom | Custom |

### Rate Limit Headers

```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 87
X-RateLimit-Reset: 1680090000
Retry-After: 45
```

---

## 7. API Gateway Strategy

### 7.1 Gateway Responsibilities

- **Authentication**: Validate JWT tokens and API keys
- **Rate Limiting**: Token bucket algorithm per client
- **Request Validation**: Schema validation (JSON Schema)
- **Request/Response Transformation**: Header injection, response normalization
- **Caching**: Response caching for GET endpoints (10s–300s TTL)
- **Logging**: Structured request logging
- **Monitoring**: Metrics emission (latency, status codes, throughput)
- **Circuit Breaking**: Fail-fast when downstream services are degraded

### 7.2 Gateway Stack

| Component | Technology |
|-----------|------------|
| API Gateway | AWS API Gateway / Kong |
| Service Mesh | Istio (optional) |
| Load Balancer | AWS ALB (Application Load Balancer) |
| DNS | AWS Route53 |
| CDN | AWS CloudFront |

---

## 8. OpenAPI / Swagger Structure

```yaml
openapi: 3.0.3
info:
  title: WeatherSphere API
  description: Enterprise Weather Intelligence Platform API
  version: 1.0.0
  contact:
    name: WeatherSphere Engineering
    email: api@weathersphere.com
  license:
    name: Proprietary

servers:
  - url: https://api.weathersphere.com/v1
    description: Production server
  - url: https://staging-api.weathersphere.com/v1
    description: Staging server

components:
  securitySchemes:
    BearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
    ApiKeyAuth:
      type: apiKey
      in: header
      name: X-API-Key

  schemas:
    WeatherResponse:
      type: object
      properties:
        location:
          $ref: '#/components/schemas/Location'
        current:
          $ref: '#/components/schemas/CurrentWeather'
        forecast:
          $ref: '#/components/schemas/ForecastSummary'

    CurrentWeather:
      type: object
      properties:
        temperature:
          type: number
          example: 22.5
        feels_like:
          type: number
          example: 21.0
        humidity:
          type: integer
          example: 65
        wind_speed:
          type: number
          example: 12.3
        wind_deg:
          type: integer
          example: 180
        condition:
          type: string
          example: "Partly cloudy"
        icon:
          type: string
          example: "02d"
        uv_index:
          type: number
          example: 5.2

    ErrorResponse:
      type: object
      properties:
        error:
          type: object
          properties:
            code:
              type: string
            message:
              type: string
            request_id:
              type: string
            timestamp:
              type: string
              format: date-time

    Pagination:
      type: object
      properties:
        page:
          type: integer
        limit:
          type: integer
        total_items:
          type: integer
        total_pages:
          type: integer

paths:
  /weather/current:
    get:
      summary: Get current weather
      description: Returns current weather conditions for a location
      tags: [Weather]
      parameters:
        - name: lat
          in: query
          schema:
            type: number
          description: Latitude
        - name: lon
          in: query
          schema:
            type: number
          description: Longitude
      responses:
        '200':
          description: Successful response
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/WeatherResponse'
        '400':
          description: Invalid parameters
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ErrorResponse'
        '429':
          description: Rate limit exceeded
```

---

## 9. WebSocket API (Real-Time Updates)

| Event | Direction | Description |
|-------|-----------|-------------|
| `weather.update` | Server → Client | Live weather data push |
| `alert.new` | Server → Client | New alert notification |
| `forecast.update` | Server → Client | Forecast data refresh |
| `user.subscribe` | Client → Server | Subscribe to location |
| `user.unsubscribe` | Client → Server | Unsubscribe from location |

---

*End of API Architecture*
