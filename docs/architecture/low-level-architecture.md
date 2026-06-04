# WeatherSphere — Low-Level Architecture

---

## Version History

| Version | Date       | Author          | Changes                         |
|---------|------------|-----------------|----------------------------------|
| 1.0     | 2026-06-03 | Architecture Team | Initial release                 |

---

## 1. Class Diagrams

### 1.1 Auth Service

```
┌────────────────────────────────────────────────────────────┐
│                     AuthController                           │
├────────────────────────────────────────────────────────────┤
│ + register(dto: RegisterDto): Promise<AuthResponse>         │
│ + login(dto: LoginDto): Promise<AuthResponse>               │
│ + refreshToken(token: string): Promise<AuthResponse>        │
│ + logout(userId: string): Promise<void>                     │
│ + setupMfa(userId: string): Promise<MfaSetupResponse>       │
│ + verifyMfa(userId: string, code: string): Promise<boolean> │
│ + requestPasswordReset(email: string): Promise<void>        │
│ + resetPassword(token: string, password: string): Promise<void> │
│ + verifyEmail(token: string): Promise<void>                 │
└──────────────────────────┬─────────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────────┐
│                     AuthService                              │
├────────────────────────────────────────────────────────────┤
│ - userRepository: IUserRepository                            │
│ - sessionRepository: ISessionRepository                      │
│ - tokenProvider: ITokenProvider                               │
│ - passwordHasher: IPasswordHasher                             │
│ - mfaProvider: IMfaProvider                                   │
│ - emailService: IEmailService                                 │
│ - rateLimiter: IRateLimiter                                   │
├────────────────────────────────────────────────────────────┤
│ + register(dto): Promise<AuthResponse>                       │
│ + login(dto): Promise<AuthResponse>                          │
│ + refreshToken(token): Promise<AuthResponse>                 │
│ + logout(userId): Promise<void>                              │
│ + setupMfa(userId): Promise<MfaSetupResponse>                │
│ + verifyMfa(userId, code): Promise<boolean>                  │
│ + requestPasswordReset(email): Promise<void>                 │
│ + resetPassword(token, password): Promise<void>              │
│ + verifyEmail(token): Promise<void>                          │
│ - validateCredentials(email, password): Promise<User>        │
│ - generateTokens(user): Promise<AuthResponse>                │
│ - revokeTokens(userId): Promise<void>                        │
└──────────────────────────┬─────────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────────┐
│                   TokenProvider                              │
├────────────────────────────────────────────────────────────┤
│ - accessTokenSecret: string                                  │
│ - refreshTokenSecret: string                                 │
│ - accessTokenExpiry: number                                  │
│ - refreshTokenExpiry: number                                 │
├────────────────────────────────────────────────────────────┤
│ + generateAccessToken(user: User): string                    │
│ + generateRefreshToken(user: User): string                   │
│ + verifyAccessToken(token: string): TokenPayload             │
│ + verifyRefreshToken(token: string): TokenPayload            │
│ + decodeToken(token: string): TokenPayload                   │
│ + isTokenExpired(token: string): boolean                     │
└────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────┐
│                     AuthMiddleware                           │
├────────────────────────────────────────────────────────────┤
│ - tokenProvider: ITokenProvider                              │
│ - sessionRepository: ISessionRepository                      │
├────────────────────────────────────────────────────────────┤
│ + authenticate(req, res, next): Promise<void>                │
│ + requireRole(...roles: Role[]): Middleware                  │
│ + optionalAuth(req, res, next): Promise<void>                │
│ + rateLimit(tier: RateLimitTier): Middleware                 │
└────────────────────────────────────────────────────────────┘
```

### 1.2 Weather Service

