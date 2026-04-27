# Anonymous Discussion Platform - Deployment Guide

## Overview

This is a secure, production-ready anonymous discussion platform built with React, Express, tRPC, and MySQL. The application features invite-code access control, nested threaded comments, voting, rate limiting, and an admin panel.

## Architecture

**Frontend**: React 19 with Tailwind CSS 4 and shadcn/ui components
**Backend**: Express 4 with tRPC 11 for type-safe API
**Database**: MySQL (via Drizzle ORM)
**Authentication**: Manus OAuth
**Deployment**: Vercel (serverless)

## Prerequisites

- Node.js 22+ and pnpm
- MySQL database (or compatible)
- Manus OAuth credentials
- Environment variables configured

## Setup Instructions

### 1. Environment Variables

Create a `.env.local` file in the project root with the following variables:

```env
# Database
DATABASE_URL=mysql://user:password@host:port/database

# Authentication
JWT_SECRET=your-jwt-secret-key
VITE_APP_ID=your-manus-app-id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://manus.im/login

# Owner
OWNER_NAME=your-name
OWNER_OPEN_ID=your-manus-open-id

# Built-in APIs
BUILT_IN_FORGE_API_URL=https://api.manus.im
BUILT_IN_FORGE_API_KEY=your-api-key
VITE_FRONTEND_FORGE_API_URL=https://api.manus.im
VITE_FRONTEND_FORGE_API_KEY=your-frontend-api-key

# Analytics (optional)
VITE_ANALYTICS_ENDPOINT=https://analytics.manus.im
VITE_ANALYTICS_WEBSITE_ID=your-website-id
```

### 2. Database Setup

1. Create a MySQL database
2. Run migrations:
   ```bash
   pnpm db:push
   ```

### 3. Install Dependencies

```bash
pnpm install
```

### 4. Development

```bash
pnpm dev
```

The app will run on `http://localhost:3000`

### 5. Build for Production

```bash
pnpm build
```

### 6. Start Production Server

```bash
pnpm start
```

## Deployment to Vercel

### Option A: Using Vercel CLI

```bash
npm i -g vercel
vercel
```

Follow the prompts and configure environment variables in the Vercel dashboard.

### Option B: GitHub Integration

1. Push code to GitHub
2. Connect repository to Vercel
3. Configure environment variables in project settings
4. Deploy

## Security Features

### Implemented

- **XSS Protection**: All user input is sanitized before storage and rendering
- **CSP Headers**: Content Security Policy headers prevent inline script execution
- **Rate Limiting**: Post creation, comments, and voting are rate-limited per user
- **Input Validation**: All inputs are validated for length and format
- **Authentication**: Manus OAuth ensures secure user identification
- **Admin-Only Routes**: Admin endpoints require server-side role verification
- **Vote Validation**: Prevents duplicate votes from the same user

### Additional Recommendations

1. **Enable HTTPS**: Always use HTTPS in production
2. **Database Security**: Use strong passwords and restrict database access
3. **Regular Updates**: Keep dependencies updated with `pnpm update`
4. **Monitoring**: Monitor application logs and error rates
5. **Backups**: Regular database backups are essential

## API Endpoints

### Public Routes

- `POST /api/trpc/invites.validate` - Validate invite code
- `GET /api/trpc/posts.list` - Get posts with sorting
- `GET /api/trpc/posts.getById` - Get single post
- `GET /api/trpc/comments.getByPostId` - Get comments for post

### Protected Routes (Requires Authentication)

- `POST /api/trpc/posts.create` - Create post
- `POST /api/trpc/comments.create` - Create comment
- `POST /api/trpc/votes.votePost` - Vote on post
- `POST /api/trpc/votes.voteComment` - Vote on comment
- `POST /api/trpc/auth.logout` - Logout

### Admin Routes (Requires Admin Role)

- `POST /api/trpc/admin.generateInviteCode` - Generate new invite code
- `GET /api/trpc/admin.listInviteCodes` - List all invite codes
- `POST /api/trpc/admin.revokeInviteCode` - Revoke invite code
- `GET /api/trpc/admin.listUsers` - List all users
- `POST /api/trpc/admin.updateUserRole` - Update user role
- `POST /api/trpc/posts.delete` - Delete post
- `POST /api/trpc/comments.delete` - Delete comment

## Rate Limits

- **Posts**: 3 per hour per user
- **Comments**: 10 per hour per user
- **Votes**: 50 per hour per user

## Database Schema

### Tables

- `users` - User accounts with role management
- `inviteCodes` - Invite codes for access control
- `posts` - Discussion posts
- `comments` - Comments and nested replies
- `postVotes` - Voting records for posts
- `commentVotes` - Voting records for comments
- `rateLimitLog` - Rate limiting tracking

## Troubleshooting

### Database Connection Issues

```bash
# Test connection
mysql -h host -u user -p database
```

### Build Errors

```bash
# Clear cache and rebuild
rm -rf node_modules .next dist
pnpm install
pnpm build
```

### TypeScript Errors

```bash
# Check types
pnpm check
```

## Support

For issues or questions, refer to:
- [tRPC Documentation](https://trpc.io)
- [Drizzle ORM Documentation](https://orm.drizzle.team)
- [React Documentation](https://react.dev)
- [Tailwind CSS Documentation](https://tailwindcss.com)

## License

MIT
