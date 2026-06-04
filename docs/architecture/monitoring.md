# WeatherSphere — Monitoring & Observability

---

## 1. Observability Pillars

| Pillar | Tool | Data Source | Retention |
|--------|------|-------------|-----------|
| Metrics | Prometheus + CloudWatch | Applications, EKS, RDS, ALB | 15 months |
| Logs | Loki + CloudWatch Logs | All services, infrastructure | 30 days (hot), 1 year (cold) |
| Traces | Jaeger + OpenTelemetry | Service-to-service calls | 7 days |
| Alerts | AlertManager + PagerDuty | Metric thresholds, log patterns | - |
| Dashboards | Grafana | Aggregated metrics | - |

---

## 2. Metrics Strategy

### 2.1 Application Metrics (RED Method)

| Metric | Description | Source | Threshold |
|--------|-------------|--------|-----------|
| Request Rate | Requests per second per endpoint | API Gateway / Istio | Alert on > 1000 rps per service |
| Error Rate | Percentage of 5xx responses | Application metrics | Alert on > 1% |
| Duration (p50/p95/p99) | Request latency | Distributed tracing | p95 < 200ms, p99 < 500ms |

### 2.2 Infrastructure Metrics (USE Method)

| Resource | Metric | Source | Threshold |
|----------|--------|--------|-----------|
| CPU | Utilization % | node_exporter, EKS | Warning > 70%, Critical > 85% |
| Memory | Utilization % | node_exporter, EKS | Warning > 75%, Critical > 90% |
| Disk | I/O await, utilization | node_exporter | await > 20ms |
| Network | Bandwidth, packet loss | CloudWatch, node_exporter | Loss > 0.1% |
| RDS | Connections, IOPS, replica lag | CloudWatch | Lag > 5s |
| Redis | Cache hit ratio, memory usage | CloudWatch / Redis Exporter | Hit ratio < 80%, memory > 80% |

### 2.3 Business Metrics

| Metric | Source | Target |
|--------|--------|--------|
| Daily Active Users (DAU) | Analytics Service | 100K |
| API Calls per Day | API Gateway logs | 10M |
| User Registrations | User Service | 10K/day |
| Forecast Data Freshness | Weather Service | < 10 min stale |
| Notification Delivery Rate | Notification Service | > 99% |
| AQI Data Freshness | AQI Service | < 20 min stale |

---

## 3. Prometheus Configuration

### 3.1 Service Monitor Targets

```yaml
serviceMonitors:
  - name: weathersphere-auth
    selector: { app: auth-service }
    endpoints:
      - port: metrics
        path: /metrics
        interval: 15s

  - name: weathersphere-weather
    selector: { app: weather-service }
    endpoints:
      - port: metrics
        path: /metrics
        interval: 15s

  - name: weathersphere-alert
    selector: { app: alert-service }
    endpoints:
      - port: metrics
        path: /metrics
        interval: 15s
```

### 3.2 Custom Metrics

```
weather_temperature_celsius{location_id, source}
weather_api_latency_seconds{source, endpoint}
weather_cache_hit_ratio{service}
weather_data_freshness_seconds{location_id, data_type}
user_registration_total{method}
alert_created_total{type, severity}
notification_delivery_total{channel, status}
api_request_duration_seconds{method, path, status_code}
```

---

## 4. Grafana Dashboards

### Dashboard 1: Executive Overview
- DAU/MAU chart
- API request volume
- Error rate (all services)
- P95 latency heatmap
- Active users by platform
- Top searched locations

### Dashboard 2: Service Health
- Per-service CPU/Memory
- Request rate per service
- Error rate per service
- Latency breakdown (p50/p95/p99)
- Replica count (current vs desired)

### Dashboard 3: Database Performance
- Connection count
- Query latency (p50/p95)
- Cache hit ratio
- Replica lag
- IOPS / Throughput
- Top slow queries

### Dashboard 4: Business KPIs
- User growth (daily/weekly/monthly)
- API usage by tier
- Alert volume by type
- Notification delivery rates
- AQI data completeness
- Forecast accuracy comparison