```
┌────────────────────────────────────────────────────────────────────┐
│                      WeatherController                                │
├────────────────────────────────────────────────────────────────────┤
│ + getCurrentWeather(req: WeatherRequest): Promise<WeatherResponse>   │
│ + getWeatherSummary(req: SummaryRequest): Promise<SummaryResponse>   │
└──────────────────────────────┬─────────────────────────────────────┘
                               │
                               ▼
┌────────────────────────────────────────────────────────────────────┐
│                      WeatherService                                   │
├────────────────────────────────────────────────────────────────────┤
│ - weatherRepository: IWeatherRepository                              │
│ - cacheService: ICacheService                                        │
│ - dataSourceAdapters: DataSourceAdapter[]                             │
│ - dataNormalizer: DataNormalizer                                      │
│ - circuitBreaker: CircuitBreaker                                      │
│ - metricsCollector: IMetricsCollector                                 │
├────────────────────────────────────────────────────────────────────┤
│ + getCurrentWeather(location: LocationCoords): Promise<WeatherData>   │
│ + getWeatherSummary(location: LocationCoords): Promise<WeatherSummary>│
│ + refreshWeatherData(locationId: string): Promise<void>               │
│ - fetchFromSource(location): Promise<RawWeatherData>                  │
│ - normalizeData(raw: RawWeatherData): Promise<WeatherData>            │
│ - cacheResult(locationId: string, data: WeatherData): Promise<void>   │
│ - getCachedOrFetch(location): Promise<WeatherData>                    │
└──────────────────────────────┬─────────────────────────────────────┘
                               │
                               ▼
┌────────────────────────────────────────────────────────────────────┐
│                    DataSourceAdapter (Interface)                      │
├────────────────────────────────────────────────────────────────────┤
│ + sourceName: string                                                  │
│ + priority: number                                                    │
│ + fetchCurrentWeather(lat, lon): Promise<RawWeatherData>              │
│ + isAvailable(): Promise<boolean>                                     │
│ + healthCheck(): Promise<HealthStatus>                                │
└────────────────────────────────────────────────────────────────────┘
          ▲                          ▲                          ▲
          │                          │                          │
┌─────────┴──────────┐   ┌──────────┴─────────┐   ┌──────────┴─────────┐
│ OpenWeatherAdapter │   │ WeatherApiAdapter   │   │    NoaaAdapter     │
├────────────────────┤   ├─────────────────────┤   ├────────────────────┤
│ - apiKey: string   │   │ - apiKey: string    │   │ - apiKey: string   │
│ - baseUrl: string  │   │ - baseUrl: string   │   │ - baseUrl: string  │
│ - timeout: number  │   │ - timeout: number   │   │ - timeout: number  │
├────────────────────┤   ├─────────────────────┤   ├────────────────────┤
│ + fetchCurrent     │   │ + fetchCurrent      │   │ + fetchCurrent     │
│ + isAvailable      │   │ + isAvailable       │   │ + isAvailable      │
│ + healthCheck      │   │ + healthCheck       │   │ + healthCheck      │
└────────────────────┘   └─────────────────────┘   └────────────────────┘

┌────────────────────────────────────────────────────────────────────┐
│                    CircuitBreaker                                      │
├────────────────────────────────────────────────────────────────────┤
│ - state: CircuitState { CLOSED, OPEN, HALF_OPEN }                     │
│ - failureCount: number                                                │
│ - failureThreshold: number                                            │
│ - successThreshold: number                                            │
│ - timeout: number (ms)                                                │
│ - lastFailureTime: number                                             │
├────────────────────────────────────────────────────────────────────┤
│ + call<T>(fn: () => Promise<T>, fallback: () => T): Promise<T>        │
│ + recordSuccess(): void                                               │
│ + recordFailure(): void                                               │
│ + getState(): CircuitState                                            │
│ + reset(): void                                                       │
│ - isOpen(): boolean                                                   │
│ - isHalfOpen(): boolean                                               │
│ - transitionToOpen(): void                                            │
│ - transitionToHalfOpen(): void                                        │
└────────────────────────────────────────────────────────────────────┘
```

### 1.3 Notification Service

