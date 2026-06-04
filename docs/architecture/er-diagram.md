# WeatherSphere — Entity Relationship Diagram (ERD)

---

## Version History

| Version | Date       | Author          | Changes                         |
|---------|------------|-----------------|----------------------------------|
| 1.0     | 2026-06-03 | DBA Team        | Initial release                 |

---

## 1. Full Entity Relationship Diagram

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                          WeatherSphere Data Model                                           │
├────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                                             │
│  ┌──────────────────────────┐                                                                               │
│  │          User            │                                                                               │
│  ├──────────────────────────┤                                                                               │
│  │ PK id            UUID    │──┐                                      ┌──────────────────────────┐          │
│  │    email         VARCHAR │  │                                      │          Role             │          │
│  │    password_hash VARCHAR │  │                                      ├──────────────────────────┤          │
│  │    full_name     VARCHAR │  │     ┌──────────────────────┐         │ PK id            UUID    │          │
│  │    timezone      VARCHAR │  │     │      UserRole        │         │    name          VARCHAR │          │
│  │    preferred_units ENUM  │  │     ├──────────────────────┤         │    description   TEXT    │          │
│  │    email_verified BOOL   │  ├─────│ FK user_id    UUID   │─────────│    created_at    TSTZ    │          │
│  │    mfa_enabled   BOOL   │  │     │ FK role_id    UUID   │         └─────────────┬────────────┘          │
│  │    mfa_secret    VARCHAR│  │     └──────────────────────┘                       │                        │
│  │    failed_attempts INT  │  │                                                    │                        │
│  │    locked_until  TSTZ  │  │                           ┌─────────────────────────┴─────────────┐          │
│  │    status        ENUM  │  │                           │           RolePermission               │          │
│  │    created_at    TSTZ  │  │                           ├───────────────────────────────────────┤          │
│  │    updated_at    TSTZ  │  │                           │ PK role_id                UUID         │          │
│  └─────────┬──────────────┘  │                           │ PK permission_id          UUID         │          │
│            │                 │                           └─────────────────────────┬─────────────┘          │
│            │                 │                                                     │                        │
│            │  ┌──────────────────────────────┐        ┌─────────────────────────────┴──────────┐            │
│            │  │          Session             │        │            Permission                   │            │
│            │  ├──────────────────────────────┤        ├────────────────────────────────────────┤            │
│            │  │ PK id                UUID    │        │ PK id            UUID                   │            │
│            └──│ FK user_id           UUID    │        │    resource      VARCHAR                │            │
│               │    refresh_token     VARCHAR │        │    action        VARCHAR                │            │
│               │    device_info       JSONB   │        │    description   TEXT                   │            │
│               │    ip_address        INET    │        └─────────────────────────────────────────┘            │
│               │    expires_at        TSTZ    │                                                                 │
│               │    created_at        TSTZ    │                                                                 │
│               └──────────────────────────────┘                                                                 │
│                                                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────────────────────────────────────┐  │
│  │                              Location & Weather Data                                                   │  │
│  ├──────────────────────────────────────────────────────────────────────────────────────────────────────┤  │
│  │                                                                                                       │  │
│  │  ┌──────────────────────────┐       ┌──────────────────────────┐       ┌──────────────────────────┐    │  │
│  │  │        Location          │       │      WeatherData         │       │       Forecast           │    │  │
│  │  ├──────────────────────────┤       ├──────────────────────────┤       ├──────────────────────────┤    │  │
│  │  │ PK id            UUID    │──┐    │ PK id            UUID    │    ┌──│ PK id            UUID    │    │  │
│  │  │    name          VARCHAR │  ├────│ FK location_id   UUID    │    │  │ FK location_id   UUID    │    │  │
│  │  │    country       VARCHAR │  │    │    temperature   DECIMAL │    │  │    forecast_time TSTZ    │    │  │
│  │  │    country_code  VARCHAR │  │    │    feels_like    DECIMAL │    │  │    forecast_type ENUM    │    │  │
│  │  │    state         VARCHAR │  │    │    temp_min      DECIMAL │    │  │    temperature   DECIMAL │    │  │
│  │  │    latitude      DECIMAL │  │    │    temp_max      DECIMAL │    │  │    temp_min      DECIMAL │    │  │
│  │  │    longitude     DECIMAL │  │    │    humidity      INT     │    │  │    temp_max      DECIMAL │    │  │
│  │  │    timezone      VARCHAR │  │    │    pressure      INT     │    │  │    humidity      INT     │    │  │
│  │  │    population    INT     │  │    │    wind_speed    DECIMAL │    │  │    wind_speed    DECIMAL │    │  │
│  │  │    is_active     BOOL    │  │    │    wind_deg      INT     │    │  │    wind_deg      INT     │    │  │
│  │  └──────────────────────────┘  │    │    wind_gust     DECIMAL │    │  │    rain_prob     DECIMAL│    │  │
│  │                                │    │    clouds        INT     │    │  │    snow_prob     DECIMAL│    │  │
│  │                                │    │    visibility    INT     │    │  │    condition_code INT    │    │  │
│  │                                │    │    uv_index      DECIMAL │    │  │    condition_icon VARCHAR│    │  │
│  │                                │    │    condition_code INT    │    │  │    generated_at  TSTZ    │    │  │
│  │                                │    │    condition_icon VARCHAR│    │  └──────────────────────────┘    │  │
│  │                                │    │    recorded_at    TSTZ   │    │                                   │  │
│  │                                │    │    ingested_at    TSTZ   │    │                                   │  │
│  │                                │    └──────────────────────────┘    │                                   │  │
│  │                                │                                    │                                   │  │
│  │  ┌──────────────────────────┐  │    ┌──────────────────────────┐    │                                   │  │
│  │  │       AQIData            │  │    │   FavoriteLocation       │    │                                   │  │
│  │  ├──────────────────────────┤  │    ├──────────────────────────┤    │                                   │  │
│  │  │ PK id            UUID    │  │    │ PK id            UUID    │    │                                   │  │
│  │  │ FK location_id   UUID    │──┘    │ FK user_id       UUID    │    │                                   │  │
│  │  │    aqi            INT    │       │ FK location_id   UUID    │    │                                   │  │
│  │  │    aqi_category  VARCHAR │       │    label         VARCHAR │    │                                   │  │
│  │  │    dominant_poll VARCHAR │       │    sort_order    INT     │    │                                   │  │
│  │  │    pm2_5,pm10    DECIMAL│       │    created_at    TSTZ    │    │                                   │  │
│  │  │    o3, no2, so2, co     │       └──────────────────────────┘    │                                   │  │
│  │  │    recorded_at   TSTZ   │                                       │                                   │  │
│  │  └──────────────────────────┘                                       │                                   │  │
│  │                                                                                                       │  │
│  └──────────────────────────────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────────────────────────────────────┐  │
│  │                              Alerts & Notifications                                                    │  │
│  ├──────────────────────────────────────────────────────────────────────────────────────────────────────┤  │
│  │                                                                                                       │  │
│  │  ┌──────────────────────────┐       ┌──────────────────────────┐       ┌──────────────────────────┐    │  │
│  │  │         Alert            │       │      Notification        │       │     UserAlertRule         │    │  │
│  │  ├──────────────────────────┤       ├──────────────────────────┤       ├──────────────────────────┤    │  │
│  │  │ PK id            UUID    │──┐    │ PK id            UUID    │       │ PK id            UUID    │    │  │
│  │  │ FK location_id   UUID    │  ├────│ FK user_id       UUID    │──┐    │ FK user_id       UUID    │──┐ │  │
│  │  │    alert_type    VARCHAR │  │    │ FK alert_id      UUID    │  │    │ FK location_id   UUID    │  │ │  │
│  │  │    severity      ENUM    │  │    │    title         VARCHAR │  │    │    metric        VARCHAR │  │ │  │
│  │  │    title         VARCHAR │  │    │    body          TEXT    │  │    │    operator      ENUM    │  │ │  │
│  │  │    description   TEXT    │  │    │    channel       ENUM    │  │    │    threshold     DECIMAL │  │ │  │
│  │  │    instructions  TEXT    │  │    │    status        ENUM    │  │    │    is_active     BOOL    │  │ │  │
│  │  │    start_time    TSTZ   │  │    │    sent_at       TSTZ    │  │    │    quiet_start   TIME    │  │ │  │
│  │  │    end_time      TSTZ   │  │    │    delivered_at  TSTZ    │  │    │    quiet_end     TIME    │  │ │  │
│  │  │    source        VARCHAR│  │    │    read_at       TSTZ    │  │    │    created_at    TSTZ    │  │ │  │
│  │  │    is_government BOOL   │  │    │    error_message TEXT    │  │    └──────────────────────────┘  │ │  │
│  │  │    created_at    TSTZ   │  │    └──────────────────────────┘  │                                   │ │  │
│  │  └──────────────────────────┘  │                                 └───────────────────────────────────┘ │  │
│  │                                │                                                                         │  │
│  └──────────────────────────────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────────────────────────────────────┐  │
│  │                              Audit & API Keys                                                         │  │
│  ├──────────────────────────────────────────────────────────────────────────────────────────────────────┤  │
│  │                                                                                                       │  │
│  │  ┌──────────────────────────┐       ┌──────────────────────────┐       ┌──────────────────────────┐    │  │
│  │  │        AuditLog          │       │       ApiKey             │       │       DeviceToken        │    │  │
│  │  ├──────────────────────────┤       ├──────────────────────────┤       ├──────────────────────────┤    │  │
│  │  │ PK id            UUID    │       │ PK id            UUID    │       │ PK id            UUID    │    │  │
│  │  │ FK user_id       UUID    │       │ FK user_id       UUID    │       │ FK user_id       UUID    │    │  │
│  │  │    action        VARCHAR │       │    name          VARCHAR │       │    token         VARCHAR │    │  │
│  │  │    resource_type VARCHAR │       │    key_prefix    VARCHAR │       │    platform      ENUM    │    │  │
│  │  │    resource_id   UUID    │       │    key_hash      VARCHAR │       │    is_active     BOOL    │    │  │
│  │  │    details       JSONB   │       │    status        ENUM    │       │    created_at    TSTZ    │    │  │
│  │  │    ip_address    INET    │       │    rate_limit    INT     │       └──────────────────────────┘    │  │
│  │  │    user_agent    TEXT    │       │    last_used_at  TSTZ    │                                       │  │
│  │  │    created_at    TSTZ    │       │    expires_at    TSTZ    │                                       │  │
│  │  └──────────────────────────┘       │    created_at    TSTZ    │                                       │  │
│  │                                     └──────────────────────────┘                                       │  │
│  └──────────────────────────────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                                             │
└────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Relationship Summary

