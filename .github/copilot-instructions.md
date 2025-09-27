# WebWizards Hackathon - Next.js 15 Polling System

## Project Overview
Building a comprehensive, hackathon-winning polling system using Next.js 15.5.4, React 19, TypeScript, Tailwind CSS 4, and Supabase for real-time voting with fraud prevention.

## Core Architecture
- **Framework**: Next.js 15.5.4 with App Router
- **Frontend**: React 19, TypeScript, Tailwind CSS 4
- **Backend**: Supabase (PostgreSQL + Auth + Real-time)
- **UI Components**: Radix UI primitives
- **Charts**: Recharts for data visualization
- **Forms**: React Hook Form + Zod validation
- **Animation**: Framer Motion

## Key Features
1. **Authentication**: Role-based (admin/student) with Supabase Auth
2. **Poll Management**: Create, edit, delete polls with multiple question types
3. **Voting System**: One vote per user per poll with fraud detection
4. **Real-time Updates**: Live vote counts and results using Supabase subscriptions
5. **Analytics**: Comprehensive admin dashboard with charts and insights
6. **Security**: Row Level Security (RLS), rate limiting, audit trails

## Database Schema
- `profiles` - User profiles extending auth.users
- `polls` - Poll definitions with metadata
- `poll_options` - Individual poll choices
- `votes` - Vote records with fraud prevention data
- `vote_sessions` - Session management for security

## Development Guidelines
- Use TypeScript for all files
- Implement comprehensive error handling
- Follow React 19 best practices
- Ensure mobile-first responsive design
- Implement proper SEO with metadata
- Use server-side rendering where appropriate
- Maintain clean code architecture with proper separation of concerns

## Security Requirements
- Row Level Security (RLS) policies for data access
- Input validation with Zod schemas
- Rate limiting on API endpoints
- Vote fraud detection (IP tracking, fingerprinting)
- Secure session management
- Audit trail for all critical actions

## Real-time Features
- Live vote count updates
- Real-time poll status changes
- Active user indicators
- Connection state management
- Graceful reconnection handling

## Performance Optimizations
- Server-side rendering for SEO
- Client-side caching strategies
- Optimized database queries
- Code splitting and lazy loading
- Image optimization
- Bundle size optimization

This project aims to create a production-ready polling system that demonstrates modern web development practices and real-time capabilities suitable for hackathon judging.