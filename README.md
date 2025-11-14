# Overview

This project is split between a node.js/express backend and a vite/react frontend. 

The server is a REST API that provides access to a PostgreSQL database via Prisma. 

The client is a React app that consumes the API.

Types are generated automatically by Prisma and are used in both the server and client. 

```
thingForBob/
├── server/          # Backend API
│   ├── prisma/
│   │   └── schema.prisma # Database schema
│   └── src/
│       ├── serverApiTypes.ts  # Exported external api types for client
│       └── index.ts # Main server entry point
└── client/          # Frontend React app
    └── src/
    └── tester.tsx # Test component
    └── components/
        └── commentComponent.tsx # Comment component
        └── commentEditComponent.tsx # Comment edit component
```

# Setup Instructions

## Installation

Note: assume you have `node@22`
Run these commands from the project root:

```bash
# 1. Install server dependencies (this will auto-generate Prisma types)
cd server
npm install
npm run update_db
npm run seed
cd ..

# 2. Install client dependencies
cd client
npm install
cd ..
```

# 3. Database Setup

The database is a PostgreSQL database. Setup how you prefer to run it.

Edit @server/.env to configure the database connection.

You can run `npm run update_db` to create the database and run migrations.

## Type System

Prisma automatically generates TypeScript types from your schema. These types are re-exported by `server/src/serverApiTypes.ts` for use in the client.

### When are types generated?
- Automatically when you run `npm install` in the server directory
- Manually with `npx prisma generate` in the server directory
- After database migrations with `npm run update_db`

### Using Types

The client imports types directly from the server:

```typescript
// In client code
import type { User, Comment, CommentResponse } from '../../../server/src/serverApiTypes';
```

Prisma types match your database schema exactly. For API responses, use the `Response` variants which convert Date objects to ISO strings:

```typescript
// API response types (Date → string)
import type { CommentResponse, UserResponse } from '../../../server/src/serverApiTypes';
```

## Development

```bash
# Terminal 1 - Run server
cd server
npm run dev


# Terminal 2 - Run client
cd client
npm run dev
```

## Benefits

✅ **Type Safety**: Single source of truth for types in `serverApiTypes.ts`
  -- I would have liked to use something like `tyex` to share types between backend and frontend
✅ **Auto-Generated**: Prisma types update automatically when schema changes
✅ **IntelliSense**: Type checking across the full stack


What I would have liked to do more of:
1. Missing Add Comment functionality
2. Admin user / functionality
3. I borked installing tailwind (first time installing on top of vite) and just got it working at the end - wanted more time to style - especially the edit window