| Entity | Relation | Entity | Cardinality | Description |
|--------|----------|--------|-------------|-------------|
| User | has many | Session | 1:N | User can have multiple active sessions |
| User | has many | FavoriteLocation | 1:N | User can save up to 10 favorite locations |
| User | has many | UserAlertRule | 1:N | User can create up to 10 alert rules |
| User | has many | Notification | 1:N | User receives many notifications |
| User | has many | AuditLog | 1:N | User generates audit trail entries |
| User | has many | UserRole | 1:N | User can have multiple roles |
| User | has many | DeviceToken | 1:N | User can have multiple devices |
| User | has many | ApiKey | 1:N | User can have multiple API keys |
| Role | has many | UserRole | 1:N | Role assigned to many users |
| Role | has many | RolePermission | 1:N | Role has many permissions |
| Permission | has many | RolePermission | 1:N | Permission belongs to many roles |
| Location | has many | WeatherData | 1:N | Location has many weather readings |
| Location | has many | Forecast | 1:N | Location has many forecast entries |
| Location | has many | AQIData | 1:N | Location has many AQI readings |
| Location | has many | Alert | 1:N | Location can have many alerts |
| Location | has many | FavoriteLocation | 1:N | Location can be favorited by many users |
| Location | has many | UserAlertRule | 1:N | Location can be monitored by many rules |
| Alert | has many | Notification | 1:N | Alert generates many notifications (fan-out) |

