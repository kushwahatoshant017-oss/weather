# WeatherSphere — System Architecture

---

## 1. Architecture Style: Microservices

### 1.1 Architecture Principles

| Principle | Description |
|-----------|-------------|
| Single Responsibility | Each service owns a distinct business capability |
| Loose Coupling | Services communicate via well-defined APIs only |
| High Cohesion | Related functionality stays within the same service |
| Data Independence | Each service manages its own data store |
| Resilience | Failure in one service does not cascade |
| Observability | All services emit metrics, logs, and traces |

### 1.2 Service Boundaries

| Service | Responsibility | Data Store | Tech Stack |
|---------|---------------|------------|------------|
| Auth Service | Authentication, MFA, token management | Redis | Node.js, JWT |
| User Service | Profiles, preferences, favorites, alert rules | PostgreSQL | Node.js, Prisma |
| Weather Service | Current weather, data normalization, caching | PostgreSQL, Redis | Node.js |
| Forecast Service | 7-day and 48-hour forecasts | PostgreSQL, Redis | Node.js |
| AQI Service | Air quality data, pollutant tracking | PostgreSQL | Node.js |
| Alert Service | Alert creation, threshold matching, routing | PostgreSQL | Node.js |
| Notification Service | Push, email, SMS delivery; device management | PostgreSQL, Redis | Node.js |
| Analytics Service | Usage metrics, user behavior, reporting | TimescaleDB | Node.js |
| Admin Service | System management, user admin, API keys | PostgreSQL | Node.js |
| API Gateway | Routing, auth, rate limiting, caching | Redis | Kong/Nginx |

---

## 2. High-Level Architecture Diagram

```
┌──────────────────────────────────────────────────────────────────────┐
│                         CDN (CloudFront)                             │
└──────────────────────────────────────────────────────────────────────┘
                                  │
┌──────────────────────────────────────────────────────────────────────┐
│                      Application Load Balancer                       │
└──────────────────────────────────────────────────────────────────────┘
                                  │
                    ┌─────────────┴─────────────┐
                    │                           │
            ┌───────▼───────┐         ┌─────────▼─────────┐
            │  Web App      │         │  Mobile API       │
            │  (SPA/React)  │         │  (REST/GraphQL)   │
            └───────────────┘         └─────────┬─────────┘
                    │                           │
                    └──────────┬────────────────┘
                               │
                    ┌──────────▼──────────┐
                    │    API Gateway       │
                    │  (Auth, Rate Limit,  │
                    │   Cache, Routing)    │
                    └──────────┬──────────┘
                               │
       ┌───────────────────────┼───────────────────────┐
       │                       │                       │
       ▼                       ▼                       ▼
┌──────────────┐     ┌────────────────┐     ┌────────────────┐
│  Auth        │     │  Weather       │     │  AQI           │
│  Service     │     │  Service       │     │  Service       │
├──────────────┤     ├────────────────┤     ├────────────────┤
│ JWT, OAuth2  │     │ Current +      │     │ AQI, PM, O3,  │
│ MFA, Sessions│     │ Cache layer    │     │ NO2, Forecast │
└──────┬───────┘     └───────┬────────┘     └───────┬────────┘
       │                     │                       │
       ▼                     ▼                       ▼
┌──────────────┐     ┌────────────────┐     ┌────────────────┐
│   Redis      │     │  PostgreSQL    │     │  PostgreSQL    │
│   (Session)  │     │  + Redis Cache │     │                │
└──────────────┘     └────────────────┘     └────────────────┘

       ┌───────────────────────┬───────────────────────┐
       │                       │                       │
       ▼                       ▼                       ▼
┌──────────────┐     ┌────────────────┐     ┌────────────────┐
│  Forecast    │     │  Alert         │     │  Notification  │
│  Service     │     │  Service       │     │  Service       │
├──────────────┤     ├────────────────┤     ├────────────────┤
│ 7-Day, 48-Hr │     │ Threshold      │     │ Push, Email,   │
│ Trends       │     │ Matching       │     │ SMS, FCM       │
└──────┬───────┘     └───────┬────────┘     └───────┬────────┘
       │                     │                       │
       ▼                     ▼                       ▼
┌──────────────┐     ┌────────────────┐     ┌────────────────┐
│  PostgreSQL  │     │  PostgreSQL    │     │  Redis Queue   │
│              │     │                │     │  + PostgreSQL  │
└──────────────┘     └────────────────┘     └────────────────┘

       ┌───────────────────────┬───────────────────────┐
       │                       │                       │
       ▼                       ▼                       ▼
┌──────────────┐     ┌────────────────┐     ┌────────────────┐
│  Analytics   │     │  Admin         │     │  User          │
│  Service     │     │  Service       │     │  Service       │
├──────────────┤     ├────────────────┤     ├────────────────┤
│ TimescaleDB  │     │ User Mgmt,     │     │ Profiles,      │
│ Grafana      │     │ API Keys,      │     │ Favorites,     │
│              │     │ Content        │     │ Preferences   │
└──────────────┘     └────────────────┘     └───────┬────────┘
                                                     │
                                                     ▼
                                              ┌────────────────┐
                                              │  PostgreSQL    │
                                              │                │
                                              └────────────────┘
```

