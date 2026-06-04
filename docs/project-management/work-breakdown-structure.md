# WeatherSphere — Work Breakdown Structure (WBS)

---

## Version History

| Version | Date       | Author          | Changes                         |
|---------|------------|-----------------|----------------------------------|
| 1.0     | 2026-06-03 | Project Manager | Initial release                 |

---

## 1. WBS Overview

The WeatherSphere project is decomposed into **7 Level-1 categories** across **3 dimensions**: Technology, Process, and People.

### WBS Notation

```
1.0  Category
     1.1  Sub-category
          1.1.1  Work Package
                 [Estimate: X SP | Owner: Role | Effort: X hrs]
```

---

## 2. WBS Level 1: Project Management (PM)

```
1.0  PROJECT MANAGEMENT
│     [Total: 40 SP | Owner: Scrum Master]
│
     1.1  Sprint Management
     │     [Total: 15 SP | Owner: Scrum Master]
     │
     │    1.1.1  Sprint planning (12 sprints × 2h)          [2 SP | SM | 24 hrs]
     │    1.1.2  Daily standup facilitation                  [2 SP | SM | 30 hrs]
     │    1.1.3  Sprint review preparation                   [2 SP | SM | 12 hrs]
     │    1.1.4  Retrospective facilitation                  [2 SP | SM | 12 hrs]
     │    1.1.5  Backlog refinement (weekly × 24)            [3 SP | PO + SM | 24 hrs]
     │    1.1.6  Sprint backlog tracking (Jira admin)        [2 SP | SM | 12 hrs]
     │    1.1.7  Velocity and burndown reporting             [2 SP | SM | 12 hrs]
     │
     1.2  Stakeholder Communication
     │     [Total: 8 SP | Owner: Product Owner]
     │
     │    1.2.1  Weekly stakeholder status reports           [2 SP | PO | 24 hrs]
     │    1.2.2  Monthly steering committee deck             [3 SP | PO | 18 hrs]
     │    1.2.3  Quarterly board presentation                [3 SP | PO | 12 hrs]
     │
     1.3  Risk Management
     │     [Total: 5 SP | Owner: Scrum Master]
     │
     │    1.3.1  Bi-weekly risk register review              [2 SP | SM | 12 hrs]
     │    1.3.2  Risk mitigation action tracking              [2 SP | SM | 12 hrs]
     │    1.3.3  Incident response drills                    [1 SP | DevOps | 8 hrs]
     │
     1.4  Quality Management
     │     [Total: 12 SP | Owner: QA Lead]
     │
     │    1.4.1  Test strategy documentation                 [3 SP | QA | 16 hrs]
     │    1.4.2  Test case review cycles                     [3 SP | QA | 24 hrs]
     │    1.4.3  QA sign-off process per release             [3 SP | QA | 12 hrs]
     │    1.4.4  Defect tracking and triage                  [3 SP | QA | 24 hrs]
     │
     1.5  Documentation
          [Total: 10 SP | Owner: Tech Writer + Team]
          │
          1.5.1  Architecture decision records (ADRs)        [2 SP | Arch | 16 hrs]
          1.5.2  API documentation (Swagger)                 [3 SP | BE + TW | 24 hrs]
          1.5.3  Deployment runbook                          [2 SP | DevOps | 16 hrs]
          1.5.4  Developer onboarding guide                  [1 SP | BE | 8 hrs]
          1.5.5  User manual / help center                   [2 SP | TW | 20 hrs]

```

---

## 3. WBS Level 2: Infrastructure & DevOps (OPS)

