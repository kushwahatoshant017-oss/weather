# WeatherSphere — Database Architecture

---

## 1. Conceptual Data Model

```
┌───────────┐     ┌──────────────┐     ┌──────────────┐
│   User    │──────│  UserRole    │──────│    Role      │
└───────────┘     └──────────────┘     └──────────────┘
     │                                        │
     │                                        │
     ▼                                        ▼
┌───────────┐                          ┌──────────────┐
│  Session  │                          │  RolePermission │
└───────────┘                          └──────────────┘
     │                                        │
     │                                        │
     ▼                                        ▼
┌───────────┐                          ┌──────────────┐
│  Favorite │                          │  Permission  │
└───────────┘                          └──────────────┘
     │
     │
     ▼
┌───────────┐     ┌──────────────┐     ┌──────────────┐
│  Location │──────│ WeatherData  │──────│   Forecast   │
└───────────┘     └──────────────┘     └──────────────┘
     │                    │
     │                    │
     ▼                    ▼
┌───────────┐     ┌──────────────┐     ┌──────────────┐
│  AQIData  │     │    Alert     │──────│ Notification │
└───────────┘     └──────────────┘     └──────────────┘
                          │
                          │
                          ▼
                    ┌──────────────┐
                    │  AuditLog    │
                    └──────────────┘
```

---

## 2. Logical Data Model

### Entities and Attributes

#### User
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK, DEFAULT gen_random_uuid() | Primary identifier |
| email | VARCHAR(255) | UNIQUE, NOT NULL | User email |
| password_hash | VARCHAR(255) | NOT NULL | bcrypt hash |
| full_name | VARCHAR(150) | NOT NULL | Display name |
| timezone | VARCHAR(50) | DEFAULT 'UTC' | User timezone |
| preferred_units | ENUM('metric','imperial') | DEFAULT 'metric' | Units preference |
| email_verified | BOOLEAN | DEFAULT FALSE | Email verified flag |
| mfa_enabled | BOOLEAN | DEFAULT FALSE | MFA flag |
| mfa_secret | VARCHAR(100) | NULLABLE | TOTP secret |
| failed_attempts | INT | DEFAULT 0 | Login failures |
| locked_until | TIMESTAMPTZ | NULLABLE | Lockout time |
| status | ENUM('active','suspended','deleted') | DEFAULT 'active' | Account status |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | Creation timestamp |
| updated_at | TIMESTAMPTZ | AUTO-UPDATE | Last update |

#### Role
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Primary identifier |
| name | VARCHAR(50) | UNIQUE, NOT NULL | SUPER_ADMIN, ADMIN, USER |
| description | TEXT | NULLABLE | Role description |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | Creation timestamp |

#### Permission
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Primary identifier |
| resource | VARCHAR(100) | NOT NULL | Resource name (e.g., users, weather) |
| action | VARCHAR(50) | NOT NULL | read, write, delete, admin |
| description | TEXT | NULLABLE | Permission description |

#### RolePermission
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| role_id | UUID | FK → Role.id, PK | Role reference |
| permission_id | UUID | FK → Permission.id, PK | Permission reference |

#### UserRole
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| user_id | UUID | FK → User.id, PK | User reference |
| role_id | UUID | FK → Role.id, PK | Role reference |

#### Session
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Primary identifier |
| user_id | UUID | FK → User.id, NOT NULL | User reference |
| refresh_token | VARCHAR(512) | UNIQUE, NOT NULL | Refresh token hash |
| device_info | JSONB | NULLABLE | User agent, device type |
| ip_address | INET | NULLABLE | Client IP |
| expires_at | TIMESTAMPTZ | NOT NULL | Token expiry |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | Creation timestamp |

#### Location
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Primary identifier |
| name | VARCHAR(255) | NOT NULL | City/location name |
| country | VARCHAR(100) | NOT NULL | Country name |
| country_code | VARCHAR(2) | NOT NULL | ISO 3166-1 alpha-2 |
| state | VARCHAR(100) | NULLABLE | State/region |
| latitude | DECIMAL(9,6) | NOT NULL | Latitude |
| longitude | DECIMAL(9,6) | NOT NULL | Longitude |
| timezone | VARCHAR(50) | NOT NULL | IANA timezone |
| population | INT | NULLABLE | Population (for prioritization) |
| is_active | BOOLEAN | DEFAULT TRUE | Active monitoring flag |

#### FavoriteLocation
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Primary identifier |
| user_id | UUID | FK → User.id, NOT NULL | User reference |
| location_id | UUID | FK → Location.id, NOT NULL | Location reference |
| label | VARCHAR(100) | NULLABLE | Custom label |
| sort_order | INT | DEFAULT 0 | Display order |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | Creation timestamp |

