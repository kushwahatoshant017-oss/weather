# WeatherSphere — DevOps Architecture

---

## 1. Source Control & Branching Strategy

### 1.1 Git Workflow: GitHub Flow

```
main ────────●────────────────────────●──────────────>
              \                      /
feature/      \──●──●──●──●──●──────/
                 Commits + PR
```

### 1.2 Branch Naming

| Branch Pattern | Purpose | Source |
|----------------|---------|--------|
| `main` | Production-ready code | - |
| `develop` | Integration branch | main |
| `feature/{id}-{description}` | New features | develop |
| `bugfix/{id}-{description}` | Bug fixes | develop |
| `hotfix/{id}-{description}` | Urgent production fixes | main |
| `release/{version}` | Release preparation | develop |

### 1.3 Commit Convention (Conventional Commits)

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

| Type | Usage |
|------|-------|
| `feat` | New feature |
| `fix` | Bug fix |
| `chore` | Maintenance |
| `docs` | Documentation |
| `refactor` | Code restructuring |
| `test` | Test additions/changes |
| `perf` | Performance improvement |
| `ci` | CI/CD changes |
| `sec` | Security fix |

---

## 2. CI/CD Pipeline

### 2.1 Pipeline Overview

```
┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌───────────┐  ┌────────────┐
│  Lint    │──│  Unit    │──│  Build   │──│ Security │──│  Docker  │──│Integra-  │──│  Staging  │──│Production  │
│          │  │  Test    │  │          │  │  Scan    │  │  Build   │  │ tion Test│  │  Deploy   │  │  Deploy    │
└──────────┘  └──────────┘  └──────────┘  └──────────┘  └──────────┘  └──────────┘  └───────────┘  └────────────┘
```

### 2.2 Pipeline Stages (Detailed)

#### Stage 1: Lint
```yaml
lint:
  stage: lint
  script:
    - npm ci
    - npm run lint
    - npm run format:check
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH == "main" || $CI_COMMIT_BRANCH == "develop"
```

#### Stage 2: Unit Test
```yaml
unit-test:
  stage: test
  script:
    - npm ci
    - npm run test:unit -- --coverage
  coverage: '/Lines: \d+\.\d+%/'
  artifacts:
    paths:
      - coverage/
    reports:
      coverage_report:
        coverage_format: cobertura
        path: coverage/cobertura-coverage.xml
```

#### Stage 3: Build
```yaml
build:
  stage: build
  script:
    - npm ci
    - npm run build
  artifacts:
    paths:
      - dist/
    expire_in: 1 hour
```

#### Stage 4: Security Scan
```yaml
security-scan:
  stage: security
  parallel:
    matrix:
      - TOOL: [snyk, trivy, semgrep]
  script:
    - snyk test --severity-threshold=high
    - trivy fs --severity HIGH,CRITICAL .
    - semgrep --config=auto .
```

#### Stage 5: Docker Build
```yaml
docker-build:
  stage: docker
  script:
    - docker build -t $IMAGE_TAG .
    - docker scan $IMAGE_TAG
    - docker push $IMAGE_TAG
  rules:
    - if: $CI_COMMIT_BRANCH == "main" || $CI_COMMIT_BRANCH == "develop"
```

#### Stage 6: Integration Test
```yaml
integration-test:
  stage: integration
  script:
    - docker-compose -f docker-compose.test.yml up -d
    - npm run test:integration
    - docker-compose -f docker-compose.test.yml down
  services:
    - postgres:16-alpine
    - redis:7-alpine
```

#### Stage 7: Staging Deploy
```yaml
staging-deploy:
  stage: deploy
  environment:
    name: staging
    url: https://staging.weathersphere.com
  script:
    - kubectl set image deployment/$SERVICE $SERVICE=$IMAGE_TAG
    - kubectl rollout status deployment/$SERVICE
```

#### Stage 8: Production Deploy
```yaml
production-deploy:
  stage: deploy
  environment:
    name: production
    url: https://weathersphere.com
  script:
    - kubectl set image deployment/$SERVICE $SERVICE=$IMAGE_TAG
    - kubectl rollout status deployment/$SERVICE
  rules:
    - if: $CI_COMMIT_BRANCH == "main"
      when: manual
      allow_failure: false
```

---

## 3. Release Strategy

### 3.1 Release Types

