# WeatherSphere — Non-Functional Requirements

---

## Version History

| Version | Date       | Author          | Changes                         |
|---------|------------|-----------------|----------------------------------|
| 1.0     | 2026-06-03 | Architecture Team | Initial release                |

---

## 1. Performance Requirements

| ID | Requirement | Target | Measurement Method | SLA |
|----|-------------|--------|--------------------|-----|
| NFR-PERF-001 | API response time (p50) | < 80ms | Distributed tracing (Jaeger) | 99.9% |
| NFR-PERF-002 | API response time (p95) | < 200ms | Distributed tracing (Jaeger) | 99.5% |
| NFR-PERF-003 | API response time (p99) | < 500ms | Distributed tracing (Jaeger) | 99.0% |
| NFR-PERF-004 | API throughput | 10,000 req/s sustained | Load testing (k6) | 99.9% |
| NFR-PERF-005 | Web page load (FCP) | < 1.5s | Lighthouse | 95th percentile |
| NFR-PERF-006 | Web page load (LCP) | < 2.5s | Lighthouse | 95th percentile |
| NFR-PERF-007 | Time to Interactive (TTI) | < 3.5s | Lighthouse | 95th percentile |
| NFR-PERF-008 | Cumulative Layout Shift (CLS) | < 0.1 | Lighthouse | 95th percentile |
| NFR-PERF-009 | Mobile app cold start | < 3s | Android Vitals / Xcode Metrics | 95th percentile |
| NFR-PERF-010 | Mobile app warm start | < 1.5s | Android Vitals / Xcode Metrics | 95th percentile |
| NFR-PERF-011 | Screen transition time | < 300ms | Custom instrumentation | 95th percentile |
| NFR-PERF-012 | Database query time (p50) | < 10ms | RDS Performance Insights | 99.9% |
| NFR-PERF-013 | Database query time (p95) | < 50ms | RDS Performance Insights | 99.5% |
| NFR-PERF-014 | Database query time (p99) | < 200ms | RDS Performance Insights | 99.0% |
| NFR-PERF-015 | Cache hit ratio | > 90% | Redis / App metrics | Continuous |
| NFR-PERF-016 | Data freshness (current weather) | < 10 min stale | Application metrics | 99.5% |
| NFR-PERF-017 | Data freshness (forecast) | < 30 min stale | Application metrics | 99.5% |
| NFR-PERF-018 | Batch notification delivery | < 2 min from trigger to send | Notification service metrics | 99.0% |

---

## 2. Availability Requirements

| ID | Requirement | Target | Window | Measurement |
|----|-------------|--------|--------|-------------|
| NFR-AVAIL-001 | System uptime (monthly) | 99.9% | Monthly | CloudWatch |
| NFR-AVAIL-002 | System uptime (annual) | 99.95% | Annual | CloudWatch |
| NFR-AVAIL-003 | Maximum consecutive downtime | 1 hour | Any rolling period | CloudWatch |
| NFR-AVAIL-004 | Scheduled maintenance window | Sunday 02:00–04:00 UTC | Weekly | Change management |
| NFR-AVAIL-005 | API Gateway availability | 99.99% | Monthly | CloudWatch |
| NFR-AVAIL-006 | Database availability | 99.95% | Monthly | RDS health |
| NFR-AVAIL-007 | Redis cache availability | 99.95% | Monthly | ElastiCache health |
| NFR-AVAIL-008 | CDN availability | 99.99% | Monthly | CloudFront |

**Maximum allowable downtime per period:**

| Period | 99.9% | 99.95% | 99.99% |
|--------|-------|--------|--------|
| Daily | 86.4s | 43.2s | 8.64s |
| Weekly | 10.08 min | 5.04 min | 60.48s |
| Monthly | 43.83 min | 21.92 min | 4.38 min |
| Yearly | 8.76 h | 4.38 h | 52.56 min |

---

## 3. Reliability Requirements

| ID | Requirement | Target |
|----|-------------|--------|
| NFR-REL-001 | Recovery Time Objective (RTO) — single AZ failure | < 2 minutes |
| NFR-REL-002 | Recovery Time Objective (RTO) — multi-AZ failure | < 10 minutes |
| NFR-REL-003 | Recovery Time Objective (RTO) — region failure | < 15 minutes |
| NFR-REL-004 | Recovery Point Objective (RPO) — single AZ failure | < 1 minute |
| NFR-REL-005 | Recovery Point Objective (RPO) — multi-AZ failure | < 5 minutes |
| NFR-REL-006 | Recovery Point Objective (RPO) — region failure | < 5 minutes |
| NFR-REL-007 | Auto-failover time | < 2 minutes |
| NFR-REL-008 | Error rate threshold | < 1% of all requests |
| NFR-REL-009 | Data integrity validation | Checksum on all critical data |
| NFR-REL-010 | Backup success rate | 100% of scheduled backups |