#### WeatherData
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Primary identifier |
| location_id | UUID | FK → Location.id, NOT NULL | Location reference |
| temperature | DECIMAL(5,2) | NOT NULL | Current temp in °C |
| feels_like | DECIMAL(5,2) | NOT NULL | Feels-like temp |
| temp_min | DECIMAL(5,2) | NOT NULL | Daily minimum |
| temp_max | DECIMAL(5,2) | NOT NULL | Daily maximum |
| humidity | INT | NOT NULL | Percentage 0–100 |
| pressure | INT | NOT NULL | hPa |
| sea_level | INT | NULLABLE | Sea level pressure |
| grnd_level | INT | NULLABLE | Ground level pressure |
| wind_speed | DECIMAL(5,2) | NOT NULL | m/s |
| wind_deg | INT | NOT NULL | Wind direction degrees |
| wind_gust | DECIMAL(5,2) | NULLABLE | Wind gust m/s |
| clouds | INT | NOT NULL | Cloudiness % |
| visibility | INT | NOT NULL | Visibility meters |
| uv_index | DECIMAL(3,1) | NULLABLE | UV index 0–11+ |
| dew_point | DECIMAL(5,2) | NULLABLE | Dew point °C |
| condition_code | INT | NOT NULL | Weather condition code |
| condition_main | VARCHAR(100) | NOT NULL | Main condition group |
| condition_desc | VARCHAR(255) | NOT NULL | Condition description |
| condition_icon | VARCHAR(20) | NOT NULL | Icon identifier |
| rain_1h | DECIMAL(5,2) | NULLABLE | Rain volume last hour mm |
| snow_1h | DECIMAL(5,2) | NULLABLE | Snow volume last hour mm |
| recorded_at | TIMESTAMPTZ | NOT NULL | Measurement timestamp |
| ingested_at | TIMESTAMPTZ | DEFAULT NOW() | Ingestion timestamp |
| source | VARCHAR(50) | NOT NULL | Data source name |

#### Forecast
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Primary identifier |
| location_id | UUID | FK → Location.id, NOT NULL | Location reference |
| forecast_time | TIMESTAMPTZ | NOT NULL | Forecast valid time |
| forecast_type | ENUM('hourly','daily') | NOT NULL | Forecast granularity |
| temperature | DECIMAL(5,2) | NOT NULL | Forecast temp °C |
| feels_like | DECIMAL(5,2) | NULLABLE | Feels-like temp |
| temp_min | DECIMAL(5,2) | NULLABLE | Min temp (daily) |
| temp_max | DECIMAL(5,2) | NULLABLE | Max temp (daily) |
| humidity | INT | NOT NULL | Percentage |
| pressure | INT | NOT NULL | hPa |
| wind_speed | DECIMAL(5,2) | NOT NULL | m/s |
| wind_deg | INT | NOT NULL | Degrees |
| clouds | INT | NOT NULL | Cloudiness % |
| visibility | INT | NULLABLE | Visibility m |
| rain_probability | DECIMAL(5,2) | NULLABLE | Precipitation probability % |
| rain_volume | DECIMAL(5,2) | NULLABLE | Rain volume mm |
| snow_probability | DECIMAL(5,2) | NULLABLE | Snow probability % |
| snow_volume | DECIMAL(5,2) | NULLABLE | Snow volume mm |
| condition_code | INT | NOT NULL | Weather code |
| condition_main | VARCHAR(100) | NOT NULL | Main condition |
| condition_desc | VARCHAR(255) | NOT NULL | Description |
| condition_icon | VARCHAR(20) | NOT NULL | Icon |
| uv_index | DECIMAL(3,1) | NULLABLE | UV index |
| generated_at | TIMESTAMPTZ | NOT NULL | Forecast generation time |

#### AQIData
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Primary identifier |
| location_id | UUID | FK → Location.id, NOT NULL | Location reference |
| aqi | INT | NOT NULL | AQI value 0–500 |
| aqi_category | VARCHAR(50) | NOT NULL | Good, Moderate, Unhealthy, etc. |
| dominant_pollutant | VARCHAR(10) | NOT NULL | pm2_5, pm10, o3, no2, so2, co |
| pm2_5 | DECIMAL(8,2) | NULLABLE | µg/m³ |
| pm10 | DECIMAL(8,2) | NULLABLE | µg/m³ |
| o3 | DECIMAL(8,2) | NULLABLE | µg/m³ |
| no2 | DECIMAL(8,2) | NULLABLE | µg/m³ |
| so2 | DECIMAL(8,2) | NULLABLE | µg/m³ |
| co | DECIMAL(8,2) | NULLABLE | µg/m³ |
| recorded_at | TIMESTAMPTZ | NOT NULL | Measurement time |
| ingested_at | TIMESTAMPTZ | DEFAULT NOW() | Ingestion time |

