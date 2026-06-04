# WeatherSphere — Disaster Recovery Plan

---

## 1. DR Strategy Overview

### 1.1 Recovery Objectives

| Tier | Metric | Target |
|------|--------|--------|
| RTO (Recovery Time Objective) | Time to restore service | < 15 minutes |
| RPO (Recovery Point Objective) | Maximum data loss | < 5 minutes |
| MTO (Maximum Tolerable Outage) | Maximum downtime acceptable | 1 hour |
| SLA | Monthly uptime commitment | 99.9% |

### 1.2 DR Tiers

| Tier | Scenario | RTO | RPO | Cost |
|------|----------|-----|-----|------|
| Bronze | Single AZ failure | < 2 min | < 1 min | Low (built-in) |
| Silver | Single service failure | < 5 min | < 1 min | Medium |
| Gold | Multi-AZ failure | < 10 min | < 5 min | High |
| Platinum | Region failure | < 15 min | < 5 min | Highest |

---

## 2. Backup Strategy

### 2.1 Database Backups

| Backup Type | Frequency | Retention | Storage | RPO Contribution |
|-------------|-----------|-----------|---------|------------------|
| Full (RDS snapshot) | Daily (00:00 UTC) | 35 days | S3 (same region) | - |
| WAL Archiving (PITR) | Continuous (5 min) | 35 days | S3 | < 5 min |
| Cross-region snapshot | Daily (01:00 UTC) | 7 days | S3 (DR region) | < 1 day |
| Manual (pre-deployment) | On each release | 90 days | S3 | - |

### 2.2 Application & Configuration Backups

| Item | Method | Frequency | Retention | Storage |
|------|--------|-----------|-----------|---------|
| Kubernetes manifests | Git (IaC) | On change | Permanent | GitHub |
| Docker images | ECR | On build | 90 days | ECR |
| Terraform state | S3 + DynamoDB | On change | Permanent | S3 |
| Secrets | AWS Secrets Manager | On change | Permanent | AWS SM |
| CloudFormation | S3 | On change | 90 days | S3 |
| Redis snapshots | RDB/AOF | Every 6 hours | 7 days | S3 |

### 2.3 File Storage Backups

| Data | Method | Frequency | Retention |
|------|--------|-----------|-----------|
| Static assets (S3) | Cross-region replication | Real-time | Same as primary |
| Weather archive (S3) | Lifecycle to Glacier | On archival | 7 years |
| Logs (CloudWatch) | Export to S3 | Hourly | 365 days |

---

## 3. Recovery Strategy

### 3.1 Recovery Runbook Summary

```
┌──────────────────────────────────────────────────────────────────────┐
│                        RECOVERY RUNBOOK                               │
├──────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  RECOVERY FLOW:                                                       │
│                                                                       │
│  1. Detect Failure ──> 2. Assess Impact ──> 3. Declare DR            │
│  4. Route53 Failover ──> 5. Promote DR RDS ──> 6. Scale EKS in DR   │
│  7. Validate Services ──> 8. Update Status Page ──> 9. Post-Mortem   │
│                                                                       │
│  ESTIMATED RTO: 15 minutes (automated), 30 minutes (manual)          │
│  ESTIMATED RPO: < 5 minutes                                           │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘
```

### 3.2 DR Environment

| Component | Primary (us-east-1) | DR (eu-west-1 / us-west-2) |
|-----------|---------------------|---------------------------|
| EKS Cluster | Active | Standby (minimal nodes) |
| RDS Primary | Active | - |
| RDS Read Replica | 2 replicas | 1 cross-region replica |
| Redis | Active (3 shards) | Standby (replica) |
| S3 | Active | Cross-region replication |
| CloudFront | Active (global edge) | Global edge (automatic) |

### 3.3 Database Failover

```
┌──────────────────────────────────────────────────────────────────────┐
│                  RDS CROSS-REGION FAILOVER                            │
│                                                                       │
│  Normal:                                                              │
│  us-east-1 (Primary) ────sync/replicas──> us-east-1 (Replica)         │
│       │                                                               │
│       └───async/cross-region──> eu-west-1 (DR Replica)               │
│                                                                       │
│  Failover:                                                            │
│  1. Promote DR replica to standalone                                 │
│  2. Create new DB cluster endpoint                                   │
│  3. Update application connection strings (Secrets Manager)          │
│  4. Verify replication lag < RPO                                     │
│  5. Start accepting traffic                                          │
│                                                                       │
│  Estimated time: 2-5 minutes                                         │
│  Data loss: Last async replication batch (if any)                    │
└──────────────────────────────────────────────────────────────────────┘
```

### 3.4 Application Failover

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: dr-config
data:
  PRIMARY_REGION: us-east-1
  DR_REGION: eu-west-1
  RDS_ENDPOINT_PRIMARY: weathersphere-1.cluster-xxx.us-east-1.rds.amazonaws.com
  RDS_ENDPOINT_DR: weathersphere-dr.cluster-xxx.eu-west-1.rds.amazonaws.com
  REDIS_ENDPOINT_PRIMARY: weathersphere-redis.xxx.ng.0001.use1.cache.amazonaws.com
  REDIS_ENDPOINT_DR: weathersphere-redis-dr.xxx.ng.0001.euw1.cache.amazonaws.com