| Type | Frequency | Process |
|------|-----------|---------|
| Patch | As needed (hotfix) | Direct PR to main, tag vX.Y.Z+1 |
| Minor | Bi-weekly | Release branch from develop, deploy to staging, then main |
| Major | Quarterly | Feature freeze, extended testing, staged rollout |

### 3.2 Semantic Versioning

```
v<MAJOR>.<MINOR>.<PATCH>-<PRERELEASE>+<BUILD>

v1.2.3-beta.1+build.1234
```

### 3.3 Release Process

```
1. Create release branch: release/v1.2.0
2. Run full test suite
3. Update changelog
4. Deploy to staging
5. QA validation (smoke tests, regression)
6. Create PR to main
7. Code review
8. Merge to main
9. Tag release (v1.2.0)
10. Deploy to production
11. Monitor (15-minute observation window)
12. Announce
```

---

## 4. Rollback Strategy

### 4.1 Rollback Trigger

| Trigger | Action | Response Time |
|---------|--------|---------------|
| Error rate > 5% | Automatic rollback | < 2 minutes |
| Latency > 500ms p95 | Automatic rollback | < 2 minutes |
| Critical bug discovered | Manual rollback | < 5 minutes |
| Security vulnerability | Emergency rollback | < 1 minute |

### 4.2 Rollback Methods

| Method | Description | Time |
|--------|-------------|------|
| Kubernetes Rollback | `kubectl rollout undo deployment/<service>` | 30s |
| Blue/Green Swap | Revert Route53 to previous environment | 60s |
| Database Rollback | PITR to pre-deployment state | 15 min |

### 4.3 Database Migration Rollback

```yaml
rollback-database:
  script:
    - npm run prisma:migrate:down  # Revert last migration
    - npm run prisma:generate
```

---

## 5. Continuous Deployment Strategy

### 5.1 Deployment Strategies

| Strategy | Use Case | Risk | Time |
|----------|----------|------|------|
| Rolling Update | Standard deployments | Low | 5–10 min |
| Blue/Green | Major releases | Very low | 10–15 min |
| Canary | High-risk changes | Very low | 30–60 min |
| Feature Flags | Experimental features | Minimal | Instant |

### 5.2 Canary Deployment Flow

```
1. Deploy v2.0 to 10% of pods
2. Monitor metrics for 15 minutes
3. If error rate < 1%, increase to 30%
4. Monitor for 15 minutes
5. Increase to 60%
6. Monitor for 15 minutes
7. Roll out to 100%
8. Remove old pods
```

---

## 6. Infrastructure as Code

| Tool | Purpose | State Backend |
|------|---------|---------------|
| Terraform | AWS infrastructure provisioning | S3 + DynamoDB lock |
| Helm | Kubernetes manifest packaging | S3 Helm repo |
| Pulumi | VPC, EKS, RDS, Redis | S3 backend |
| Ansible | Bastion configuration, compliance | AWX |

### 6.1 Terraform Structure

```
terraform/
├── environments/
│   ├── dev/
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   └── terraform.tfvars
│   ├── staging/
│   └── production/
├── modules/
│   ├── vpc/
│   ├── eks/
│   ├── rds/
│   ├── redis/
│   └── monitoring/
└── global/
    ├── iam/
    ├── route53/
    └── s3/
```

---

## 7. Container Registry & Image Management

| Component | Tool | Retention |
|-----------|------|-----------|
| Registry | Amazon ECR | Unlimited |
| Image Scanning | ECR Scan (Trivy extension) | On push |
| Tagging | `{service}-{commit_sha}-{build_id}` | - |
| Latest tag | `{service}:latest` (dev), `{service}:stable` (prod) | - |

---

## 8. Monitoring & Alerting in CI/CD

| Metric | Threshold | Action |
|--------|-----------|--------|
| Pipeline failure rate | > 5% per week | Team leader notification |
| Build time | > 15 minutes | Optimize pipeline |
| Test flakiness | > 2% | Quarantine flaky tests |
| Security vulnerability count | > 0 Critical/High | Block deployment |
| Code coverage drop | > 2% | Warning, PR block |

---

## 9. Environment Strategy

| Environment | Purpose | Deploy Strategy | Access |
|-------------|---------|-----------------|--------|
| local | Developer local testing | `docker-compose up` | Developer only |
| dev | Feature integration | Auto-deploy from develop | Team + QA |
| staging | Pre-production validation | Manual promotion | QA + PM + Stakeholders |
| production | Live users | Manual + automated gates | All users |

---

*End of DevOps Architecture*