```
┌────────────────────────────────────────────────────────────────────┐
│                   NotificationService                                 │
├────────────────────────────────────────────────────────────────────┤
│ - notificationRepository: INotificationRepository                     │
│ - pushProviders: IPushProvider[]                                      │
│ - emailProvider: IEmailProvider                                       │
│ - smsProvider: ISmsProvider                                           │
│ - messageQueue: IMessageQueue                                         │
│ - deviceRepository: IDeviceRepository                                 │
├────────────────────────────────────────────────────────────────────┤
│ + sendNotification(userId, alertId, channels): Promise<void>          │
│ + sendBulkNotifications(userIds, alert): Promise<void>                │
│ + registerDevice(userId, token, platform): Promise<void>              │
│ + unregisterDevice(deviceId): Promise<void>                           │
│ + getNotifications(userId, page, limit): Promise<PaginatedResult>     │
│ + markAsRead(notificationId): Promise<void>                           │
│ + markAllAsRead(userId): Promise<void>                                │
│ - processNotificationQueue(): Promise<void>                           │
│ - sendPush(notification, device): Promise<DeliveryResult>             │
│ - sendEmail(notification, user): Promise<DeliveryResult>              │
│ - sendSms(notification, phone): Promise<DeliveryResult>               │
│ - retryFailed(delivery: FailedDelivery): Promise<void>                │
└────────────────────────────────────────────────────────────────────┘
```

---

## 2. Sequence Diagrams

### 2.1 User Registration Flow

```
User                    Frontend                 AuthController          AuthService           UserRepo           EmailService
 │                        │                          │                      │                    │                  │
 │  Submit Registration   │                          │                      │                    │                  │
 │───────────────────────>│                          │                      │                    │                  │
 │                        │  POST /auth/register     │                      │                    │                  │
 │                        │─────────────────────────>│                      │                    │                  │
 │                        │                          │  register(dto)       │                    │                  │
 │                        │                          │─────────────────────>│                    │                  │
 │                        │                          │                      │ validate dto        │                  │
 │                        │                          │                      │ hash password       │                  │
 │                        │                          │                      │ (bcrypt cost 12)    │                  │
 │                        │                          │                      │─────────────────────│                  │
 │                        │                          │                      │ create(user)        │                  │
 │                        │                          │                      │────────────────────>│                  │
 │                        │                          │                      │  UserCreated        │                  │
 │                        │                          │                      │<────────────────────│                  │
 │                        │                          │                      │                     │                  │
 │                        │                          │                      │ sendVerification    │                  │
 │                        │                          │                      │──────────────────────────────────────>│
 │                        │                          │                      │                     │                  │
 │                        │                          │  AuthResponse        │                     │                  │
 │                        │                          │<─────────────────────│                     │                  │
 │                        │  201 Created             │                      │                     │                  │
 │                        │<─────────────────────────│                      │                     │                  │
 │  Show Success          │                          │                      │                     │                  │
 │<───────────────────────│                          │                      │                     │                  │
```

### 2.2 Weather Data Request Flow

```
User                    Frontend                  WeatherController       WeatherService        Cache          DataSource        WeatherRepo
 │                        │                            │                      │                  │              │                  │
 │  Request Weather       │                            │                      │                  │              │                  │
 │───────────────────────>│                            │                      │                  │              │                  │
 │                        │  GET /weather/current      │                      │                  │              │                  │
 │                        │───────────────────────────>│                      │                  │              │                  │
 │                        │                            │  getCurrentWeather   │                  │              │                  │
 │                        │                            │─────────────────────>│                  │              │                  │
 │                        │                            │                      │  get(cacheKey)   │              │                  │
 │                        │                            │                      │─────────────────>│              │                  │
 │                        │                            │                      │                  │              │                  │
 │                        │                            │                      │  [CACHE MISS]    │              │                  │
 │                        │                            │                      │<─────────────────│              │                  │
 │                        │                            │                      │                  │              │                  │
 │                        │                            │                      │  fetchFromSource  │              │                  │
 │                        │                            │                      │───────────────────────────────>│                  │
 │                        │                            │                      │                  │              │                  │
 │                        │                            │                      │  RawWeatherData   │              │                  │
 │                        │                            │                      │<───────────────────────────────│                  │
 │                        │                            │                      │                  │              │                  │
 │                        │                            │                      │  normalizeData()  │              │                  │
 │                        │                            │                      │  store(repo)      │              │                  │
 │                        │                            │                      │────────────────────────────────────────────────>│
 │                        │                            │                      │                  │              │                  │
 │                        │                            │                      │  set(cacheKey)    │              │                  │
 │                        │                            │                      │─────────────────>│              │                  │
 │                        │                            │                      │                  │              │                  │
 │                        │                            │  WeatherResponse    │                  │              │                  │
 │                        │                            │<─────────────────────│                  │              │                  │
 │                        │  200 OK                    │                      │                  │              │                  │
 │                        │<───────────────────────────│                      │                  │              │                  │
 │  Render Weather        │                            │                      │                  │              │                  │
 │<───────────────────────│                            │                      │                  │              │                  │
```