```
2.0  INFRASTRUCTURE & DEVOPS
│     [Total: 95 SP | Owner: DevOps Lead]
│
     2.1  AWS Infrastructure
     │     [Total: 45 SP | Owner: DevOps Lead]
     │
     │    2.1.1  VPC Design & Provisioning
     │    │      [Total: 10 SP]
     │    │
     │    │      2.1.1.1  VPC creation (10.0.0.0/16)        [2 SP | DevOps | 8 hrs]
     │    │      2.1.1.2  Public subnets (3 AZ × 1)          [2 SP | DevOps | 4 hrs]
     │    │      2.1.1.3  Private app subnets (3 AZ × 1)     [2 SP | DevOps | 4 hrs]
     │    │      2.1.1.4  Private DB subnets (3 AZ × 1)      [1 SP | DevOps | 4 hrs]
     │    │      2.1.1.5  Private cache subnets (3 AZ × 1)   [1 SP | DevOps | 4 hrs]
     │    │      2.1.1.6  NAT Gateways (3 AZ)                 [1 SP | DevOps | 4 hrs]
     │    │      2.1.1.7  Route tables + associations         [1 SP | DevOps | 4 hrs]
     │    │
     │    │    2.1.2  EKS Cluster
     │    │    │      [Total: 12 SP]
     │    │    │
     │    │    │      2.1.2.1  EKS control plane              [3 SP | DevOps | 8 hrs]
     │    │    │      2.1.2.2  Managed node groups (3 types)  [3 SP | DevOps | 12 hrs]
     │    │    │      2.1.2.3  Cluster Autoscaler setup        [2 SP | DevOps | 8 hrs]
     │    │    │      2.1.2.4  IAM roles for service accounts  [2 SP | DevOps | 8 hrs]
     │    │    │      2.1.2.5  ECR repositories + policies     [2 SP | DevOps | 4 hrs]
     │    │    │
     │    │    2.1.3  RDS PostgreSQL
     │    │    │      [Total: 8 SP]
     │    │    │
     │    │    │      2.1.3.1  Primary instance (db.r6g.xlarge)       [2 SP | DevOps | 8 hrs]
     │    │    │      2.1.3.2  Multi-AZ standby                       [1 SP | DevOps | 4 hrs]
     │    │    │      2.1.3.3  Read replicas (2)                      [1 SP | DevOps | 4 hrs]
     │    │    │      2.1.3.4  Cross-region replica (DR)              [1 SP | DevOps | 4 hrs]
     │    │    │      2.1.3.5  PgBouncer connection pooling            [1 SP | DevOps | 4 hrs]
     │    │    │      2.1.3.6  Automated backups + PITR               [1 SP | DevOps | 4 hrs]
     │    │    │      2.1.3.7  Performance Insights + monitoring       [1 SP | DevOps | 4 hrs]
     │    │    │
     │    │    2.1.4  ElastiCache Redis
     │    │    │      [Total: 6 SP]
     │    │    │
     │    │    │      2.1.4.1  Redis cluster (3 shards × 2 nodes)     [3 SP | DevOps | 12 hrs]
     │    │    │      2.1.4.2  Redis standby for DR                    [1 SP | DevOps | 4 hrs]
     │    │    │      2.1.4.3  Parameter group + security group        [1 SP | DevOps | 4 hrs]
     │    │    │      2.1.4.4  Backup + snapshot configuration         [1 SP | DevOps | 4 hrs]
     │    │    │
     │    │    2.1.5  S3 + CloudFront
     │    │    │      [Total: 5 SP]
     │    │    │
     │    │    │      2.1.5.1  S3 buckets (data lake, assets, logs)   [2 SP | DevOps | 8 hrs]
     │    │    │      2.1.5.2  S3 lifecycle policies                    [1 SP | DevOps | 4 hrs]
     │    │    │      2.1.5.3  CloudFront distribution + WAF            [2 SP | DevOps | 8 hrs]
     │    │    │
     │    │    2.1.6  Route53 + ALB
     │    │           [Total: 4 SP]
     │    │
     │    │           2.1.6.1  DNS zones + records                     [2 SP | DevOps | 4 hrs]
     │    │           2.1.6.2  ALB configuration (internal + external) [2 SP | DevOps | 8 hrs]
     │    │
     │     2.2  CI/CD Pipeline
     │     │    [Total: 20 SP | Owner: DevOps Lead]
     │     │
     │     │    2.2.1  GitHub Actions workflows
     │     │    │      [Total: 10 SP]
     │     │    │
     │     │    │      2.2.1.1  Lint + type-check workflow              [2 SP | DevOps | 8 hrs]
     │     │    │      2.2.1.2  Unit test + coverage workflow            [2 SP | DevOps | 8 hrs]
     │     │    │      2.2.1.3  Build + security scan workflow           [2 SP | DevOps | 8 hrs]
     │     │    │      2.2.1.4  Docker build + push to ECR              [2 SP | DevOps | 8 hrs]
     │     │    │      2.2.1.5  Integration test workflow                [2 SP | DevOps | 8 hrs]
     │     │    │
     │     │    2.2.2  Deployment automation
     │     │    │      [Total: 10 SP]
     │     │    │
     │     │    │      2.2.2.1  Helm chart creation per service         [3 SP | DevOps | 16 hrs]
     │     │    │      2.2.2.2  Staging deploy workflow                  [2 SP | DevOps | 8 hrs]
     │     │    │      2.2.2.3  Production deploy workflow (manual)     [2 SP | DevOps | 8 hrs]
     │     │    │      2.2.2.4  Rollback automation                     [2 SP | DevOps | 8 hrs]
     │     │    │      2.2.2.5  Canary deployment strategy               [1 SP | DevOps | 8 hrs]
     │     │    │
     │     2.3  Monitoring & Observability
     │           [Total: 30 SP | Owner: DevOps Lead]
     │
     │           2.3.1  Prometheus setup                                [5 SP | DevOps | 16 hrs]
     │           2.3.2  Grafana dashboards (4 dashboards)               [5 SP | DevOps | 20 hrs]
     │           2.3.3  CloudWatch dashboards + alarms                  [3 SP | DevOps | 12 hrs]
     │           2.3.4  AlertManager + PagerDuty integration            [3 SP | DevOps | 8 hrs]
     │           2.3.5  Loki log aggregation                            [3 SP | DevOps | 8 hrs]
     │           2.3.6  Jaeger distributed tracing                      [5 SP | DevOps | 16 hrs]
     │           2.3.7  Custom business metrics instrumentation         [3 SP | BE + DevOps | 12 hrs]
     │           2.3.8  Uptime monitoring + status page                 [3 SP | DevOps | 8 hrs]

```

