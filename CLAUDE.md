# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

DEMOCRAT-IA is a French citizen participatory platform that allows users to:
1. Accept fundamental values to join the community
2. Answer an adaptive questionnaire (2min-60min) about political preferences
3. Build a balanced national budget with AI assistance
4. Visualize their ideological profile

## Tech Stack

- **Framework**: Next.js 14 (App Router) with TypeScript
- **Styling**: Tailwind CSS with custom French-inspired color palette (bleu/rouge)
- **Database**: Supabase (PostgreSQL + Auth)
- **Authentication**: Supabase Auth (email/password)
- **AI**: Claude API for budget suggestions
- **State**: Component state + sessionStorage for questionnaire flow

## Commands

```bash
# Development
npm run dev

# Build
npm run build

# Start production
npm start

# Lint
npm run lint
```

## Architecture

```
src/
├── app/                    # Next.js App Router pages
│   ├── (auth)/            # Public auth pages (connexion, inscription)
│   ├── (app)/             # Protected pages (onboarding, questionnaire, simulateur, resultats)
│   └── api/               # API routes (not yet implemented)
├── components/
│   ├── ui/                # Reusable UI components (Button, Card, Input, Slider, etc.)
│   └── ...                # Feature-specific components
├── lib/
│   ├── supabase/          # Supabase client configuration
│   │   ├── client.ts      # Browser client
│   │   ├── server.ts      # Server client
│   │   └── middleware.ts  # Auth middleware helpers
│   └── budget/
│       └── calculator.ts  # Budget calculation logic
├── constants/
│   ├── values.ts          # 7 fundamental principles
│   ├── questions.ts       # Question bank by category/level
│   └── budget.ts          # French budget data (PLF 2024)
└── types/                 # TypeScript type definitions
```

## Key Concepts

### Route Groups
- `(auth)` - Public pages for authentication
- `(app)` - Protected pages requiring login

### User Flow
1. Landing page (`/`) → Registration (`/inscription`)
2. Login (`/connexion`) → Onboarding (`/onboarding`)
3. Accept 7 values → Questionnaire level selection (`/questionnaire`)
4. Answer questions (`/questionnaire/[niveau]`) → Budget simulator (`/simulateur`)
5. Adjust budget → View results (`/resultats`)

### Budget System
- Revenue categories: TVA, IR, IS, TICPE, autres
- Expense categories: dette, régalien, social, éducation, santé, écologie, autres
- Adjustments stored as percentage changes from baseline
- Real-time balance calculation

### Questionnaire Levels
- `decouverte`: 2min, 5 questions
- `essentiel`: 10min, 25 questions
- `approfondi`: 30min, 75 questions
- `expert`: 60min, unlimited

## Environment Variables

Required in `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
ANTHROPIC_API_KEY=your_anthropic_api_key
```

## Language

The entire application is in French. All UI text, questions, and content should remain in French.

## Database Schema (Supabase)

Tables to create:
- `user_profiles` - Extends auth.users
- `user_values` - Accepted fundamental values
- `questions` - Question bank
- `user_responses` - User answers
- `budget_simulations` - Saved budgets

Note: Database migrations are planned but not yet implemented. The current MVP uses sessionStorage for data persistence.
