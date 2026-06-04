# WeatherSphere — Testing Strategy

---

## 1. Test Pyramid

```
                    ┌──────────────────────┐
                    │   E2E / UI Tests     │  ◄ 5%
                    │   (Cypress, Detox)   │
                    ├──────────────────────┤
                    │   Integration Tests  │  ◄ 15%
                    │   (Supertest, MSW)   │
                    ├──────────────────────┤
                    │   Contract Tests     │  ◄ 10%
                    │   (Pact, Spring      │
                    │    Cloud Contract)   │
                    ├──────────────────────┤
                    │   Unit Tests         │  ◄ 70%
                    │   (Jest, Vitest)     │
                    └──────────────────────┘
```

---

## 2. Unit Testing Plan

### 2.1 Scope

| Component | Coverage Target | Framework | Mock Strategy |
|-----------|----------------|-----------|---------------|
| Services (business logic) | 90%+ | Jest | Dependency injection mocks |
| Controllers / Route handlers | 85%+ | Jest + Supertest | Service mocking |
| Middleware | 90%+ | Jest | Request/response mocking |
| Utilities / Helpers | 95%+ | Jest | Pure functions, no mocks |
| Validators / DTOs | 95%+ | Jest | Input/output validation |
| Database repositories | 80%+ | Jest + test DB | In-memory or test container |

### 2.2 Testing Conventions

```typescript
describe('WeatherService', () => {
  describe('getCurrentWeather', () => {
    it('should return current weather data when location is valid', async () => {
      // Arrange
      const mockLocation = { lat: 40.7128, lon: -74.006 };
      const mockResponse = { temperature: 22.5, humidity: 65 };
      weatherApi.fetchCurrent.mockResolvedValue(mockResponse);

      // Act
      const result = await weatherService.getCurrentWeather(mockLocation);

      // Assert
      expect(result.temperature).toBe(22.5);
      expect(result.humidity).toBe(65);
      expect(weatherApi.fetchCurrent).toHaveBeenCalledWith(40.7128, -74.006);
    });

    it('should throw LocationNotFoundError when coordinates are invalid', async () => {
      await expect(
        weatherService.getCurrentWeather({ lat: 999, lon: 999 })
      ).rejects.toThrow(LocationNotFoundError);
    });

    it('should return cached data when available and fresh', async () => {
      // Mock cache hit
      cache.get.mockResolvedValue(cachedWeatherData);
      const result = await weatherService.getCurrentWeather(validLocation);
      expect(weatherApi.fetchCurrent).not.toHaveBeenCalled();
      expect(result).toEqual(cachedWeatherData);
    });
  });
});
```

### 2.3 Test Data Strategy

- **Factories**: Use `@faker-js/faker` for generating test data
- **Fixtures**: JSON files for complex API responses
- **Database**: Test containers with PostgreSQL for repository tests

---

## 3. Integration Testing Plan

### 3.1 Scope

| Test | Description | Tools |
|------|-------------|-------|
| API Contract Tests | Endpoint request/response validation | Supertest + Jest |
| Database Integration | Query correctness, transaction behavior | Testcontainers |
| Cache Integration | Redis read/write, TTL, invalidation | Testcontainers |
| External API Integration | Weather provider API mocks | MSW (Mock Service Worker) |
| Auth Flow | Registration → Login → Token refresh → Logout | Supertest + Jest |
| Error Handling | Validation errors, 4xx, 5xx responses | Supertest + Jest |

### 3.2 Integration Test Configuration

```typescript
// jest.integration.config.ts
export default {
  preset: 'ts-jest',
  testMatch: ['**/__tests__/**/*.integration.test.ts'],
  globalSetup: './test/setup/integration.setup.ts',
  globalTeardown: './test/setup/integration.teardown.ts',
  testTimeout: 60000, // 60s for container startup
};
```

### 3.3 Test Containers

```yaml
# docker-compose.test.yml
version: '3.8'
services:
  postgres-test:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: weathersphere_test
      POSTGRES_USER: test
      POSTGRES_PASSWORD: test
    ports:
      - "5433:5432"

  redis-test:
    image: redis:7-alpine
    ports:
      - "6380:6379"
```

---

## 4. End-to-End Testing Plan

### 4.1 E2E Test Scenarios

| Test ID | Scenario | Platform | Priority |
|---------|----------|----------|----------|
| E2E-01 | User registration → Login → Dashboard view | Web | Critical |
| E2E-02 | Current weather display with GPS location | Mobile | Critical |
| E2E-03 | Search location → View 7-day forecast | Web + Mobile | Critical |
| E2E-04 | View AQI → View pollutant breakdown | Web + Mobile | High |
| E2E-05 | Create alert rule → Trigger → Receive notification | Mobile | High |
| E2E-06 | Add/remove/reorder favorite locations | Web + Mobile | High |
| E2E-07 | Admin login → User management → Analytics view | Web | Medium |
| E2E-08 | Password reset flow (email → reset → login) | Web | High |
| E2E-09 | Offline data display (cached weather) | Mobile | Medium |
| E2E-10 | Multi-language switching | Web | Medium |

### 4.2 Web E2E (Cypress)