---

## 4. WBS Level 3: Backend Services (BE)

```
3.0  BACKEND SERVICES
│     [Total: 195 SP | Owner: Backend Lead]
│
     3.1  Auth Service
     │     [Total: 42 SP | Owner: Backend E1]
     │
     │    3.1.1  Registration + email verification              [5 SP | BE | 40 hrs]
     │    3.1.2  Login + JWT token management                   [5 SP | BE | 40 hrs]
     │    3.1.3  OAuth2 integration (Google + Apple)            [8 SP | BE | 64 hrs]
     │    3.1.4  MFA setup + verification (TOTP)                [8 SP | BE | 64 hrs]
     │    3.1.5  Password reset flow                            [3 SP | BE | 24 hrs]
     │    3.1.6  Session management + token refresh             [5 SP | BE | 40 hrs]
     │    3.1.7  Rate limiting middleware                       [3 SP | BE | 16 hrs]
     │    3.1.8  RBAC middleware + permission system            [5 SP | BE | 40 hrs]
     │
     3.2  User Service
     │     [Total: 21 SP | Owner: Backend E1]
     │
     │    3.2.1  Profile CRUD endpoints                        [5 SP | BE | 40 hrs]
     │    3.2.2  Preferences management (units, timezone)       [3 SP | BE | 16 hrs]
     │    3.2.3  Favorite locations CRUD                       [5 SP | BE | 40 hrs]
     │    3.2.4  Recent searches tracking                      [3 SP | BE | 16 hrs]
     │    3.2.5  Account deletion + data export                [5 SP | BE | 32 hrs]
     │
     3.3  Weather Service
     │     [Total: 42 SP | Owner: Backend E2]
     │
     │    3.3.1  External data source integration (3 providers) [13 SP | BE | 80 hrs]
     │    3.3.2  Data normalization layer                       [5 SP | BE | 40 hrs]
     │    3.3.3  Cache layer (Redis read/write)                 [5 SP | BE | 32 hrs]
     │    3.3.4  Circuit breaker pattern                        [5 SP | BE | 32 hrs]
     │    3.3.5  Current weather endpoints                      [5 SP | BE | 40 hrs]
     │    3.3.6  Weather summary/composite endpoint             [3 SP | BE | 24 hrs]
     │    3.3.7  Health check + data staleness monitoring       [3 SP | BE | 16 hrs]
     │    3.3.8  Metric calculation (UV, dew point, feels-like) [3 SP | BE | 24 hrs]
     │
     3.4  Forecast Service
     │     [Total: 26 SP | Owner: Backend E3]
     │
     │    3.4.1  7-day daily forecast endpoint                 [8 SP | BE | 64 hrs]
     │    3.4.2  48-hour hourly forecast endpoint               [8 SP | BE | 64 hrs]
     │    3.4.3  Forecast chart data endpoint                   [5 SP | BE | 40 hrs]
     │    3.4.4  Forecast caching strategy                      [5 SP | BE | 32 hrs]
     │
     3.5  AQI Service
     │     [Total: 21 SP | Owner: Backend E2]
     │
     │    3.5.1  AQI data ingestion + normalization            [5 SP | BE | 40 hrs]
     │    3.5.2  Pollutant breakdown (6 pollutants)             [5 SP | BE | 40 hrs]
     │    3.5.3  AQI forecast (5-day) + historical              [5 SP | BE | 40 hrs]
     │    3.5.4  Health recommendation engine                   [5 SP | BE | 40 hrs]
     │    3.5.5  Pollutant reference data                       [1 SP | BE | 8 hrs]
     │
     3.6  Alert Service
     │     [Total: 26 SP | Owner: Backend E1]
     │
     │    3.6.1  Government alert ingestion (NOAA, ECMWF)      [8 SP | BE | 64 hrs]
     │    3.6.2  Custom threshold matching engine               [8 SP | BE | 64 hrs]
     │    3.6.3  Alert CRUD + history                           [5 SP | BE | 40 hrs]
     │    3.6.4  Alert rule management                          [5 SP | BE | 40 hrs]
     │
     3.7  Notification Service
     │     [Total: 21 SP | Owner: Backend E1]
     │
     │    3.7.1  Push notification service (FCM + APNs)        [5 SP | BE | 40 hrs]
     │    3.7.2  Email delivery (AWS SES templates)            [5 SP | BE | 40 hrs]
     │    3.7.3  SMS delivery (AWS SNS)                        [3 SP | BE | 24 hrs]
     │    3.7.4  Device token registration + management         [5 SP | BE | 40 hrs]
     │    3.7.5  Notification history + read status             [3 SP | BE | 24 hrs]
     │
     3.8  Admin Service
     │     [Total: 13 SP | Owner: Backend E3]
     │
     │    3.8.1  User management endpoints (list, search, suspend)  [5 SP | BE | 40 hrs]
     │    3.8.2  API key management endpoints                       [5 SP | BE | 40 hrs]
     │    3.8.3  System health endpoint                             [3 SP | BE | 16 hrs]
     │
     3.9  Analytics Service
     │     [Total: 21 SP | Owner: Backend E3]
     │
     │    3.9.1  TimescaleDB setup + schema                    [5 SP | BE | 24 hrs]
     │    3.9.2  Event ingestion pipeline                       [5 SP | BE | 40 hrs]
     │    3.9.3  Analytics query endpoints                      [5 SP | BE | 40 hrs]
     │    3.9.4  Report generation (CSV/PDF)                    [3 SP | BE | 24 hrs]
     │    3.9.5  Materialized view setup for dashboards         [3 SP | BE | 16 hrs]
     │
     3.10  Location Service
     │      [Total: 13 SP | Owner: Backend E2]
     │
     │     3.10.1  Location search with autocomplete            [5 SP | BE | 40 hrs]
     │     3.10.2  Geocoding + reverse geocoding                [5 SP | BE | 40 hrs]
     │     3.10.3  Popular locations + location cache           [3 SP | BE | 24 hrs]
     │
     3.11  Infrastructure / Cross-Cutting
            [Total: 13 SP | Owner: Backend Lead]
            │
            3.11.1  WebSocket setup for real-time updates       [5 SP | BE | 32 hrs]
            3.11.2  Database schema + migrations + seeding       [5 SP | BE | 40 hrs]
            3.11.3  API Gateway route configuration              [3 SP | BE | 16 hrs]

```