### 2.3 Alert Evaluation Flow

```
ExternalSource            AlertIngestionService      ThresholdEngine       AlertRepo          NotificationService     User
 │                              │                        │                    │                     │                │
 │  Severe Weather Alert        │                        │                    │                     │                │
 │─────────────────────────────>│                        │                    │                     │                │
 │                              │  parseAlert()          │                    │                     │                │
 │                              │  normalize()           │                    │                     │                │
 │                              │                        │                    │                     │                │
 │                              │  evaluateThresholds()  │                    │                     │                │
 │                              │──────────────────────>│                    │                     │                │
 │                              │                        │                    │                     │                │
 │                              │                        │  getAffectedUsers() │                     │                │
 │                              │                        │───────────────────>│                     │                │
 │                              │                        │                    │                     │                │
 │                              │                        │  MatchedRules[]     │                     │                │
 │                              │                        │<───────────────────│                     │                │
 │                              │                        │                    │                     │                │
 │                              │  AlertMatchResult      │                    │                     │                │
 │                              │<──────────────────────│                    │                     │                │
 │                              │                        │                    │                     │                │
 │                              │  persistAlert()        │                    │                     │                │
 │                              │───────────────────────────────────────────>│                     │                │
 │                              │                        │                    │                     │                │
 │                              │  dispatchNotification()│                    │                     │                │
 │                              │─────────────────────────────────────────────────────────────────>│                │
 │                              │                        │                    │                     │                │
 │                              │                        │                    │                ┌────> Push (FCM)   │
 │                              │                        │                    │                │────> Email (SES)  │
 │                              │                        │                    │                │────> SMS (SNS)    │
 │                              │                        │                    │                │                  │
 │                              │                        │                    │                │    Notification   │
 │                              │                        │                    │                │<─────────────────│
 │                              │                        │                    │                │                  │
 │                              │  DeliveryConfirmation  │                    │                     │                │
 │                              │<─────────────────────────────────────────────────────────────────│                │
```

---

## 3. Module Architecture

### 3.1 Directory Structure