---

## 3. Component Diagram

### 3.1 Auth Service Components

```
┌──────────────────────────────────────────────────┐
│                  Auth Service                     │
├──────────────────────────────────────────────────┤
│                                                    │
│  ┌──────────────┐  ┌────────────────┐             │
│  │ JWT Provider │  │ OAuth2         │             │
│  │ (RS256 Sign) │  │ (Google/Apple) │             │
│  └──────────────┘  └────────────────┘             │
│                                                    │
│  ┌──────────────┐  ┌────────────────┐             │
│  │ MFA Manager  │  │ Password       │             │
│  │ (TOTP)       │  │ Manager        │             │
│  └──────────────┘  │ (bcrypt +      │             │
│                    │  Reset Flow)   │             │
│                    └────────────────┘             │
│                                                    │
│  ┌──────────────┐  ┌────────────────┐             │
│  │ Session      │  │ Rate Limit     │             │
│  │ Manager      │  │ Guard          │             │
│  └──────────────┘  └────────────────┘             │
└──────────────────────────────────────────────────┘
```

### 3.2 Weather Service Components

```
┌──────────────────────────────────────────────────┐
│                 Weather Service                   │
├──────────────────────────────────────────────────┤
│                                                    │
│  ┌──────────────┐  ┌────────────────┐             │
│  │ Data Source  │  │ Data           │             │
│  │ Adapter      │  │ Normalizer     │             │
│  └──────────────┘  └────────────────┘             │
│                                                    │
│  ┌──────────────┐  ┌────────────────┐             │
│  │ Cache Layer  │  │ Metric         │             │
│  │ (Redis)      │  │ Calculator     │             │
│  └──────────────┘  └────────────────┘             │
│                                                    │
│  ┌──────────────┐  ┌────────────────┐             │
│  │ Circuit      │  │ Data Source    │             │
│  │ Breaker      │  │ Health Checker │             │
│  └──────────────┘  └────────────────┘             │
└──────────────────────────────────────────────────┘
```

---

## 4. Data Flow Diagrams

### 4.1 Weather Data Request Flow

```
User                    Frontend              API Gateway           Weather Service         External API         Redis / PG
 │                         │                      │                      │                      │                   │
 │  Request Weather        │                      │                      │                      │                   │
 │────────────────────────>│                      │                      │                      │                   │
 │                         │  GET /v1/weather     │                      │                      │                   │
 │                         │─────────────────────>│                      │                      │                   │
 │                         │                      │  Validate Token      │                      │                   │
 │                         │                      │  Rate Limit Check    │                      │                   │
 │                         │                      │──────────────────────│                      │                   │
 │                         │                      │  Proxy /weather      │                      │                   │
 │                         │                      │─────────────────────>│                      │                   │
 │                         │                      │                      │  Check Cache          │                   │
 │                         │                      │                      │──────────────────────>│                   │
 │                         │                      │                      │                      │                   │
 │                         │                      │                      │  Cache Miss           │                   │
 │                         │                      │                      │<──────────────────────│                   │
 │                         │                      │                      │                      │                   │
 │                         │                      │                      │  Fetch External API   │                   │
 │                         │                      │                      │──────────────────────>│                   │
 │                         │                      │                      │                      │                   │
 │                         │                      │                      │  Weather Response     │                   │
 │                         │                      │                      │<──────────────────────│                   │
 │                         │                      │                      │                      │                   │
 │                         │                      │                      │  Normalize Data       │                   │
 │                         │                      │                      │  Store in PG          │                   │
 │                         │                      │                      │──────────────────────>│                   │
 │                         │                      │                      │  Store in Cache       │                   │
 │                         │                      │                      │──────────────────────>│                   │
 │                         │                      │                      │  Return Response      │                   │
 │                         │                      │<──────────────────────│                      │                   │
 │                         │<─────────────────────│                      │                      │                   │
 │<────────────────────────│                      │                      │                      │                   │
```

### 4.2 Alert Notification Flow