---

## 5. WBS Level 4: Frontend (FE)

```
4.0  FRONTEND (WEB)
│     [Total: 95 SP | Owner: Frontend Lead]
│
     4.1  Project Setup & Design System
     │     [Total: 18 SP]
     │
     │    4.1.1  Next.js scaffold + routing + state mgmt       [5 SP | FE | 32 hrs]
     │    4.1.2  Component library (shadcn/ui) setup           [5 SP | FE | 40 hrs]
     │    4.1.3  Theme system (light + dark)                   [3 SP | FE | 16 hrs]
     │    4.1.4  Responsive layout + grid system               [5 SP | FE | 32 hrs]
     │
     4.2  Authentication Pages
     │     [Total: 10 SP]
     │
     │    4.2.1  Login page                                     [3 SP | FE | 24 hrs]
     │    4.2.2  Registration page                              [3 SP | FE | 24 hrs]
     │    4.2.3  Password reset pages                           [2 SP | FE | 16 hrs]
     │    4.2.4  MFA setup + verification pages                 [2 SP | FE | 16 hrs]
     │
     4.3  Dashboard
     │     [Total: 20 SP]
     │
     │    4.3.1  Current weather widget                         [5 SP | FE | 40 hrs]
     │    4.3.2  Weather metrics cards (humidity, wind, etc.)   [3 SP | FE | 24 hrs]
     │    4.3.3  Location search bar + autocomplete             [5 SP | FE | 40 hrs]
     │    4.3.4  Favorites list + management                    [3 SP | FE | 24 hrs]
     │    4.3.5  Geolocation auto-detect                        [2 SP | FE | 16 hrs]
     │    4.3.6  Loading + error + empty states                 [2 SP | FE | 16 hrs]
     │
     4.4  Forecast Page
     │     [Total: 10 SP]
     │
     │    4.4.1  7-day forecast cards with expand               [5 SP | FE | 40 hrs]
     │    4.4.2  Hourly forecast timeline                        [3 SP | FE | 24 hrs]
     │    4.4.3  Trend charts (temperature, precipitation)      [2 SP | FE | 16 hrs]
     │
     4.5  AQI Page
     │     [Total: 8 SP]
     │
     │    4.5.1  AQI gauge + color-coded display                [3 SP | FE | 24 hrs]
     │    4.5.2  Pollutant breakdown table                       [3 SP | FE | 24 hrs]
     │    4.5.3  Health recommendations cards                    [2 SP | FE | 16 hrs]
     │
     4.6  Settings Page
     │     [Total: 8 SP]
     │
     │    4.6.1  Profile settings (name, timezone, units)       [3 SP | FE | 24 hrs]
     │    4.6.2  Notification preferences                       [3 SP | FE | 24 hrs]
     │    4.6.3  Alert rules configuration                      [2 SP | FE | 16 hrs]
     │
     4.7  Maps Page
     │     [Total: 10 SP | Phase 2]
     │
     │    4.7.1  Map component + base tiles                     [3 SP | FE | 24 hrs]
     │    4.7.2  Weather overlay layers                         [3 SP | FE | 24 hrs]
     │    4.7.3  Map controls (zoom, pan, layer toggle)         [2 SP | FE | 16 hrs]
     │    4.7.4  Click-for-weather popup                        [2 SP | FE | 16 hrs]
     │
     4.8  Admin Panel
     │     [Total: 11 SP]
     │
     │    4.8.1  User management table with filters             [3 SP | FE | 24 hrs]
     │    4.8.2  Analytics dashboard (charts + KPIs)            [5 SP | FE | 40 hrs]
     │    4.8.3  API key management UI                          [3 SP | FE | 24 hrs]

```