---

## 3. Key Diagram

```
     ┌─────┐
     │ PK  │  = Primary Key
     ├─────┤
     │ FK  │  = Foreign Key
     ├─────┤
     │ UQ  │  = Unique Constraint
     ├─────┤
     │ IDX │  = Indexed Column
     └─────┘
```

## 4. Cardinality Notation

```
    ────┤   = One (|)
    ────┤<  = Many (<)
    ────┤=  = One (required) — at least one
    ────┤o  = One (optional) — zero or one
    ────┤o< = Many (optional) — zero or many
    ────┤=< = Many (required) — at least one
```

---

## 5. Indexed Queries Reference

| Query Pattern | Index Used | Table |
|---------------|------------|-------|
| Login by email | idx_user_email | User |
| User sessions | idx_session_user | Session |
| Refresh token lookup | idx_session_refresh | Session |
| Weather by location and time | idx_weather_location_time | WeatherData |
| Forecast by location | idx_forecast_location_time | Forecast |
| AQI by location and time | idx_aqi_location_time | AQIData |
| Active alerts by location | idx_alert_location | Alert |
| Pending notifications | idx_notif_user_status | Notification |
| Location search by name | idx_location_name | Location |
| User favorites | idx_fav_user | FavoriteLocation |
| Audit trail by user | idx_audit_user | AuditLog |
| Audit trail by time | idx_audit_created | AuditLog |
| User alert rules | idx_alert_rule_user | UserAlertRule |
| Device tokens by user | idx_device_user | DeviceToken |
| API keys by user | idx_apikey_user | ApiKey |

---

*End of ER Diagram*
