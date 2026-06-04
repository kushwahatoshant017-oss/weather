# WeatherSphere — Security Architecture

---

## 1. Security Framework

### 1.1 Compliance Standards

| Standard | Scope | Status |
|----------|-------|--------|
| OWASP Top 10 (2021) | Web application security | Required |
| Zero Trust Architecture (NIST 800-207) | Network & access | Required |
| GDPR | European user data | Required |
| CCPA | California user data | Required |
| SOC 2 Type II | Service organization controls | Target (Phase 5) |
| ISO 27001 | Information security management | Target (Phase 7) |

### 1.2 Security Principles

| Principle | Implementation |
|-----------|----------------|
| Least Privilege | RBAC with minimal permissions |
| Defense in Depth | Multiple security layers |
| Fail Secure | Default-deny access |
| Secure by Default | Security enabled out of the box |
| Zero Trust | Never trust, always verify |
| Data Minimization | Collect only necessary data |

---

## 2. Identity & Access Management

### 2.1 Authentication

| Method | Security Level | MFA Support | Use Case |
|--------|---------------|-------------|----------|
| Email + Password | Standard | Yes | General users |
| Google OAuth2 | High | Via Google | Consumer users |
| Apple Sign-In | High | Via Apple | iOS users |
| API Key (HMAC) | High | N/A | Third-party developers |

### 2.2 Password Policy

| Requirement | Value |
|-------------|-------|
| Minimum Length | 12 characters |
| Complexity | Upper, lower, digit, special character |
| Hash Algorithm | bcrypt, cost factor 12 |
| Max Age | 90 days (admin), 365 days (user) |
| History | 5 previous passwords blocked |
| Lockout | 5 attempts → 15-minute lockout |

### 2.3 JWT Token Security

| Parameter | Access Token | Refresh Token |
|-----------|-------------|---------------|
| Lifetime | 24 hours | 7 days |
| Storage | Memory (SPA) / Secure Enclave (Mobile) | HTTP-only cookie / Keychain |
| Rotation | - | Rotation on refresh |
| Revocation | Via Redis blacklist | Delete from DB |
| Algorithm | RS256 (asymmetric) | HS256 (symmetric) |

### 2.4 Role-Based Access Control (RBAC)

```
┌─────────────────────────────────────────────────────────────────┐
│                        Roles                                      │
├──────────────┬─────────────┬────────────────┬───────────────────┤
│ SUPER_ADMIN    ADMIN         USER             API_CLIENT          │
├──────────────┼─────────────┼────────────────┼───────────────────┤
│ Full system   │ User mgmt   │ Own profile    │ Weather data       │
│ access        │ (non-admin) │ Favorites      │ Forecasts          │
│ User mgmt     │ Content     │ Preferences    │ AQI data           │
│ Role mgmt     │ Alerts      │ Alert rules    │ (Rate limited)     │
│ API key mgmt  │ Analytics   │ Notifications  │ Alerts             │
│ System config │ Reports     │ History        │                    │
└──────────────┴─────────────┴────────────────┴───────────────────┘
```

---

## 3. Encryption Strategy

### 3.1 Data in Transit

| Layer | Protocol | Cipher | Certificate |
|-------|----------|--------|-------------|
| Client ↔ CDN | TLS 1.3 | TLS_AES_256_GCM_SHA384 | Public CA (AWS ACM) |
| CDN ↔ ALB | TLS 1.3 | TLS_AES_256_GCM_SHA384 | AWS ACM |
| ALB ↔ Service | TLS 1.3 | TLS_AES_128_GCM_SHA256 | Internal CA (Istio) |
| Service ↔ RDS | TLS 1.3 | TLS_AES_256_GCM_SHA384 | RDS certificate |
| Service ↔ Redis | TLS 1.3 | TLS_AES_256_GCM_SHA384 | In-transit encryption |

### 3.2 Data at Rest

| Storage | Encryption | Key Management |
|---------|------------|----------------|
| RDS PostgreSQL | AES-256 (EBS + TDE) | AWS KMS (auto-rotation) |
| ElastiCache Redis | AES-256 | AWS KMS |
| S3 Objects | AES-256 (SSE-S3/KMS) | AWS KMS |
| EBS Volumes | AES-256 | AWS KMS |
| Secrets Manager | AES-256 | AWS KMS (auto-rotation) |
| Database Columns (PII) | pgcrypto, AES-256 | Application-level KMS |

---

## 4. API Security

### 4.1 Rate Limiting

| Tier | Rate Limit | Burst | Algorithm |
|------|------------|-------|-----------|
| Anonymous | 30 req/min | 50 | Sliding window (Redis) |
| Authenticated | 100 req/min | 150 | Sliding window (Redis) |
| API Key (Free) | 1,000 req/min | 2,000 | Token bucket |
| API Key (Pro) | 5,000 req/min | 10,000 | Token bucket |
| API Key (Enterprise) | Custom | Custom | Custom |

### 4.2 Request Validation

| Check | Implementation |
|-------|----------------|
| Input Sanitization | DOMPurify (HTML), validator.js (email, URL) |
| SQL Injection Prevention | Parameterized queries (Prisma) |
| XSS Prevention | Content-Security-Policy header, output encoding |
| CSRF Protection | Double-submit cookie, same-site cookies |
| Request Size Limit | 1 MB max payload |
| Schema Validation | JSON Schema / Zod validation |

### 4.3 API Gateway Security Headers

```
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: geolocation=(self), camera=(), microphone=()
```