---

## 6. WBS Level 5: Mobile (MOB)

```
5.0  MOBILE (ANDROID & iOS)
│     [Total: 90 SP per platform | Owner: Mobile Leads]
│
     5.1  Project Setup
     │     [Total: 10 SP]
     │
     │    5.1.1  Project scaffold + architecture setup         [5 SP | Mobile | 32 hrs]
     │    5.1.2  Navigation + tab bar + routing                [3 SP | Mobile | 24 hrs]
     │    5.1.3  Theme + design system implementation           [2 SP | Mobile | 16 hrs]
     │
     5.2  Authentication
     │     [Total: 8 SP]
     │
     │    5.2.1  Login screen                                   [3 SP | Mobile | 24 hrs]
     │    5.2.2  Registration screen                            [3 SP | Mobile | 24 hrs]
     │    5.2.3  Social login (Google + Apple)                  [2 SP | Mobile | 16 hrs]
     │
     5.3  Home Screen
     │     [Total: 15 SP]
     │
     │    5.3.1  Current weather display                        [5 SP | Mobile | 40 hrs]
     │    5.3.2  GPS location detection                        [3 SP | Mobile | 24 hrs]
     │    5.3.3  Location search + autocomplete                [5 SP | Mobile | 40 hrs]
     │    5.3.4  Favorites management                          [2 SP | Mobile | 16 hrs]
     │
     5.4  Forecast Screen
     │     [Total: 10 SP]
     │
     │    5.4.1  7-day forecast view                            [5 SP | Mobile | 40 hrs]
     │    5.4.2  Hourly forecast timeline                       [3 SP | Mobile | 24 hrs]
     │    5.4.3  Forecast charts                                [2 SP | Mobile | 16 hrs]
     │
     5.5  AQI Screen
     │     [Total: 5 SP]
     │
     │    5.5.1  AQI gauge + pollutants                        [3 SP | Mobile | 24 hrs]
     │    5.5.2  Health recommendations                         [2 SP | Mobile | 16 hrs]
     │
     5.6  Alerts Screen
     │     [Total: 10 SP]
     │
     │    5.6.1  Active alerts list                             [3 SP | Mobile | 24 hrs]
     │    5.6.2  Alert detail screen                            [3 SP | Mobile | 24 hrs]
     │    5.6.3  Custom alert rule configuration                [4 SP | Mobile | 32 hrs]
     │
     5.7  Notifications
     │     [Total: 8 SP]
     │
     │    5.7.1  Push notification registration                 [3 SP | Mobile | 24 hrs]
     │    5.7.2  Notification center screen                     [3 SP | Mobile | 24 hrs]
     │    5.7.3  Notification deep linking                      [2 SP | Mobile | 16 hrs]
     │
     5.8  Maps
     │     [Total: 8 SP | Phase 2]
     │
     │    5.8.1  Map screen with overlays                      [4 SP | Mobile | 32 hrs]
     │    5.8.2  Map interactions + controls                    [4 SP | Mobile | 32 hrs]
     │
     5.9  Settings
     │     [Total: 6 SP]
     │
     │    5.9.1  Preferences (units, timezone)                  [2 SP | Mobile | 16 hrs]
     │    5.9.2  Notification preferences                       [2 SP | Mobile | 16 hrs]
     │    5.9.3  Account management (delete, logout)            [2 SP | Mobile | 16 hrs]
     │
     5.10  Cross-Cutting
            [Total: 10 SP]
            │
            5.10.1  API client + caching layer                  [5 SP | Mobile | 40 hrs]
            5.10.2  Offline data persistence                    [3 SP | Mobile | 24 hrs]
            5.10.3  Analytics + crash reporting                 [2 SP | Mobile | 16 hrs]

```