```
src/
├── server.ts                         # Service entry point
├── app.ts                            # Express app setup
│
├── config/
│   ├── index.ts                      # Central config loader
│   ├── database.config.ts            # Database connection config
│   ├── redis.config.ts               # Redis connection config
│   ├── auth.config.ts                # JWT, OAuth config
│   └── weather.config.ts             # Weather provider config
│
├── controllers/                      # Route handlers
│   ├── auth.controller.ts
│   ├── user.controller.ts
│   ├── weather.controller.ts
│   ├── forecast.controller.ts
│   ├── aqi.controller.ts
│   ├── alert.controller.ts
│   ├── notification.controller.ts
│   ├── location.controller.ts
│   └── admin.controller.ts
│
├── services/                         # Business logic
│   ├── auth/
│   │   ├── auth.service.ts
│   │   ├── token.provider.ts
│   │   ├── mfa.provider.ts
│   │   └── password.service.ts
│   ├── user/
│   │   ├── user.service.ts
│   │   ├── favorite.service.ts
│   │   └── preference.service.ts
│   ├── weather/
│   │   ├── weather.service.ts
│   │   ├── data.normalizer.ts
│   │   ├── adapters/
│   │   │   ├── openweather.adapter.ts
│   │   │   ├── weatherapi.adapter.ts
│   │   │   └── noaa.adapter.ts
│   │   └── circuit.breaker.ts
│   ├── forecast/
│   │   ├── forecast.service.ts
│   │   └── forecast.cache.ts
│   ├── aqi/
│   │   ├── aqi.service.ts
│   │   └── health.recommendation.ts
│   ├── alert/
│   │   ├── alert.service.ts
│   │   ├── threshold.engine.ts
│   │   └── alert.ingestion.ts
│   ├── notification/
│   │   ├── notification.service.ts
│   │   ├── providers/
│   │   │   ├── fcm.provider.ts
│   │   │   ├── apns.provider.ts
│   │   │   ├── ses.provider.ts
│   │   │   └── sns.provider.ts
│   │   └── device.manager.ts
│   ├── location/
│   │   ├── location.service.ts
│   │   └── geocoding.service.ts
│   ├── analytics/
│   │   ├── analytics.service.ts
│   │   └── metrics.collector.ts
│   └── admin/
│       ├── admin.service.ts
│       └── api.key.service.ts
│
├── repositories/                     # Data access layer
│   ├── implementations/
│   │   ├── prisma.user.repository.ts
│   │   ├── prisma.session.repository.ts
│   │   ├── prisma.weather.repository.ts
│   │   ├── prisma.forecast.repository.ts
│   │   ├── prisma.aqi.repository.ts
│   │   ├── prisma.alert.repository.ts
│   │   ├── prisma.notification.repository.ts
│   │   ├── prisma.location.repository.ts
│   │   └── prisma.audit.repository.ts
│   └── interfaces/
│       ├── iuser.repository.ts
│       ├── iweather.repository.ts
│       └── ...
│
├── middleware/
│   ├── auth.middleware.ts
│   ├── rate.limiter.ts
│   ├── validator.ts
│   ├── error.handler.ts
│   ├── request.logger.ts
│   └── cors.middleware.ts
│
├── dto/                              # Data Transfer Objects
│   ├── auth/
│   │   ├── register.dto.ts
│   │   ├── login.dto.ts
│   │   └── reset.password.dto.ts
│   ├── weather/
│   │   └── weather.request.ts
│   └── ...
│
├── validators/                       # Input validation schemas
│   ├── auth.validator.ts
│   ├── weather.validator.ts
│   └── ...
│
├── utils/
│   ├── logger.ts                     # Winston logger
│   ├── api.response.ts               # Standard API response
│   ├── api.error.ts                  # Error classes
│   ├── pagination.ts                 # Pagination helper
│   ├── encryption.ts                 # Column-level encryption
│   └── async.handler.ts              # Async error wrapper
│
├── types/
│   ├── auth.types.ts
│   ├── weather.types.ts
│   ├── alert.types.ts
│   └── express.d.ts                  # Extended Express Request
│
├── database/
│   ├── prisma.client.ts
│   ├── redis.client.ts
│   └── connection.manager.ts
│
└── routes/
    ├── index.ts                      # Route aggregator
    ├── auth.routes.ts
    ├── user.routes.ts
    ├── weather.routes.ts
    ├── forecast.routes.ts
    ├── aqi.routes.ts
    ├── alert.routes.ts
    ├── notification.routes.ts
    ├── location.routes.ts
    └── admin.routes.ts
```

### 3.2 Interface Contracts