#### Alert
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Primary identifier |
| location_id | UUID | FK → Location.id, NOT NULL | Location reference |
| alert_type | VARCHAR(50) | NOT NULL | hurricane, tornado, flood, etc. |
| severity | ENUM('minor','moderate','severe','extreme') | NOT NULL | Alert severity |
| title | VARCHAR(255) | NOT NULL | Alert title |
| description | TEXT | NOT NULL | Detailed description |
| instructions | TEXT | NULLABLE | Safety instructions |
| start_time | TIMESTAMPTZ | NOT NULL | Alert start |
| end_time | TIMESTAMPTZ | NULLABLE | Alert end |
| source | VARCHAR(100) | NOT NULL | Issuing authority |
| is_government_issued | BOOLEAN | DEFAULT FALSE | Official alert flag |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | Creation timestamp |

#### UserAlertRule
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Primary identifier |
| user_id | UUID | FK → User.id, NOT NULL | User reference |
| location_id | UUID | FK → Location.id, NOT NULL | Location reference |
| metric | VARCHAR(50) | NOT NULL | temperature, wind_speed, rain, aqi |
| operator | ENUM('gt','lt','gte','lte','eq') | NOT NULL | Comparison operator |
| threshold | DECIMAL(10,2) | NOT NULL | Threshold value |
| is_active | BOOLEAN | DEFAULT TRUE | Enable/disable |
| quiet_hours_start | TIME | NULLABLE | Quiet hours start |
| quiet_hours_end | TIME | NULLABLE | Quiet hours end |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | Creation timestamp |

#### Notification
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Primary identifier |
| user_id | UUID | FK → User.id, NOT NULL | User reference |
| alert_id | UUID | FK → Alert.id, NULLABLE | Related alert |
| title | VARCHAR(255) | NOT NULL | Notification title |
| body | TEXT | NOT NULL | Notification body |
| channel | ENUM('push','email','sms','in_app') | NOT NULL | Delivery channel |
| status | ENUM('pending','sent','delivered','failed','read') | DEFAULT 'pending' | Delivery status |
| sent_at | TIMESTAMPTZ | NULLABLE | Sent timestamp |
| delivered_at | TIMESTAMPTZ | NULLABLE | Delivered timestamp |
| read_at | TIMESTAMPTZ | NULLABLE | Read timestamp |
| error_message | TEXT | NULLABLE | Failure reason |

#### AuditLog
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Primary identifier |
| user_id | UUID | FK → User.id, NULLABLE | Actor user |
| action | VARCHAR(100) | NOT NULL | Action performed |
| resource_type | VARCHAR(50) | NOT NULL | Resource type |
| resource_id | UUID | NULLABLE | Resource identifier |
| details | JSONB | NULLABLE | Action details |
| ip_address | INET | NULLABLE | Client IP |
| user_agent | TEXT | NULLABLE | User agent |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | Action timestamp |

---

## 3. Physical Data Model

### Indexing Strategy

| Table | Index Name | Columns | Type | Purpose |
|-------|------------|---------|------|---------|
| User | idx_user_email | email | UNIQUE | Fast login lookup |
| User | idx_user_status | status | BTREE | Status filtering |
| Session | idx_session_user | user_id | BTREE | User sessions query |
| Session | idx_session_refresh | refresh_token | UNIQUE | Token lookup |
| Location | idx_location_coords | latitude, longitude | BTREE | Spatial queries |
| Location | idx_location_name | name, country | BTREE | Search optimization |
| FavoriteLocation | idx_fav_user | user_id | BTREE | User favorites |
| FavoriteLocation | idx_fav_user_location | user_id, location_id | UNIQUE | Prevent duplicates |
| WeatherData | idx_weather_location_time | location_id, recorded_at | BTREE | Time-series queries |
| WeatherData | idx_weather_recorded | recorded_at | BTREE | Data pruning |
| Forecast | idx_forecast_location_time | location_id, forecast_time | BTREE | Forecast queries |
| Forecast | idx_forecast_type_time | forecast_type, forecast_time | BTREE | Type-based queries |
| AQIData | idx_aqi_location_time | location_id, recorded_at | BTREE | AQI time queries |
| Alert | idx_alert_location | location_id | BTREE | Location alerts |
| Alert | idx_alert_severity_time | severity, start_time | BTREE | Active alerts |
| Notification | idx_notif_user_status | user_id, status | BTREE | Pending notifications |
| AuditLog | idx_audit_user | user_id | BTREE | User audit trail |
| AuditLog | idx_audit_created | created_at | BTREE | Time-range queries |