---

## 7. WBS Level 6: Testing (QA)

```
6.0  TESTING
│     [Total: 80 SP | Owner: QA Lead]
│
     6.1  Test Planning & Infrastructure
     │     [Total: 15 SP]
     │
     │    6.1.1  Test strategy document                         [3 SP | QA | 16 hrs]
     │    6.1.2  Test case management (TestRail/Zephyr)        [3 SP | QA | 16 hrs]
     │    6.1.3  Test environment setup (containers)           [3 SP | QA + DevOps | 16 hrs]
     │    6.1.4  Test data generation (faker + fixtures)       [3 SP | QA | 24 hrs]
     │    6.1.5  CI/CD test integration                        [3 SP | QA + DevOps | 16 hrs]
     │
     6.2  Unit Tests
     │     [Total: 20 SP]
     │
     │    6.2.1  Auth service tests                             [3 SP | BE + QA | 24 hrs]
     │    6.2.2  Weather service tests                          [3 SP | BE + QA | 24 hrs]
     │    6.2.3  Forecast service tests                         [2 SP | BE + QA | 16 hrs]
     │    6.2.4  AQI service tests                              [2 SP | BE + QA | 16 hrs]
     │    6.2.5  Alert service tests                            [3 SP | BE + QA | 24 hrs]
     │    6.2.6  Notification service tests                     [2 SP | BE + QA | 16 hrs]
     │    6.2.7  Middleware tests                               [2 SP | BE + QA | 16 hrs]
     │    6.2.8  Utility/helper tests                           [2 SP | BE + QA | 16 hrs]
     │    6.2.9  Repository tests                               [1 SP | BE + QA | 8 hrs]
     │
     6.3  Integration Tests
     │     [Total: 15 SP]
     │
     │    6.3.1  API contract tests (Supertest)                 [5 SP | QA | 40 hrs]
     │    6.3.2  Database integration tests (testcontainers)    [3 SP | QA | 24 hrs]
     │    6.3.3  Redis cache integration tests                  [2 SP | QA | 16 hrs]
     │    6.3.4  External API mock tests (MSW)                  [3 SP | QA | 24 hrs]
     │    6.3.5  Auth flow integration                          [2 SP | QA | 16 hrs]
     │
     6.4  End-to-End Tests
     │     [Total: 15 SP]
     │
     │    6.4.1  Web E2E (Cypress) — critical paths             [5 SP | QA + FE | 40 hrs]
     │    6.4.2  Web E2E (Cypress) — full regression            [5 SP | QA | 40 hrs]
     │    6.4.3  Android E2E (Detox/Espresso)                  [3 SP | QA + Mobile | 24 hrs]
     │    6.4.4  iOS E2E (XCUITest/Detox)                      [2 SP | QA + Mobile | 16 hrs]
     │
     6.5  Performance Tests
     │     [Total: 10 SP]
     │
     │    6.5.1  Load test scenarios (k6)                       [3 SP | QA + DevOps | 24 hrs]
     │    6.5.2  Stress test scenarios (k6)                     [3 SP | QA + DevOps | 24 hrs]
     │    6.5.3  Soak test (8-hour endurance)                   [2 SP | QA + DevOps | 16 hrs]
     │    6.5.4  Spike test + breakpoint test                   [2 SP | QA + DevOps | 16 hrs]
     │
     6.6  Security Tests
     │     [Total: 5 SP]
     │
     │    6.6.1  SAST integration (Semgrep)                     [1 SP | QA + DevOps | 8 hrs]
     │    6.6.2  DAST scanning (OWASP ZAP)                      [2 SP | QA + DevOps | 16 hrs]
     │    6.6.3  Dependency scanning (Snyk/Dependabot)          [1 SP | DevOps | 8 hrs]
     │    6.6.4  Container scanning (Trivy)                     [1 SP | DevOps | 8 hrs]
     │
     6.7  Regression & Acceptance
          [Total: 10 SP]
          │
          6.7.1  Sanity/smoke test suite                        [2 SP | QA | 16 hrs]
          6.7.2  Full regression per release                    [5 SP | QA | 40 hrs]
          6.7.3  UAT coordination + sign-off                    [3 SP | QA + PO | 24 hrs]

```

