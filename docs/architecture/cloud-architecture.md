# WeatherSphere — Cloud Architecture

---

## 1. Target Cloud: Amazon Web Services (AWS)

### 1.1 Regions

| Region | Code | Purpose | Primary/DR |
|--------|------|---------|------------|
| US East (N. Virginia) | us-east-1 | Primary production | Primary |
| EU West (Ireland) | eu-west-1 | DR / European users | DR |
| Asia Pacific (Mumbai) | ap-south-1 | Asia-Pacific users | Read replica |

---

## 2. Network Architecture

### 2.1 VPC Design

```
┌──────────────────────────────────────────────────────────────────────┐
│                          AWS Cloud                                    │
│                                                                       │
│  ┌──────────────────────────────────────────────────────────┐        │
│  │  VPC: 10.0.0.0/16                                        │        │
│  │  Name: weathersphere-vpc                                 │        │
│  │                                                            │        │
│  │  ┌──────────────────────┐  ┌──────────────────────┐      │        │
│  │  │  AZ A                │  │  AZ B                │      │        │
│  │  │  us-east-1a          │  │  us-east-1b          │      │        │
│  │  │                      │  │                      │      │        │
│  │  │  ┌──────────────┐   │  │  ┌──────────────┐   │      │        │
│  │  │  │ Public Subnet │   │  │  │ Public Subnet │   │      │        │
│  │  │  │ 10.0.1.0/24  │   │  │  │ 10.0.2.0/24  │   │      │        │
│  │  │  │ - NAT GW     │   │  │  │ - NAT GW     │   │      │        │
│  │  │  │ - ALB        │   │  │  │ - ALB        │   │      │        │
│  │  │  │ - Bastion    │   │  │  │ - Bastion    │   │      │        │
│  │  │  └──────────────┘   │  │  └──────────────┘   │      │        │
│  │  │                      │  │                      │      │        │
│  │  │  ┌──────────────┐   │  │  ┌──────────────┐   │      │        │
│  │  │  │ Private App  │   │  │  │ Private App  │   │      │        │
│  │  │  │ Subnet       │   │  │  │ Subnet       │   │      │        │
│  │  │  │ 10.0.11.0/24│   │  │  │ 10.0.12.0/24│   │      │        │
│  │  │  │ - EKS Nodes  │   │  │  │ - EKS Nodes  │   │      │        │
│  │  │  └──────────────┘   │  │  └──────────────┘   │      │        │
│  │  │                      │  │                      │      │        │
│  │  │  ┌──────────────┐   │  │  ┌──────────────┐   │      │        │
│  │  │  │ Private DB   │   │  │  │ Private DB   │   │      │        │
│  │  │  │ Subnet       │   │  │  │ Subnet       │   │      │        │
│  │  │  │ 10.0.21.0/24│   │  │  │ 10.0.22.0/24│   │      │        │
│  │  │  │ - RDS        │   │  │  │ - RDS        │   │      │        │
│  │  │  │ - Redis      │   │  │  │ - Redis      │   │      │        │
│  │  │  └──────────────┘   │  │  └──────────────┘   │      │        │
│  │  │                      │  │                      │      │        │
│  │  │  ┌──────────────┐   │  │  ┌──────────────┐   │      │        │
│  │  │  │ Private Cache│   │  │  │ Private Cache│   │      │        │
│  │  │  │ Subnet       │   │  │  │ Subnet       │   │      │        │
│  │  │  │ 10.0.31.0/24│   │  │  │ 10.0.32.0/24│   │      │        │
│  │  │  │ - ElastiCache│   │  │  │ - ElastiCache│   │      │        │
│  │  │  └──────────────┘   │  │  └──────────────┘   │      │        │
│  │  │                      │  │                      │      │        │
│  │  └──────────────────────┘  └──────────────────────┘      │        │
│  │                                                            │        │
│  │  ┌──────────────────────┐                                  │        │
│  │  │  AZ C                │                                  │        │
│  │  │  us-east-1c          │                                  │        │
│  │  │  (Same structure)    │                                  │        │
│  │  └──────────────────────┘                                  │        │
│  │                                                            │        │
│  └──────────────────────────────────────────────────────────┘        │
│                                                                       │
│  ┌────────────────────────────────────┐                               │
│  │  Route53                           │                               │
│  │  weathersphere.com                 │                               │
│  │  api.weathersphere.com             │                               │
│  │  app.weathersphere.com             │                               │
│  └────────────────────────────────────┘                               │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘
```