```

---

## 4. Failover Strategy

### 4.1 Failover Triggers

| Trigger | Detection Method | Action |
|---------|-----------------|--------|
| RDS Primary failure | CloudWatch alarm (RDS status = 'failed') | Promote replica |
| AZ outage | Multiple resources failing in same AZ | Shift traffic to healthy AZs |
| Region outage | All resources failing in region | Cross-region failover |
| Application unhealthy | Health check failures (3 consecutive) | Pod restart / reschedule |
| Data corruption | Application-level checksum mismatch | PITR restore |

### 4.2 Automated Failover Flow

```
Health Check Failure
        │
        ▼
Send to AlertManager (CRITICAL)
        │
        ▼
Trigger Lambda (auto-failover function)
        │
        ├──> Route53 health check failure
        ├──> Promote RDS read replica
        ├──> Update EKS service endpoints
        ├──> Invalidate CloudFront cache
        ├──> Send notification (Slack + PagerDuty)
        └──> Log to audit system
```

### 4.3 Manual Failover Flow (if automation fails)

```
1. Engineer acknowledges PagerDuty alert (SLA: 5 min)
2. SSH into bastion or use AWS Console
3. Run `./scripts/failover.sh --region eu-west-1`
4. Verify DR database promotion (CloudWatch)
5. Update Secrets Manager with new endpoints
6. Scale up DR EKS cluster
7. Update Route53 DNS (weighted 100% to DR)
8. Verify service health (smoke tests)
9. Update status.weathersphere.com
```

---

## 5. Multi-AZ Deployment

### 5.1 AZ Distribution

| Resource | AZ A (us-east-1a) | AZ B (us-east-1b) | AZ C (us-east-1c) |
|----------|-------------------|-------------------|-------------------|
| EKS Nodes | 3 pods | 3 pods | 2 pods |
| RDS | Primary | Standby | Read Replica |
| Redis | Primary shard | Replica shard | Replica shard |
| NAT Gateway | 1 | 1 | 1 |
| ALB | Active | Active | Active |

### 5.2 AZ Failure Behavior

```
AZ A Failure:
├── EKS: Pods rescheduled to AZ B + C (2-3 min)
├── RDS: Automatic failover to AZ B standby (< 30s)
├── Redis: Failover to replica in AZ B
├── ALB: Routes to healthy AZs only (immediate)
└── NAT: Traffic routed through AZ B/C NAT gateway
```

---

## 6. RPO & RTO Details

### 6.1 RPO by Component

| Component | RPO | Technique |
|-----------|-----|-----------|
| User Profiles | < 5 min | RDS PITR (WAL streaming) |
| Weather Data | < 1 hour | Cache TTL + PG replication |
| Forecast Data | < 1 hour | Cache TTL + PG replication |
| AQI Data | < 1 hour | Cache TTL + PG replication |
| Alerts | < 5 min | RDS PITR |
| Notifications | < 1 min | SQS persistence |
| Audit Logs | < 5 min | RDS PITR |
| Sessions | 0 (recoverable) | Redis replication |
| Static Assets | 0 (immutable) | S3 CRR |

### 6.2 RTO by Component

| Component | RTO | Method |
|-----------|-----|--------|
| API Gateway | < 1 min | CloudFront + multi-region ALB |
| Auth Service | < 2 min | EKS pod restart/reschedule |
| Weather Service | < 3 min | EKS + RDS replica promotion |
| Forecast Service | < 3 min | EKS + cache rehydration |
| AQI Service | < 3 min | EKS + RDS replica promotion |
| Alert Service | < 5 min | EKS + RDS + message replay |
| Notification Service | < 5 min | EKS + SQS queue replay |
| Database | < 5 min | RDS multi-AZ / replica promotion |
| Cache | < 2 min | Redis replica promotion |

---

## 7. Disaster Recovery Testing

### 7.1 Test Schedule

| Test Type | Frequency | Who | Automation |
|-----------|-----------|-----|------------|
| AZ failover (Chaos Monkey) | Monthly | DevOps | Fully automated |
| Database failover | Quarterly | DBA + DevOps | Semi-automated |
| Cross-region failover | Bi-annual | Full team | Manual with runbook |
| Data restore from backup | Quarterly | DBA | Semi-automated |
| Secrets rotation | Monthly | DevOps | Fully automated |
| Full DR drill | Annually | All stakeholders | Manual |

### 7.2 Test Scenarios

```
DR-01: Single AZ Failure (Monthly)
  - Kill EKS nodes in AZ A
  - Verify services remain available
  - Verify RDS failover < 30s
  - Verify no data loss

DR-02: Database Corruption (Quarterly)
  - Simulate corrupt data
  - PITR to 5 minutes before corruption
  - Verify data integrity

DR-03: Full Region Failover (Bi-Annual)
  - Switch all traffic to DR region
  - Verify full functionality
  - Measure RTO and RPO
  - Switch back to primary
```

---

## 8. Post-Disaster Recovery

### 8.1 Recovery Verification Checklist

- [ ] All microservices healthy and passing health checks
- [ ] Database connections established, queries returning correct data
- [ ] Redis cache warming complete (or gradual warm-up)
- [ ] Message queues processing with no backlog
- [ ] CDN cache invalidated for updated content
- [ ] DNS propagation complete
- [ ] SSL certificates valid
- [ ] Monitoring and alerting operational
- [ ] Audit logs capturing events
- [ ] Third-party integrations reconnected
- [ ] User-facing status page updated

### 8.2 Post-Mortem Process

```
1. Timeline reconstruction (exact events, detection, response)
2. Root cause analysis (5 Whys technique)
3. Impact assessment (users, data, revenue)
4. Action items (prevention, detection, response improvements)
5. Blameless review (focus on system, not people)
6. Update runbooks and automation
7. Share findings with engineering team
```

---

*End of Disaster Recovery Plan*