---

## 5. Alerting Strategy

### 5.1 Alert Severity Levels

| Severity | Response Time | Channel | Escalation |
|----------|---------------|---------|------------|
| CRITICAL | < 5 minutes | PagerDuty + SMS | Immediate on-call |
| WARNING | < 15 minutes | PagerDuty | On-call within window |
| INFO | < 1 hour | Email | Team lead next day |
| NOTIFY | Next business day | Slack | Team channel |

### 5.2 Alert Rules

```yaml
groups:
  - name: critical
    rules:
      - alert: ServiceDown
        expr: up{job=~".*weathersphere.*"} == 0
        for: 1m
        labels: { severity: critical }
        annotations:
          summary: "{{ $labels.job }} is down"
          description: "{{ $labels.job }} has been down for > 1 minute"

      - alert: HighErrorRate
        expr: rate(http_requests_total{status=~"5.."}[5m]) / rate(http_requests_total[5m]) > 0.05
        for: 2m
        labels: { severity: critical }

      - alert: HighLatency
        expr: histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m])) > 0.5
        for: 3m
        labels: { severity: warning }

      - alert: DatabaseConnectionHigh
        expr: aws_rds_database_connections > 400
        for: 5m
        labels: { severity: warning }

      - alert: DataStaleness
        expr: time() - weather_data_freshness_seconds > 600
        for: 2m
        labels: { severity: warning }
        annotations:
          summary: "Weather data stale for {{ $value }} seconds"

      - alert: RedisMemoryHigh
        expr: redis_memory_used_bytes / redis_memory_max_bytes * 100 > 80
        for: 5m
        labels: { severity: warning }

      - alert: RateLimitHit
        expr: rate(api_rate_limit_exceeded_total[5m]) > 10
        for: 1m
        labels: { severity: info }
```

### 5.3 Notification Channels

| Channel | Critical | Warning | Info | Notify |
|---------|----------|---------|------|--------|
| PagerDuty | ✓ | ✓ | - | - |
| SMS (SNS) | ✓ | - | - | - |
| Slack | ✓ | ✓ | ✓ | ✓ |
| Email | ✓ | ✓ | ✓ | ✓ |

---

## 6. Distributed Tracing

### 6.1 Trace Coverage

| Service | Trace All Requests | Sample Rate | Headers |
|---------|-------------------|-------------|---------|
| Auth Service | Yes | 100% | Required |
| User Service | Yes | 100% | Required |
| Weather Service | Yes | 100% | Required |
| Forecast Service | Yes | 100% | Required |
| Alert Service | Yes | 100% | Required |
| Notification Service | Yes | 10% | Best-effort |

### 6.2 OpenTelemetry Integration

```typescript
// Trace propagation headers
W3C Trace Context: traceparent, tracestate
B3 Propagation: x-b3-traceid, x-b3-spanid, x-b3-sampled

// Span attributes
service.name: "weather-service"
deployment.environment: "production"
http.method: "GET"
http.url: "/v1/weather/current"
http.status_code: 200
weather.source: "openweathermap"
weather.cache_hit: true
```

---

## 7. Logging Strategy

### 7.1 Structured Log Format

```json
{
  "timestamp": "2026-06-02T14:30:00.123Z",
  "level": "info",
  "service": "weather-service",
  "trace_id": "abc123def456",
  "span_id": "ghi789jkl012",
  "message": "Weather data fetched successfully",
  "metadata": {
    "location_id": "loc_uuid",
    "lat": 40.7128,
    "lon": -74.006,
    "source": "openweathermap",
    "cache_hit": true,
    "response_time_ms": 45
  }
}
```

### 7.2 Log Levels

| Level | Usage | Volume |
|-------|-------|--------|
| ERROR | Service failures, external API errors | Low |
| WARN | Degraded performance, retries, rate limiting | Medium |
| INFO | Request completion, state changes | High |
| DEBUG | Detailed request/response (development only) | Very High |
| TRACE | Function entry/exit (local development only) | Extreme |

---

*End of Monitoring & Observability*