```typescript
// IWeatherRepository
interface IWeatherRepository {
  findByLocationId(locationId: string): Promise<WeatherData | null>;
  findByLocationIdAndTime(
    locationId: string,
    startTime: Date,
    endTime: Date
  ): Promise<WeatherData[]>;
  save(weatherData: WeatherCreateInput): Promise<WeatherData>;
  deleteOlderThan(date: Date): Promise<number>;
}

// IWeatherDataSource
interface IWeatherDataSource {
  readonly sourceName: string;
  readonly priority: number;
  fetchCurrent(lat: number, lon: number): Promise<RawWeatherData>;
  fetchForecast(lat: number, lon: number, days: number): Promise<RawForecastData>;
  isAvailable(): Promise<boolean>;
  healthCheck(): Promise<HealthStatus>;
}

// ICacheService
interface ICacheService {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttlSeconds: number): Promise<void>;
  del(key: string): Promise<void>;
  exists(key: string): Promise<boolean>;
  clearPattern(pattern: string): Promise<void>;
}

// IMessageQueue
interface IMessageQueue {
  publish(topic: string, message: unknown): Promise<void>;
  subscribe(topic: string, handler: (message: unknown) => void): Promise<void>;
  ack(messageId: string): Promise<void>;
  nack(messageId: string): Promise<void>;
}

// IMetricsCollector
interface IMetricsCollector {
  incrementCounter(name: string, tags?: Record<string, string>): void;
  recordHistogram(name: string, value: number, tags?: Record<string, string>): void;
  recordGauge(name: string, value: number, tags?: Record<string, string>): void;
  startTimer(name: string, tags?: Record<string, string>): () => void;
}
```

---

## 4. Component Interaction Details

### 4.1 Dependency Injection Pattern

```typescript
// Container setup (manual DI / tsyringe)
@singleton()
class WeatherService {
  constructor(
    private weatherRepository: IWeatherRepository,
    private cacheService: ICacheService,
    @inject('WeatherDataSource') private dataSources: IWeatherDataSource[],
    private dataNormalizer: DataNormalizer,
    private circuitBreaker: CircuitBreaker,
    private metricsCollector: IMetricsCollector
  ) {}
}

// Container registration
container.registerSingleton<IWeatherRepository>('IWeatherRepository', PrismaWeatherRepository);
container.registerSingleton<ICacheService>('ICacheService', RedisCacheService);
container.register('WeatherDataSource', { useClass: OpenWeatherAdapter }, { multiple: true });
container.register('WeatherDataSource', { useClass: WeatherApiAdapter }, { multiple: true });
```

### 4.2 Rate Limiter Algorithm

```typescript
// Sliding window counter (Redis-based)
class SlidingWindowRateLimiter {
  async checkLimit(key: string, maxRequests: number, windowMs: number): Promise<RateLimitResult> {
    const now = Date.now();
    const windowStart = now - windowMs;
    const pipeline = this.redis.pipeline();

    // Remove old entries outside window
    pipeline.zremrangebyscore(key, 0, windowStart);
    // Count current window entries
    pipeline.zcard(key);
    // Add current request
    pipeline.zadd(key, now.toString(), `${now}-${uuid()}`);
    // Set TTL to expire entire key after window + 1s
    pipeline.expire(key, Math.ceil(windowMs / 1000) + 1);

    const [, countResult] = await pipeline.exec();
    const currentCount = countResult[1] as number;

    return {
      allowed: currentCount <= maxRequests,
      remaining: Math.max(0, maxRequests - currentCount),
      reset: Math.ceil((now + windowMs) / 1000),
      limit: maxRequests,
    };
  }
}
```

### 4.3 Cache-Aside Pattern

```typescript
class WeatherService {
  async getCurrentWeather(location: LocationCoords): Promise<WeatherData> {
    const cacheKey = `weather:${this.buildLocationKey(location)}`;

    // Try cache first
    const cached = await this.cacheService.get<WeatherData>(cacheKey);
    if (cached && !this.isStale(cached)) {
      this.metricsCollector.incrementCounter('weather.cache.hit');
      return cached;
    }

    this.metricsCollector.incrementCounter('weather.cache.miss');

    // Cache miss or stale — fetch from source
    const rawData = await this.circuitBreaker.call(
      () => this.fetchFromSources(location),
      () => cached ?? null  // fallback to stale cache
    );

    if (!rawData) {
      throw new ServiceUnavailableError('Weather data unavailable');
    }

    // Normalize and persist
    const normalized = this.dataNormalizer.normalize(rawData, location);
    await this.weatherRepository.save(normalized);

    // Update cache
    await this.cacheService.set(cacheKey, normalized, 600); // 10 min TTL

    return normalized;
  }

  private async fetchFromSources(location: LocationCoords): Promise<RawWeatherData | null> {
    const sortedSources = [...this.dataSources].sort((a, b) => a.priority - b.priority);

    for (const source of sortedSources) {
      try {
        if (await source.isAvailable()) {
          return await source.fetchCurrent(location.lat, location.lon);
        }
      } catch (error) {
        this.logger.warn(`Source ${source.sourceName} failed`, { error });
        continue;
      }
    }
    return null;
  }
}
```

