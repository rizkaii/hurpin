# Architecture Overview

This document summarizes the main architecture of Hurpin and how the frontend, backend, and database work together.

## System Components

### Frontend
The frontend is built with Next.js and handles:
- pages and user flows
- learning activities for children
- parent dashboard and progress display
- API communication with the backend

### Backend
The backend is built with Go and Fiber and handles:
- authentication
- route definitions
- data validation
- business logic for child progress and learning data
- API responses in JSON

### Database
PostgreSQL stores:
- users
- children
- learning progress
- activity records and quiz outcomes

## High-Level Flow

```text
[User / Parent] --> [Frontend] --> [Backend API] --> [PostgreSQL]
      ^                                      |
      |______________________________________|
```

The user interacts with the frontend. The frontend calls backend endpoints using the API layer. The backend validates requests, applies business rules, and stores or reads data in the database.

## Module Responsibilities

### Frontend modules
Typical frontend modules include:
- `src/app` for routes and pages
- `src/components` for reusable UI components
- `src/config` for assets and design mapping
- `src/lib` for API helpers and shared logic

### Backend modules
Typical backend modules include:
- `handlers` for request handling
- `models` for schema and entities
- `middleware` for JWT/auth checks and request processing
- `routes` for endpoint registration

## Authentication Pattern

A common pattern in Hurpin is:

1. User logs in or registers
2. Backend returns a JWT token
3. Frontend stores the token securely
4. Requests to protected routes include the token
5. Middleware validates token and user identity

## Progress Tracking Pattern

Progress tracking is organized around a child record:

- user owns one or more children
- each child has learning progress data
- each activity can update or sync progress
- backend persists the latest status for each learning target

This pattern keeps progress isolated and easier to query later.

## Why this architecture works

This architecture is useful for educational apps because it separates:
- UI rendering from business logic
- data persistence from API routing
- user session security from app features

It also makes the project easier to extend with new features like:
- more activities
- richer analytics
- gamification and leaderboard
- multiple user roles

## Suggested Future Improvements

When the project grows, consider:
- adding a service layer in the backend
- adding API versioning for stable consumers
- introducing caching for frequently used data
- separating analytics/reporting from core app logic
- adding integration tests for auth and progress APIs

## Related Documentation

- [README.md](../README.md)
- [DEVELOPMENT.md](DEVELOPMENT.md)