```
External API            Alert Service        Threshold Engine        Notification           FCM/APNs             User
     │                       │                     │                     │                      │                │
     │  Severe Weather Data   │                     │                     │                      │                │
     │──────────────────────>│                     │                     │                      │                │
     │                       │  Evaluate Rules     │                     │                      │                │
     │                       │────────────────────>│                     │                      │                │
     │                       │                     │  Match Found        │                      │                │
     │                       │<────────────────────│                     │                      │                │
     │                       │                     │                     │                      │                │
     │                       │  Create Alert       │                     │                      │                │
     │                       │  (Persist to PG)    │                     │                      │                │
     │                       │                     │                     │                      │                │
     │                       │  Send Notification  │                     │                      │                │
     │                       │──────────────────────────────────────────>│                      │                │
     │                       │                     │                     │  Push Notification   │                │
     │                       │                     │                     │─────────────────────>│                │
     │                       │                     │                     │                      │  Display Alert │
     │                       │                     │                     │                      │<───────────────│
```

---

## 5. Service Interaction Diagram

### 5.1 Synchronous Communication (REST / gRPC)

```
Service A ──HTTP/gRPC──> Service B ──HTTP/gRPC──> Service C
     │                        │                        │
     │<────Response───────────│<────Response───────────│
```

### 5.2 Asynchronous Communication (Message Queue)

```
Service A ──Publish──> [RabbitMQ/Kafka] ──Consume──> Service B
                              │
                         ──Consume──> Service C
                              │
                         ──Consume──> Service D
```

### 5.3 Inter-Service Dependency Matrix

| Service | Depends On | Communication | Protocol |
|---------|------------|---------------|----------|
| Auth Service | Redis | Synchronous | Redis Protocol |
| User Service | Auth Service, PostgreSQL | Synchronous | HTTP REST |
| Weather Service | External APIs, Redis, PostgreSQL | Synchronous | HTTP REST |
| Forecast Service | Weather Service, PostgreSQL | Synchronous | HTTP REST |
| AQI Service | External APIs, PostgreSQL | Synchronous | HTTP REST |
| Alert Service | Weather Service, PostgreSQL | Synchronous + Async | REST + Queue |
| Notification Service | Alert Service, Redis, FCM/APNs/SES | Async | Message Queue |
| Analytics Service | All services (logs/metrics) | Async | Stream Processing |

---

## 6. Technology Stack

| Layer | Technology | Justification |
|-------|------------|---------------|
| Frontend Web | React 18, TypeScript, Next.js | SSR, SEO, rich ecosystem |
| Mobile Android | Kotlin, Jetpack Compose | Modern Android development |
| Mobile iOS | Swift, SwiftUI | Native Apple experience |
| Backend | Node.js 20 LTS, TypeScript | Existing codebase, performance |
| API Framework | Express.js / Fastify | Mature, extensible |
| API Gateway | Kong / AWS API Gateway | Rate limiting, auth, routing |
| Database | PostgreSQL 16 | Relational, extensions, reliability |
| Cache | Redis 7 (Cluster) | Sub-millisecond reads |
| Queue | RabbitMQ / BullMQ | Message persistence, delay |
| Timeseries | TimescaleDB (PostgreSQL extension) | Analytics, time-series |
| Object Storage | AWS S3 | Archival, cost-effective |
| CDN | AWS CloudFront | Global content distribution |
| Container | Docker | Portable, consistent environments |
| Orchestration | AWS EKS (Kubernetes) | Auto-scaling, self-healing |
| Service Mesh | Istio (optional) | Traffic management, security |
| Monitoring | Prometheus + Grafana + Loki | Metrics, logs, traces |
| APM | OpenTelemetry + Jaeger | Distributed tracing |

---

## 7. Scaling Strategy

### 7.1 Horizontal Scaling

| Service | Scaling Trigger | Min Pods | Max Pods |
|---------|----------------|----------|----------|
| Auth Service | CPU > 70%, Memory > 75% | 2 | 10 |
| User Service | CPU > 70% | 2 | 8 |
| Weather Service | CPU > 60%, Request latency > 150ms | 3 | 20 |
| Forecast Service | CPU > 60% | 2 | 15 |
| AQI Service | CPU > 70% | 1 | 5 |
| Alert Service | Queue depth > 100 | 2 | 10 |
| Notification Service | Queue depth > 100 | 2 | 15 |
| API Gateway | Connections count | 3 | 10 |

### 7.2 Database Scaling

- **Read Replicas**: 2–3 replicas for read-heavy workloads
- **Connection Pooling**: PgBouncer (transaction pooling mode)
- **Query Optimization**: Indexed queries, materialized views for charts
- **Archival**: Automatic data archival to S3 Glacier after retention period

---

*End of System Architecture*