### 2.2 Subnet Summary

| Subnet | CIDR | Type | Resources |
|--------|------|------|-----------|
| Public-A | 10.0.1.0/24 | Public | NAT GW, ALB, Bastion |
| Public-B | 10.0.2.0/24 | Public | NAT GW, ALB, Bastion |
| Public-C | 10.0.3.0/24 | Public | NAT GW, ALB, Bastion |
| Private-App-A | 10.0.11.0/24 | Private | EKS Worker Nodes |
| Private-App-B | 10.0.12.0/24 | Private | EKS Worker Nodes |
| Private-App-C | 10.0.13.0/24 | Private | EKS Worker Nodes |
| Private-DB-A | 10.0.21.0/24 | Private | RDS Primary |
| Private-DB-B | 10.0.22.0/24 | Private | RDS Replica |
| Private-DB-C | 10.0.23.0/24 | Private | RDS Replica |
| Private-Cache-A | 10.0.31.0/24 | Private | ElastiCache |
| Private-Cache-B | 10.0.32.0/24 | Private | ElastiCache |
| Private-Cache-C | 10.0.33.0/24 | Private | ElastiCache |

### 2.3 Security Groups

| Security Group | Inbound Rules | Outbound Rules | Associated With |
|---------------|---------------|----------------|-----------------|
| alb-sg | 443 from 0.0.0.0/0, 80 from CloudFront | All traffic | ALB |
| eks-sg | 443 from alb-sg, 10250 from self | All traffic | EKS Nodes |
| rds-sg | 5432 from eks-sg, 5432 from bastion-sg | - | RDS |
| redis-sg | 6379 from eks-sg | - | ElastiCache |
| bastion-sg | 22 from corporate IP range | All traffic | Bastion Host |
| vpc-endpoint-sg | 443 from VPC CIDR | - | VPC Endpoints |

---

## 3. AWS Services Architecture

### 3.1 Compute

| Service | Configuration | Purpose |
|---------|---------------|---------|
| EKS | Kubernetes 1.27+, managed node groups | Container orchestration |
| EC2 (Worker Nodes) | t3.medium (initial), scale to c6i.xlarge | Application pods |
| EC2 (Bastion) | t3.nano, SSM-managed | Administrative access |
| Lambda | Node.js 20 | Scheduled tasks, data archival |

### 3.2 EKS Node Groups

| Node Group | Instance Type | Min | Max | Spot/On-Demand | Taints |
|------------|--------------|-----|-----|----------------|--------|
| System | t3.medium | 2 | 4 | On-Demand | Critical add-ons |
| Application | c6i.large | 2 | 20 | Spot (70%) + OD (30%) | General workloads |
| Burstable | c6i.xlarge | 0 | 10 | Spot only | CI/CD, batch jobs |

### 3.3 Database

| Service | Configuration | Multi-AZ | Backups |
|---------|---------------|----------|---------|
| RDS PostgreSQL | db.r6g.xlarge, 500GB GP3 | Yes (synchronous) | Daily + WAL (PITR) |
| RDS Read Replica 1 | db.r6g.large, 500GB GP3 | Cross-AZ | - |
| RDS Read Replica 2 | db.r6g.large, 500GB GP3 | Cross-region (DR) | - |

### 3.4 Caching

| Service | Configuration | Nodes | Purpose |
|---------|---------------|-------|---------|
| ElastiCache Redis | cache.r6g.large, cluster mode | 3 shards × 2 nodes | Session, API cache |
| ElastiCache Redis | cache.r6g.large | 1 | Rate limiter data |

### 3.5 Storage

| Service | Configuration | Data |
|---------|---------------|------|
| S3 (Data Lake) | Standard → IA → Glacier | Archived weather data |
| S3 (Static Assets) | CloudFront origin | Maps, icons, images |
| S3 (Logs) | Standard, lifecycle to Glacier | Server access logs |
| EBS | GP3, auto-snapshot | EKS node storage |