---

## 4. Scalability Requirements

| ID | Requirement | Target |
|----|-------------|--------|
| NFR-SCAL-001 | User capacity | 1M registered users |
| NFR-SCAL-002 | Daily active users | 100K DAU |
| NFR-SCAL-003 | Concurrent users | 10K CCU |
| NFR-SCAL-004 | Burst capacity | 25K CCU for 15 min |
| NFR-SCAL-005 | Weather event surge capacity | 50K CCU (10x normal) |
| NFR-SCAL-006 | API requests per day | 10M+ |
| NFR-SCAL-007 | Peak RPS | 2,000 req/s |
| NFR-SCAL-008 | Storage scaling | Auto-scaling GP3, 500GB+ |
| NFR-SCAL-009 | Horizontal pod scaling min | 2 pods per service |
| NFR-SCAL-010 | Horizontal pod scaling max | 20 pods per service |
| NFR-SCAL-011 | Database read replica count | 2–3 replicas |
| NFR-SCAL-012 | Cross-region read replica | 1 replica in DR region |

---

## 5. Security Requirements

| ID | Requirement | Standard |
|----|-------------|----------|
| NFR-SEC-001 | OWASP Top 10 compliance | OWASP Top 10 (2021) |
| NFR-SEC-002 | Zero Trust Architecture | NIST 800-207 |
| NFR-SEC-003 | Transport encryption | TLS 1.3 (all communications) |
| NFR-SEC-004 | Data at rest encryption | AES-256 (KMS-managed) |
| NFR-SEC-005 | PII column-level encryption | pgcrypto with AES-256 |
| NFR-SEC-006 | Password hashing | bcrypt, cost factor 12 |
| NFR-SEC-007 | JWT signing | RS256 (asymmetric) |
| NFR-SEC-008 | API rate limiting — anonymous | 30 req/min |
| NFR-SEC-009 | API rate limiting — authenticated | 100 req/min |
| NFR-SEC-010 | API rate limiting — API key free | 1,000 req/min |
| NFR-SEC-011 | API rate limiting — API key pro | 5,000 req/min |
| NFR-SEC-012 | Failed login rate limiting | 5 attempts / 15 min |
| NFR-SEC-013 | Password minimum length | 12 characters |
| NFR-SEC-014 | Password expiry — admin | 90 days |
| NFR-SEC-015 | Password expiry — user | 365 days |
| NFR-SEC-016 | MFA enforcement | Required for admin roles |
| NFR-SEC-017 | Session token lifetime | 24h (access), 7d (refresh) |
| NFR-SEC-018 | DDoS protection | AWS Shield Advanced |
| NFR-SEC-019 | Web application firewall | AWS WAF (OWASP rules) |
| NFR-SEC-020 | Secrets rotation interval | 30 days (DB), 90 days (API keys) |
| NFR-SEC-021 | Vulnerability scanning | Daily (Snyk/Dependabot) |
| NFR-SEC-022 | Penetration testing | Quarterly (external firm) |

---

## 6. Usability Requirements

| ID | Requirement | Standard/Target |
|----|-------------|-----------------|
| NFR-USAB-001 | Web accessibility | WCAG 2.1 Level AA |
| NFR-USAB-002 | Language support — Phase 1 | English, Spanish, French |
| NFR-USAB-003 | Language support — Phase 2 | German, Hindi, Japanese |
| NFR-USAB-004 | Dark mode support | Full theme (all screens) |
| NFR-USAB-005 | Mobile responsiveness | All screen sizes (320px–4K) |
| NFR-USAB-006 | Touch target size | Minimum 44x44px (mobile) |
| NFR-USAB-007 | App Store rating target | 4.5+ stars |
| NFR-USAB-008 | NPS target | 50+ |
| NFR-USAB-009 | User onboarding completion | < 3 steps |
| NFR-USAB-010 | Time to first weather data | < 2s from app open |

---

## 7. Maintainability Requirements