### Partitioning Strategy

| Table | Strategy | Partition Key | Partitions | Retention |
|-------|----------|---------------|------------|-----------|
| WeatherData | LIST (by month) | recorded_at (month) | Monthly | 3 months hot, archive to S3 |
| Forecast | LIST (by month) | forecast_time (month) | Monthly | 1 month hot, archive |
| AQIData | LIST (by month) | recorded_at (month) | Monthly | 3 months hot |
| AuditLog | LIST (by month) | created_at (month) | Monthly | 12 months hot, then archive |
| Notification | LIST (by month) | created_at (month) | Monthly | 3 months hot |

### Archiving Strategy

```
┌────────────────────────────────────────────────────────────┐
│                    Data Lifecycle                            │
├──────────┬───────────┬──────────┬──────────┬───────────────┤
│   HOT    │   WARM    │  COLD    │  GLACIER │   DELETE       │
│ (PG/Redis)│  (PG)     │  (S3 IA) │ (S3 Gl.) │               │
├──────────┼───────────┼──────────┼──────────┼───────────────┤
│ 0-7 days  │ 8-90 days │ 91-365d  │ 1-7 yrs  │ > 7 years     │
└──────────┴───────────┴──────────┴──────────┴───────────────┘
```

### Sharding Strategy (Redis)

- **Redis Cluster**: 6 nodes (3 master, 3 replica)
- **Sharding**: Hash slots (CRC16), 16384 slots
- **Key patterns**:
  - `weather:{location_id}` — TTL 600s
  - `forecast:{location_id}:daily` — TTL 1800s
  - `forecast:{location_id}:hourly` — TTL 1800s
  - `aqi:{location_id}` — TTL 1200s
  - `session:{user_id}` — TTL matches refresh token expiry
  - `rate_limit:{api_key}:{endpoint}` — sliding window

---

## 4. Relationships & Cardinality

| From | To | Cardinality | Description |
|------|----|-------------|-------------|
| User | Session | 1:N | One user can have multiple active sessions |
| User | FavoriteLocation | 1:N | One user can save up to 10 favorites |
| User | Notification | 1:N | One user can receive many notifications |
| User | UserAlertRule | 1:N | One user can create up to 10 alert rules |
| User | AuditLog | 1:N | One user generates many audit entries |
| User | UserRole | 1:N | One user can have multiple roles |
| Role | UserRole | 1:N | One role can be assigned to many users |
| Role | RolePermission | 1:N | One role can have many permissions |
| Permission | RolePermission | 1:N | One permission can belong to many roles |
| Location | WeatherData | 1:N | One location has many weather data points |
| Location | Forecast | 1:N | One location has many forecast entries |
| Location | AQIData | 1:N | One location has many AQI readings |
| Location | Alert | 1:N | One location can have many alerts |
| Location | FavoriteLocation | 1:N | One location can be favorited by many users |
| Alert | Notification | 1:N | One alert can generate many notifications |

---

## 5. ER Diagram (Text Representation)