```typescript
describe('Weather Dashboard', () => {
  beforeEach(() => {
    cy.intercept('GET', '/v1/weather/current*', { fixture: 'weather.json' });
    cy.intercept('GET', '/v1/forecasts/daily*', { fixture: 'forecast.json' });
    cy.login('user@example.com', 'ValidPass123!');
  });

  it('should display current weather conditions', () => {
    cy.visit('/dashboard');
    cy.get('[data-testid="current-temp"]').should('be.visible');
    cy.get('[data-testid="condition-icon"]').should('be.visible');
    cy.get('[data-testid="humidity-value"]').should('contain', '65%');
    cy.get('[data-testid="wind-speed"]').should('contain', '12.3');
  });

  it('should allow location search and display results', () => {
    cy.visit('/dashboard');
    cy.get('[data-testid="search-input"]').type('London');
    cy.get('[data-testid="search-result"]').first().click();
    cy.get('[data-testid="location-name"]').should('contain', 'London');
  });

  it('should display 7-day forecast on forecast tab', () => {
    cy.visit('/dashboard');
    cy.get('[data-testid="forecast-tab"]').click();
    cy.get('[data-testid="forecast-card"]').should('have.length', 7);
  });
});
```

### 4.3 Mobile E2E (Detox)

```javascript
describe('Mobile Weather App', () => {
  beforeAll(async () => {
    await device.launchApp({ permissions: { location: 'always' } });
  });

  it('should show weather on app launch with location permission', async () => {
    await expect(element(by.id('current-temp'))).toBeVisible();
    await expect(element(by.id('location-name'))).toBeVisible();
  });

  it('should navigate to 7-day forecast', async () => {
    await element(by.id('forecast-tab')).tap();
    await expect(element(by.id('forecast-list'))).toBeVisible();
  });
});
```

---

## 5. Security Testing Plan

### 5.1 Testing Types

| Test Type | Frequency | Tools | Scope |
|-----------|-----------|-------|-------|
| SAST (Static Analysis) | Every PR | Semgrep, ESLint security plugin | Source code |
| DAST (Dynamic Analysis) | Weekly | OWASP ZAP, Burp Suite | Running application |
| Dependency Scanning | Daily | Snyk, Dependabot | Package dependencies |
| Container Scanning | Every build | Trivy, Docker Scout | Docker images |
| Penetration Testing | Quarterly | External firm | Full application |
| API Security Testing | Every release | Postman, OWASP ZAP | API endpoints |

### 5.2 Security Test Cases

| Test Case | Description | Expected Result |
|-----------|-------------|-----------------|
| SQL Injection | Attempt SQL injection in search fields | Parameterized query, no injection |
| XSS | Inject script tags in input fields | Output encoded, CSP blocks execution |
| CSRF | Submit cross-origin form | CSRF token validation fails |
| JWT Tampering | Modify JWT payload | Signature validation fails |
| Rate Limit Bypass | Exceed rate limits in bursts | 429 response after threshold |
| IDOR | Access another user's data via ID | 403 Forbidden returned |
| Path Traversal | Attempt ../ in URL | 404 or sanitized path |

---

## 6. Load & Performance Testing

### 6.1 Load Testing Tools

| Tool | Purpose | Test Scenarios |
|------|---------|----------------|
| k6 | Performance testing | API endpoint load tests |
| Artillery | Load simulation | User flow simulation |
| Locust | Distributed load testing | Breakpoint testing |
| Lighthouse | Frontend performance | Web vitals measurement |

### 6.2 Load Test Scenarios (See Performance Engineering)

---

## 7. Disaster Recovery Testing Plan

### 7.1 DR Test Scenarios

| Scenario | Frequency | RTO Validation | RPO Validation |
|----------|-----------|----------------|----------------|
| Single AZ failure | Quarterly | < 2 min | < 5 min |
| Entire region failure | Bi-annual | < 15 min | < 5 min |
| Database corruption | Quarterly | < 15 min | < 5 min (PITR) |
| Redis cluster failure | Quarterly | < 2 min | Near-zero (replica) |
| EKS cluster failure | Quarterly | < 5 min | - |

### 7.2 DR Test Procedure

```
1. Announce test to team
2. Simulate failure (kill AZ, corrupt data, etc.)
3. Trigger failover manually or via automation
4. Measure RTO (time from failure to service recovery)
5. Measure RPO (data loss measurement)
6. Verify data integrity
7. Roll back to primary
8. Document results and gaps
9. Update DR plan based on findings
```

---

## 8. Test Coverage Goals

| Layer | Current Target | Stretch Goal |
|-------|---------------|--------------|
| Unit Tests (Services) | 90% | 95% |
| Unit Tests (Controllers) | 85% | 90% |
| Integration Tests | 80% API coverage | 90% |
| E2E Tests | 30 critical paths | 50 paths |
| Contract Tests | All service boundaries | 100% |
| Security Tests | All OWASP Top 10 | Extended coverage |

---

## 9. Test Execution Pipeline

```
┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────┐
│   Lint     │  │ Unit Tests │  │ Build      │  │ Security   │  │ Container  │
│   + Type   │──│ + Coverage │──│ Artifacts  │──│ Scan       │──│ Build      │
│   Check    │  │            │  │            │  │            │  │            │
└────────────┘  └────────────┘  └────────────┘  └────────────┘  └────────────┘
                                                                     │
                                                          ┌──────────┴──────────┐
                                                          │                     │
                                                          ▼                     ▼
                                                   ┌────────────┐      ┌────────────┐
                                                   │ Integration│      │ Contract   │
                                                   │ Tests      │      │ Tests      │
                                                   └────────────┘      └────────────┘
                                                          │                     │
                                                          └──────────┬──────────┘
                                                                     │
                                                                     ▼
                                                              ┌────────────┐
                                                              │   E2E      │
                                                              │   Tests    │
                                                              └────────────┘
                                                                     │
                                                                     ▼
                                                              ┌────────────┐
                                                              │  Staging   │
                                                              │  Deploy    │
                                                              └────────────┘
```

---

*End of Testing Strategy*