| ID | Requirement | Target |
|----|-------------|--------|
| NFR-MAINT-001 | Code documentation coverage | > 80% of public APIs |
| NFR-MAINT-002 | Microservices architecture | Loose coupling, high cohesion |
| NFR-MAINT-003 | Infrastructure as Code | 100% (Terraform + Helm) |
| NFR-MAINT-004 | CI/CD pipeline | Fully automated |
| NFR-MAINT-005 | Deployment frequency | Bi-weekly (minor), as-needed (patch) |
| NFR-MAINT-006 | Rollback time | < 2 minutes |
| NFR-MAINT-007 | New developer ramp-up time | < 1 week |
| NFR-MAINT-008 | Test coverage (unit) | > 90% |
| NFR-MAINT-009 | Test coverage (integration) | > 80% API coverage |
| NFR-MAINT-010 | API deprecation notice period | 6 months |

---

## 8. Portability Requirements

| ID | Requirement | Target |
|----|-------------|--------|
| NFR-PORT-001 | Web browser support | Chrome 90+, Firefox 88+, Safari 14+, Edge 90+ |
| NFR-PORT-002 | Android support | Android 8.0+ (API 26+) |
| NFR-PORT-003 | iOS support | iOS 14+ |
| NFR-PORT-004 | Cross-platform consistency | Feature parity across platforms |
| NFR-PORT-005 | Containerization | Docker (all services) |
| NFR-PORT-006 | Orchestration | Kubernetes (EKS) |
| NFR-PORT-007 | Cloud provider | AWS (multi-region) |

---

## 9. Compliance Requirements

| ID | Regulation | Scope | Target Date |
|----|------------|-------|-------------|
| NFR-COMP-001 | GDPR | European user data | Phase 1 (launch) |
| NFR-COMP-002 | CCPA | California user data | Phase 1 (launch) |
| NFR-COMP-003 | SOC 2 Type II | Service organization controls | Phase 5 |
| NFR-COMP-004 | ISO 27001 | Information security | Phase 7 |

---

## 10. Data Requirements

| ID | Requirement | Retention |
|----|-------------|-----------|
| NFR-DATA-001 | User PII retention | Until account deletion |
| NFR-DATA-002 | Audit log retention | 365 days |
| NFR-DATA-003 | User activity log retention | 90 days |
| NFR-DATA-004 | Weather data hot storage | 7 days (PostgreSQL) |
| NFR-DATA-005 | Weather data warm storage | 8–90 days (PostgreSQL) |
| NFR-DATA-006 | Weather data cold storage | 91–365 days (S3 IA) |
| NFR-DATA-007 | Weather data archival | 1–7 years (S3 Glacier) |
| NFR-DATA-008 | Notification log retention | 90 days |
| NFR-DATA-009 | API access logs | 30 days hot, 1 year cold |
| NFR-DATA-010 | Password history | 5 previous passwords blocked |
| NFR-DATA-011 | Data deletion on account close | Within 30 days of request |

---

## 11. Observability Requirements

| ID | Requirement | Tool |
|----|-------------|------|
| NFR-OBS-001 | Metrics collection | Prometheus (+ CloudWatch) |
| NFR-OBS-002 | Log aggregation | Loki (+ CloudWatch Logs) |
| NFR-OBS-003 | Distributed tracing | Jaeger / OpenTelemetry |
| NFR-OBS-004 | Dashboard visualization | Grafana |
| NFR-OBS-005 | Alert notification | PagerDuty + Slack + Email |
| NFR-OBS-006 | Metrics retention | 15 months |
| NFR-OBS-007 | Trace sampling rate — critical services | 100% |
| NFR-OBS-008 | Trace sampling rate — notification service | 10% |
| NFR-OBS-009 | Log retention — hot | 30 days |
| NFR-OBS-010 | Log retention — cold archive | 1 year |

---

## 12. Environmental Requirements

| ID | Requirement | Target |
|----|-------------|--------|
| NFR-ENV-001 | Development environment | Docker Compose (local) |
| NFR-ENV-002 | Testing environment | CI pipeline (ephemeral) |
| NFR-ENV-003 | Staging environment | EKS (mirrors production) |
| NFR-ENV-004 | Production environment | EKS (multi-AZ, multi-region) |
| NFR-ENV-005 | Database version | PostgreSQL 16 |
| NFR-ENV-006 | Cache version | Redis 7 (cluster mode) |
| NFR-ENV-007 | Runtime version | Node.js 20 LTS |
| NFR-ENV-008 | Infrastructure provisioning | Terraform / Pulumi |

---

*End of Non-Functional Requirements*