```
  ┌──────────────────────┐              ┌──────────────────────┐
  │        User          │              │        Role          │
  ├──────────────────────┤              ├──────────────────────┤
  │ PK  id: UUID         │              │ PK  id: UUID         │
  │     email: VARCHAR   │──┐           │     name: VARCHAR    │
  │     password_hash    │  │           │     description      │
  │     full_name        │  │           └──────────┬───────────┘
  │     timezone         │  │                      │
  │     preferred_units  │  │                      │
  │     email_verified   │  │            ┌──────────┴───────────┐
  │     mfa_enabled      │  │            │    RolePermission    │
  │     mfa_secret       │  │            ├──────────────────────┤
  │     failed_attempts  │  │            │ PK  role_id: UUID    │
  │     locked_until     │  │            │ PK  permission_id    │
  │     status           │  │            └──────────┬───────────┘
  │     created_at       │  │                       │
  │     updated_at       │  │              ┌────────┴────────┐
  └──────────┬───────────┘  │              │   Permission    │
             │              │              ├─────────────────┤
             │              │              │ PK  id: UUID    │
  ┌──────────┴───────────┐  │              │     resource    │
  │       Session         │  │              │     action      │
  ├──────────────────────┤  │              └─────────────────┘
  │ PK  id: UUID         │  │
  │ FK  user_id: UUID    │  │
  │     refresh_token    │  │     ┌──────────────────────┐
  │     device_info      │  │     │      UserRole        │
  │     ip_address       │  │     ├──────────────────────┤
  │     expires_at       │  │     │ FK  user_id: UUID    │
  └──────────────────────┘  └─────│ FK  role_id: UUID    │
                                  └──────────────────────┘
  ┌──────────────────────┐
  │      Location        │
  ├──────────────────────┤
  │ PK  id: UUID         │
  │     name: VARCHAR    │
  │     country: VARCHAR │
  │     latitude         │
  │     longitude        │
  │     timezone         │
  └──────┬───────┬───────┘
         │       │
         │       │
  ┌──────┴┐ ┌─────┴──────────┐     ┌──────────────────┐
  │Weather│ │   Favorite     │     │     UserAlert    │
  │ Data  │ │   Location     │     │      Rule        │
  ├───────┤ ├────────────────┤     ├──────────────────┤
  │PK  id │ │PK  id          │     │PK  id            │
  │FK loc │ │FK user_id      │     │FK user_id        │
  │temp   │ │FK location_id  │     │FK location_id    │
  │humid  │ │label           │     │metric            │
  │wind   │ │sort_order      │     │operator          │
  │record-│ └────────────────┘     │threshold         │
  │ed_at  │                        │is_active         │
  └───────┘                        └──────────────────┘
         │
  ┌──────┴──────────┐     ┌──────────────────┐
  │    Forecast     │     │     AQIData      │
  ├─────────────────┤     ├──────────────────┤
  │PK  id           │     │PK  id            │
  │FK location_id   │     │FK location_id    │
  │forecast_time    │     │aqi               │
  │forecast_type    │     │pm2_5, pm10       │
  │temperature      │     │o3, no2, so2, co  │
  │rain_probability │     │recorded_at       │
  └─────────────────┘     └──────────────────┘
         │
  ┌──────┴──────────┐     ┌──────────────────┐
  │     Alert       │     │   Notification   │
  ├─────────────────┤     ├──────────────────┤
  │PK  id           │     │PK  id            │
  │FK location_id   │     │FK user_id        │
  │alert_type       │     │FK alert_id       │
  │severity         │     │title             │
  │title            │     │body              │
  │start_time       │     │channel           │
  │end_time         │     │status            │
  └─────────────────┘     └──────────────────┘

  ┌──────────────────────┐
  │      AuditLog        │
  ├──────────────────────┤
  │ PK  id: UUID         │
  │ FK  user_id: UUID    │
  │     action           │
  │     resource_type    │
  │     resource_id      │
  │     details: JSONB   │
  │     created_at       │
  └──────────────────────┘
```

---

## 6. Constraints Summary

| Constraint Type | Details |
|----------------|---------|
| Primary Keys | All tables use UUID v4 to prevent enumeration attacks |
| Foreign Keys | All FK relationships enforce referential integrity (ON DELETE CASCADE/SET NULL) |
| Unique Constraints | email (User), refresh_token (Session), role_name (Role), (user_id + location_id) for FavoriteLocation |
| Check Constraints | aqi BETWEEN 0 AND 500, humidity BETWEEN 0 AND 100, wind_deg BETWEEN 0 AND 360 |
| NOT NULL | All critical fields enforce NOT NULL |
| Default Values | created_at defaults to NOW(), status defaults to 'active' |

---

## 7. Database Configuration

### PostgreSQL Configuration

| Parameter | Value | Rationale |
|-----------|-------|-----------|
| Instance Type | db.r6g.xlarge (Primary), db.r6g.large (Read replicas) | Memory-optimized for analytics |
| Storage | 500 GB GP3 (auto-scaling) | Weather data growth |
| max_connections | 500 | Connection pooling |
| shared_buffers | 25% of RAM | Standard PG tuning |
| effective_cache_size | 75% of RAM | Query optimization |
| work_mem | 64 MB | Per-operation sort memory |
| maintenance_work_mem | 256 MB | Vacuum operations |
| wal_level | replica | Streaming replication |
| max_replication_slots | 5 | Read replicas |
| max_wal_senders | 5 | WAL streaming |

### Redis Configuration

| Parameter | Value |
|-----------|-------|
| Instance Type | cache.r6g.large (cluster mode) |
| Shards | 3 (with 1 replica each) |
| Maxmemory Policy | allkeys-lru |
| Timeout | 300s |
| Databases | 16 (separate by purpose) |

---

*End of Database Architecture*
