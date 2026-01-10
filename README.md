# Restaurant Reservation API

A production-ready REST API for restaurant table reservations built with Node.js, Express, TypeScript, PostgreSQL, and Redis.

## Table of Contents
- [Quick Start](#quick-start)
- [API Documentation](#api-documentation)
- [API Endpoints](#api-endpoints)
- [Request/Response Examples](#requestresponse-examples)
- [Design Decisions](#design-decisions)
- [Known Limitations](#known-limitations)
- [Future Improvements](#future-improvements)
- [Running Tests](#running-tests)
- [Scaling Considerations](#scaling-considerations)

## Quick Start

### Docker (Recommended)
```bash
docker-compose up --build
```
API available at `http://localhost:3000`

### Local Development
```bash
# Install dependencies
npm install

# Set environment variables (copy .env.example or create .env)
DATABASE_URL=postgres://user:password@localhost:5432/reservations
REDIS_URL=redis://localhost:6379
PORT=3000

# Run database and Redis
docker-compose up db redis -d

# Start development server
npm run dev
```

## API Documentation

Interactive Swagger UI documentation is available at:

**http://localhost:3000/api/docs**

The API documentation is auto-generated using [TSOA](https://tsoa-community.github.io/docs/) from TypeScript controller decorators. This approach was chosen because:

1. **Type Safety**: Documentation is generated directly from TypeScript types, ensuring the docs always match the actual API contract
2. **Single Source of Truth**: No need to maintain separate OpenAPI/Swagger files that can drift from implementation
3. **Developer Experience**: Decorators on controllers make it clear what each endpoint expects and returns
4. **OpenAPI 3.0 Compliant**: Generated spec can be used with any OpenAPI-compatible tooling

To regenerate documentation after controller changes:
```bash
npm run swagger
```

## API Endpoints

### Restaurants
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/restaurants` | Create a new restaurant |
| GET | `/api/restaurants/:id` | Get restaurant details with tables |

### Tables
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/restaurants/:id/tables` | Add a table to restaurant |
| GET | `/api/restaurants/:id/tables` | List all tables for restaurant |

### Reservations
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/restaurants/:id/reservations` | Create a reservation |
| GET | `/api/restaurants/:id/reservations` | List reservations (query: date, status) |
| GET | `/api/reservations/:id` | Get reservation details |
| PATCH | `/api/reservations/:id` | Modify a reservation |
| DELETE | `/api/reservations/:id` | Cancel a reservation |

### Availability
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/restaurants/:id/availability` | Check availability (query: date, time, party_size, duration) |

### Waitlist
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/restaurants/:id/waitlist` | Join waitlist |
| GET | `/api/restaurants/:id/waitlist/:entryId` | Get waitlist entry status |
| DELETE | `/api/restaurants/:id/waitlist/:entryId` | Remove from waitlist |

## Request/Response Examples

### Create Restaurant
```bash
POST /api/restaurants
Content-Type: application/json

{
  "name": "The Italian Place",
  "opening_time": "10:00",
  "closing_time": "22:00",
  "total_tables": 10,
  "peak_hours_start": "18:00",
  "peak_hours_end": "21:00",
  "peak_hours_max_duration": 90
}
```

Response (201):
```json
{
  "id": "uuid",
  "name": "The Italian Place",
  "opening_time": "10:00",
  "closing_time": "22:00",
  "total_tables": 10,
  "peak_hours_start": "18:00",
  "peak_hours_end": "21:00",
  "peak_hours_max_duration": 90,
  "created_at": "2025-01-10T12:00:00Z"
}
```

### Create Reservation
```bash
POST /api/restaurants/:id/reservations
Content-Type: application/json

{
  "customer_name": "John Doe",
  "phone": "1234567890",
  "party_size": 4,
  "date_time": "2025-01-15T19:00:00Z",
  "duration": 120
}
```

Response (201):
```json
{
  "id": "uuid",
  "restaurant_id": "uuid",
  "table_id": "uuid",
  "customer_name": "John Doe",
  "phone": "1234567890",
  "party_size": 4,
  "start_time": "2025-01-15T19:00:00Z",
  "end_time": "2025-01-15T21:00:00Z",
  "duration": 120,
  "status": "confirmed",
  "confirmation_sent": true
}
```

### Check Availability
```bash
GET /api/restaurants/:id/availability?date=2025-01-15&time=19:00&party_size=4&duration=90
```

Response (200):
```json
{
  "available": true,
  "tables": [
    { "id": "uuid", "table_number": "T1", "capacity": 4 },
    { "id": "uuid", "table_number": "T2", "capacity": 6 }
  ]
}
```

### Error Response Format
All errors follow a consistent format:
```json
{
  "error": {
    "code": "RESERVATION_CONFLICT",
    "message": "No tables available for the requested time slot",
    "details": {}
  }
}
```

## Design Decisions

### 1. SERIALIZABLE Transactions for Double-Booking Prevention
The most critical requirement is preventing double-bookings. used PostgreSQL's `SERIALIZABLE` isolation level with `SELECT FOR UPDATE` row-level locking when finding available tables. This ensures that even under high concurrency, only one request can book a specific table for overlapping times.

**Why not optimistic locking?** Optimistic locking would require retry logic on the client side and could lead to poor UX under high contention. SERIALIZABLE transactions handle conflicts at the database level.

### 2. Seating Optimization Algorithm
When assigning tables, the system selects the smallest available table that fits the party size. This maximizes restaurant capacity by not wasting large tables on small parties.

**Implementation**: SQL query orders available tables by capacity ASC and picks the first match.

### 3. UTC Timestamp Storage
All reservation timestamps are stored in UTC format. Operating hours validation converts UTC to local time for comparison. This approach:
- Avoids timezone ambiguity in the database
- Simplifies queries across different timezones
- Prevents DST-related bugs

### 4. Redis Caching Strategy
Availability queries are cached with a 5-minute TTL. Cache is invalidated on any reservation create/modify/cancel for that restaurant and date. If Redis is unavailable, the system gracefully falls back to direct database queries.

**Why 5 minutes?** Balance between performance and data freshness. Availability can change frequently, so a short TTL prevents stale data while still reducing database load.

### 5. Layered Architecture
```
Routes → Controllers → Services → Repositories → Database
```
This separation allows:
- Easy unit testing of business logic (services)
- Swappable data layer (repositories)
- Clear responsibility boundaries

### 6. Joi for Request Validation
Joi schemas validate all incoming requests before they reach controllers. This provides:
- Consistent error messages
- Type coercion (strings to numbers)
- Complex validation rules (time format, positive integers)

### 7. TSOA for API Documentation
Chose TSOA over alternatives like swagger-jsdoc because:
- Type-safe: Documentation generated from TypeScript types
- No drift: Impossible for docs to be out of sync with code
- Decorator-based: Clear, readable controller definitions

## Known Limitations

### 1. No Authentication/Authorization
The API currently has no auth. (The Api only shows the restaurant apis only because that's what was required):
- No JWT or session-based authentication
- Np Role-based access (restaurant owner vs customer)
- No API key management for third-party integrations

### 2. Single Timezone per Restaurant Not Supported
Operating hours are stored as simple HH:mm strings without timezone info. Restaurants in different timezones would need timezone-aware time handling.

### 3. Waitlist Doesn't Auto-Convert to Reservations
When a reservation is cancelled, waitlist customers are notified but must manually book. Auto-promotion would require:
- Matching waitlist preferences to freed slots
- Handling cases where the freed slot doesn't match waitlist needs
- Timeout handling if customer doesn't respond

### 4. No Recurring Reservations
Each reservation is a single occurrence. Regular customers (e.g., "every Tuesday at 7pm") would need to book each time.

### 5. Peak Hours Apply to All Days Equally
Peak hours are defined once per restaurant and apply every day. No support for different peak hours on weekends vs weekdays.

### 6. No Table Combining
Large parties exceeding the biggest table capacity cannot be accommodated by combining adjacent tables.

### 7. No Deposit/Payment Integration
No support for requiring deposits for large parties or no-show fees.

### 8. Notifications are Console Logs
Confirmation and cancellation notifications are logged to console. Production would need SMS/email integration.

## Future Improvements

### Short Term
1. **JWT Authentication**: Add user registration, login, and role-based access control
2. **Email/SMS Notifications**: Integrate with SendGrid/Twilio for real confirmations
3. **Reservation Reminders**: Background job to send reminders 24h before reservation
4. **Auto-Promote Waitlist**: Automatically create reservations for waitlist entries when slots free up

### Medium Term
5. **Timezone Support**: Store restaurant timezone, handle DST correctly
6. **Flexible Peak Hours**: Different peak hours for different days of the week
7. **Table Combining**: Allow combining tables for large parties
8. **Recurring Reservations**: Support weekly/monthly recurring bookings
9. **No-Show Tracking**: Track customer no-shows, implement penalties

### Long Term
10. **Multi-Tenant Architecture**: Support multiple restaurant chains with isolated data
11. **Analytics Dashboard**: Reservation trends, peak times, no-show rates
12. **Payment Integration**: Deposits, prepayment, no-show fees via Stripe
13. **Mobile App API**: Push notifications, real-time availability updates
14. **AI-Powered Suggestions**: Recommend optimal reservation times based on historical data

## Running Tests

```bash
# Run all tests
npm test

# Run specific test file
npm test -- --testPathPattern=reservation

# Run with coverage
npm test -- --coverage
```

Integration tests use a real PostgreSQL database (configured via TEST_DATABASE_URL or falls back to DATABASE_URL).

## Scaling Considerations

For handling multiple restaurants at scale:

### Database
- **Sharding by restaurant_id**: Distribute data across multiple database instances
- **Read Replicas**: Route availability queries to read replicas
- **Connection Pooling**: Use PgBouncer for efficient connection management

### Caching
- **Redis Cluster**: Distributed caching for high availability
- **Cache-Aside Pattern**: Already implemented, scales horizontally

### Application
- **Horizontal Scaling**: Stateless API servers behind a load balancer
- **Rate Limiting**: Per-restaurant rate limits to prevent abuse
- **Queue-Based Processing**: Move notifications to a message queue (RabbitMQ/SQS)

### Monitoring
- **APM**: Application performance monitoring (DataDog, New Relic)
- **Distributed Tracing**: Track requests across services
- **Alerting**: Automated alerts for error rates, latency spikes