---

## 5. Network Security

### 5.1 Zero Trust Architecture

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  User    │────>│  Verify  │────>│  Authorize│────>│  Access  │
│          │     │  Identity│     │  Policy  │     │  Resource│
└──────────┘     └──────────┘     └──────────┘     └──────────┘
                       │                │
                       ▼                ▼
                ┌──────────────────────────────┐
                │      Policy Engine           │
                │  - User auth status          │
                │  - Device posture            │
                │  - Location                  │
                │  - Time                      │
                │  - Request context           │
                │  - Risk score               │
                └──────────────────────────────┘
```

### 5.2 Network Segmentation

| Network Zone | Contains | Inbound | Outbound |
|-------------|----------|---------|----------|
| Public | ALB, CloudFront, Bastion | Internet (443) | VPC only |
| Application | EKS pods, Lambda | ALB only | DB, Cache, Internet |
| Data | RDS, ElastiCache | App only | None |
| Management | Bastion, VPC endpoints | Corporate VPN only | VPC only |

### 5.3 DDoS Protection

| Layer | Protection | Tool |
|-------|------------|------|
| L3/L4 | Network DDoS | AWS Shield Advanced |
| L7 | Application DDoS | AWS WAF (rate-based rules) |
| DNS | DNS DDoS | Route53 + Shield |
| CDN | Edge DDoS absorption | CloudFront |

---

## 6. Secrets Management

| Secret Type | Storage | Rotation | Access |
|-------------|---------|----------|--------|
| Database credentials | AWS Secrets Manager | 30 days | EKS IRSA |
| API keys (external) | AWS Secrets Manager | 90 days | EKS IRSA |
| JWT signing keys | AWS Secrets Manager | On rotation | Auth Service |
| Redis credentials | AWS Secrets Manager | 30 days | EKS IRSA |
| Encryption keys | AWS KMS | Auto-rotation | KMS policies |

---

## 7. Threat Model

### 7.1 Threat Matrix (STRIDE)

| Threat | Description | Severity | Mitigation |
|--------|-------------|----------|------------|
| Spoofing | Attacker impersonates user | Critical | MFA, JWT validation, OAuth2 |
| Tampering | Data modification in transit | High | TLS 1.3, request signing |
| Repudiation | User denies actions | Medium | Audit logs, digital signatures |
| Information Disclosure | Data leak | Critical | Encryption, access control |
| Denial of Service | Service disruption | High | Rate limiting, auto-scaling, WAF |
| Elevation of Privilege | Unauthorized admin access | Critical | RBAC, input validation |

### 7.2 OWASP Top 10 Mitigation

| # | Risk | Mitigation |
|---|------|------------|
| A01 | Broken Access Control | RBAC, server-side access checks |
| A02 | Cryptographic Failures | TLS 1.3, AES-256, KMS |
| A03 | Injection | Parameterized queries, input validation |
| A04 | Insecure Design | Threat modeling, security review |
| A05 | Security Misconfiguration | IaC, CIS benchmarks, automated scanning |
| A06 | Vulnerable Components | Regular dependency scanning (Snyk/Dependabot) |
| A07 | Auth Failures | MFA, password policy, OAuth2 |
| A08 | Data Integrity Failures | Code signing, CI/CD pipeline security |
| A09 | Logging Failures | Structured logging, SIEM integration |
| A10 | SSRF | URL allowlist, disable HTTP redirect following |

---

## 8. Audit & Logging

### 8.1 Audit Events

| Category | Events | Retention |
|----------|--------|-----------|
| Authentication | Login, logout, MFA, password change | 365 days |
| Authorization | Access denied, role change, permission change | 365 days |
| Data Access | User data export, profile changes | 365 days |
| Admin Actions | User suspend, content moderation | 365 days |
| API Usage | Endpoint access, rate limiting | 90 days |
| Security Events | Failed auth, suspicious IP, anomaly detection | 365 days |

### 8.2 Log Format

```json
{
  "timestamp": "2026-06-02T14:30:00Z",
  "event_id": "evt_abc123",
  "type": "auth.login",
  "severity": "info",
  "actor": {
    "id": "user_uuid",
    "email": "user@example.com",
    "ip": "203.0.113.1",
    "user_agent": "Mozilla/5.0..."
  },
  "resource": {
    "type": "session",
    "id": "session_uuid"
  },
  "context": {
    "mfa_used": true,
    "auth_method": "password"
  },
  "result": "success"
}
```

---

## 9. Incident Response Plan

### 9.1 Incident Severity Levels

| Level | Description | Response Time | Example |
|-------|-------------|---------------|---------|
| SEV-1 | Critical breach, data exposure | < 15 minutes | Database compromised |
| SEV-2 | Service disruption, authentication failure | < 30 minutes | Auth service down |
| SEV-3 | Minor incident, non-critical | < 4 hours | Non-PII data exposed |
| SEV-4 | Low priority | < 24 hours | Suspicious scan detected |

### 9.2 Response Flow

```
1. Detect ──> 2. Triage ──> 3. Contain ──> 4. Eradicate ──> 5. Recover ──> 6. Post-mortem
```

- **Detection**: GuardDuty, WAF alerts, anomaly detection
- **Triage**: Assess severity, scope, affected data
- **Contain**: Revoke keys, block IPs, isolate instances
- **Eradicate**: Remove malware, patch vulnerability
- **Recover**: Restore from clean backup
- **Post-mortem**: Root cause analysis, preventive measures

---

*End of Security Architecture*