### 3.6 Networking & Content Delivery

| Service | Configuration |
|---------|---------------|
| CloudFront | WAF integration, 50 edge locations, custom SSL |
| Route53 | Latency-based routing, health checks |
| ALB | Internal (private) + External (public), WAF |
| NAT Gateway | 1 per AZ in public subnets |
| VPC Endpoints | S3 Gateway, DynamoDB Gateway, ECR API |

### 3.7 Messaging & Notifications

| Service | Configuration | Purpose |
|---------|---------------|---------|
| SQS | FIFO queues | Alert processing, email queuing |
| SNS | Standard topics | Push notifications, SMS |
| SES | Production access | Transactional emails |
| EventBridge | Scheduled rules | Cron jobs, data refresh triggers |

### 3.8 Monitoring & Observability

| Service | Configuration | Retention |
|---------|---------------|-----------|
| CloudWatch Metrics | Custom metrics, 1-second resolution | 15 months |
| CloudWatch Logs | EKS, RDS, Lambda, API Gateway logs | 30 days (Infrequent Access) |
| CloudWatch Alarms | CPU, memory, latency, error rates | - |
| X-Ray | Distributed tracing, service maps | 30 days |

### 3.9 Security & Compliance

| Service | Configuration |
|---------|---------------|
| IAM | Least privilege policies, roles for each service |
| Secrets Manager | RDS credentials, API keys, JWT secrets |
| KMS | AES-256 encryption keys, auto-rotation |
| WAF | OWASP rules, IP blacklists, rate-based rules |
| Shield Advanced | DDoS protection |
| GuardDuty | Threat detection, anomaly alerts |
| Security Hub | Compliance checks (CIS, PCI-DSS) |
| Config | Resource configuration rules |

---

## 4. Network Traffic Flow

```
User
  │
  ▼
CloudFront (CDN + WAF + SSL Termination)
  │
  ▼
Route53 (DNS, Latency-Based Routing)
  │
  ▼
Internet Gateway
  │
  ▼
Public Subnet ──> Application Load Balancer (ALB)
  │
  ▼
Private App Subnet ──> EKS Pod (Service)
  │
  ├──> Private DB Subnet ──> RDS PostgreSQL
  │
  └──> Private Cache Subnet ──> ElastiCache Redis
```

---

## 5. Auto Scaling Configuration

### 5.1 EKS Cluster Autoscaler

```
┌──────────────────────────────────────────────────────┐
│              Cluster Autoscaler                       │
│                                                        │
│  Pending Pods ──> Scale Up Node Group                  │
│  Low Utilization (>50% idle for 10min) ──> Scale Down  │
│                                                        │
│  Max Scale: 20 nodes per ASG                           │
│  Cooldown: 5 minutes between scale events              │
└──────────────────────────────────────────────────────┘
```

### 5.2 Horizontal Pod Autoscaler (HPA)

| Deployment | Metric | Target | Min | Max |
|------------|--------|--------|-----|-----|
| auth-service | CPU | 70% | 2 | 10 |
| user-service | CPU | 70% | 2 | 8 |
| weather-service | CPU + Memory | 60% / 75% | 3 | 20 |
| forecast-service | CPU | 60% | 2 | 15 |
| notification-service | Queue depth | 100 messages | 2 | 15 |
| api-gateway | Connections | 1000/instance | 3 | 10 |

---

## 6. Cost Optimization

| Strategy | Implementation | Estimated Savings |
|----------|---------------|-------------------|
| Spot Instances | 70% spot for application workloads | 50–70% on compute |
| Reserved Instances | 1-year RDS, Redis, NAT Gateway | 30–40% |
| Auto Scaling | Scale to zero for non-prod environments | 60% non-prod costs |
| S3 Lifecycle | Transition to IA/Glacier after 30/365 days | 40–50% storage costs |
| Graviton | ARM-based instances for EKS (c7g) | 20% compute savings |
| Compute Savings Plan | 1-year, partial upfront | 30% |

---

*End of Cloud Architecture*
