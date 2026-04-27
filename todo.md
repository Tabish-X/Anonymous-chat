# Anonymous Discussion Platform - TODO

## Core Features

### Authentication & Access Control
- [x] Invite code validation system
- [x] Invite code generation (admin only)
- [x] Invite code revocation (admin only)
- [x] Protected routes with login redirect
- [x] Session persistence

### Posts
- [x] Create post with title, body, optional URL
- [x] Post feed with pagination
- [x] Sort by Hot (score + recency)
- [x] Sort by New (creation date)
- [x] Sort by Top (highest score)
- [x] Post deletion (admin)
- [x] Pagination support

### Comments & Threads
- [x] Create comment on posts
- [x] Create nested replies (multiple levels)
- [x] Comment threading display
- [x] Comment deletion (admin)

### Voting System
- [x] Upvote/downvote posts
- [x] Upvote/downvote comments
- [x] One vote per user per item
- [x] Real-time score updates with optimistic UI
- [x] Vote validation (prevent duplicate votes)

### Admin Panel
- [x] Invite code management UI
- [x] User list with role management
- [x] Admin-only route protection

### Security & Rate Limiting
- [x] XSS protection (sanitization)
- [x] Rate limiting on post creation
- [x] Rate limiting on comment submission
- [x] Rate limiting on voting
- [x] Input validation and length restrictions

### UI & UX
- [x] Elegant design system with typography
- [x] Mobile-responsive layout
- [x] Post feed view
- [x] Post detail view with comments
- [x] Comment thread display
- [x] Admin panel layout
- [x] Loading states and empty states
- [x] Error handling and user feedback

### Testing
- [x] Unit tests for rate limiting
- [x] Integration tests for API endpoints

## Completed