---

## 8. WBS Summary: Phase 1 Total

| WBS Category | Total SP | Engineering Hours | Team Size | % of Total |
|-------------|----------|------------------|-----------|------------|
| 1.0 Project Management | 40 | 320 | 2 | 4.4% |
| 2.0 Infrastructure & DevOps | 95 | 760 | 1–2 | 10.5% |
| 3.0 Backend Services | 195 | 1,560 | 3 | 21.7% |
| 4.0 Frontend (Web) | 95 | 760 | 2 | 10.5% |
| 5.0 Mobile (Android) | 90 | 720 | 1 | 10.0% |
| 5.0 Mobile (iOS) | 90 | 720 | 1 | 10.0% |
| 6.0 Testing | 80 | 640 | 1 | 8.9% |
| Documentation (included) | — | — | — | — |
| **Total Phase 1** | **~685** | **~5,480** | **11–12** | **—** |

### Effort Distribution by Role

| Role | SP Share | Hours | % of Total |
|------|----------|-------|------------|
| Backend Engineers (3) | 195 | 1,560 | 28.5% |
| Frontend Engineers (2) | 95 | 760 | 13.9% |
| Mobile Engineers (2) | 180 | 1,440 | 26.3% |
| DevOps Engineer (1) | 95 | 760 | 13.9% |
| QA Engineer (1) | 80 | 640 | 11.7% |
| Product Manager (1) | 25 | 200 | 3.6% |
| UI/UX Designer (1) | 15 | 120 | 2.2% |
| **Total** | **685** | **5,480** | **100%** |

---

## 9. WBS Dictionary (Sample Entries)

| WBS Code | Work Package | Description | Deliverable | Acceptance Criteria | Effort |
|----------|-------------|-------------|-------------|---------------------|--------|
| 3.3.1 | External data source integration | Integrate with 3 weather data providers (OpenWeatherMap, WeatherAPI, NOAA) with adapter pattern | Data source adapter classes; Unit tests; Provider health checks | All 3 providers return normalized data; Automatic failover on provider timeout | 13 SP |
| 3.6.2 | Custom threshold matching engine | Real-time engine that compares weather metrics against user-defined alert thresholds | Threshold engine service; Alert rule evaluator; Performance benchmark | < 100ms evaluation for 10K rules; > 99.9% match accuracy | 8 SP |
| 4.3.1 | Current weather widget | Reusable React widget displaying temperature, condition icon, feels-like, wind, humidity | CurrentWeather component; Loading/error/empty states; Responsive design | Renders on all screen sizes; Updates on pull-to-refresh; Accessible | 5 SP |

---

*End of Work Breakdown Structure*