---

## 5. State Machines

### 5.1 User Account State

```
                  ┌─────────────────────────────────────┐
                  │          UNVERIFIED                   │
                  │  (email_verified = false)             │
                  └──────────────┬──────────────────────┘
                                 │ verify email
                                 ▼
                  ┌─────────────────────────────────────┐
                  │            ACTIVE                     │
                  │  (status = 'active')                  │
                  └──────────────┬──────────────────────┘
                    ┌────────────┴────────────┐
                    ▼                         ▼
        ┌────────────────────┐    ┌────────────────────┐
        │     SUSPENDED      │    │     LOCKED          │
        │ (admin action)     │    │ (5 failed attempts) │
        └────────┬───────────┘    └─────────┬──────────┘
                 │                           │
                 └──────────┬───────────────┘
                            │ reactivate / unlock
                            ▼
                  ┌─────────────────────────────────────┐
                  │            ACTIVE                     │
                  └─────────────────────────────────────┘

                  ┌─────────────────────────────────────┐
                  │            DELETED                    │
                  │  (anonymized after 30 days)           │
                  └─────────────────────────────────────┘
```

### 5.2 Circuit Breaker States

```
          ┌──────────┐
          │  CLOSED  │  Normal operation, requests pass through
          └────┬─────┘
               │ failures > threshold
               ▼
          ┌──────────┐
          │   OPEN   │  Requests fail immediately, timer starts
          └────┬─────┘
               │ timeout expires
               ▼
          ┌──────────┐
          │ HALF_OPEN│  Limited requests allowed for testing
          └────┬─────┘
        ┌──────┴──────┐
        ▼              ▼
   ┌─────────┐   ┌──────────┐
   │ CLOSED  │   │   OPEN   │
   │ (success│   │ (failure │
   │  >=threshold│  > 0)   │
   └─────────┘   └──────────┘
```

---

## 6. Error Handling Strategy

### 6.1 Custom Error Classes

```typescript
abstract class AppError extends Error {
  abstract statusCode: number;
  abstract errorCode: string;
  constructor(message: string) { super(message); }
}

class ValidationError extends AppError {
  statusCode = 400;
  errorCode = 'VALIDATION_ERROR';
  constructor(message: string, public details?: ValidationDetail[]) { super(message); }
}

class AuthenticationError extends AppError {
  statusCode = 401;
  errorCode = 'AUTH_INVALID_CREDENTIALS';
}

class ForbiddenError extends AppError {
  statusCode = 403;
  errorCode = 'FORBIDDEN';
}

class NotFoundError extends AppError {
  statusCode = 404;
  errorCode = 'NOT_FOUND';
}

class ConflictError extends AppError {
  statusCode = 409;
  errorCode = 'CONFLICT';
}

class RateLimitError extends AppError {
  statusCode = 429;
  errorCode = 'RATE_LIMITED';
  constructor(public retryAfter: number) { super('Too many requests'); }
}

class ServiceUnavailableError extends AppError {
  statusCode = 503;
  errorCode = 'SERVICE_UNAVAILABLE';
}
```

### 6.2 Global Error Handler Middleware

```typescript
function errorHandler(err: Error, req: Request, res: Response, next: NextFunction): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: {
        code: err.errorCode,
        message: err.message,
        details: err instanceof ValidationError ? err.details : undefined,
        request_id: req.id,
        timestamp: new Date().toISOString(),
      },
    });
    return;
  }

  // Unknown errors — log and return generic 500
  logger.error('Unhandled error', {
    error: err.message,
    stack: err.stack,
    request_id: req.id,
    path: req.path,
    method: req.method,
  });

  res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred',
      request_id: req.id,
      timestamp: new Date().toISOString(),
    },
  });
}
```

---

*End of Low-Level Architecture*
