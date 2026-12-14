# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Common Development Commands

- **Start development server**: `npx expo start`
- **Run on iOS**: `expo run:ios`
- **Run on Android**: `expo run:android`
- **Run on web**: `expo start --web`
- **Lint code**: `expo lint`
- **Reset project**: `npm run reset-project`

## Architecture Overview

This is a React Native property management app built with Expo Router for navigation and Firebase for backend services. The app follows a domain-driven design pattern with clear separation of concerns.

### Core Structure

- **App Router**: Uses Expo Router v55 with file-based routing in the `app/` directory
- **Authentication Flow**: Protected routes redirect to sign-in when unauthenticated
- **State Management**: React Context for user state, no external state management library
- **Firebase Integration**: Uses React Native Firebase for authentication and Firestore database
- **Component Architecture**: Atomic design pattern with atoms, molecules, and organisms

### Key Directories

- `app/` - Expo Router pages with authentication-based routing
- `components/` - Reusable UI components organized by atomic design
- `contexts/` - React contexts for global state (UserContext, I18nContext)
- `firebase/` - Firebase configuration and Firestore document helpers
- `hooks/` - Custom React hooks (useAuth, useTheme)
- `shared/types/` - TypeScript type definitions for domain models and shared types
- `utils/` - Utility functions including API to domain model converters
- `constants/` - App constants, default values, and enums

### Component Organization

Components follow atomic design principles:
- **Atoms**: Basic UI elements (Button, InputField, Label, LoadingIndicator, Switch)
- **Molecules**: Simple component compositions 
- **Organisms**: Complex components (LoginForm)
- **UI**: Platform-specific components (IconSymbol, TabBarBackground)

### Theme System

The app uses a custom theme system extending React Navigation themes:
- Light and dark theme support with custom color palettes
- Consistent spacing and border radius scales
- Theme accessed via `useTheme()` hook
- Colors include semantic variants (primary, secondary, success, warning, error)

### Data Models

The app manages property-related financial data with these core entities:
- **User**: Manages and invests in properties
- **Property**: Real estate properties with managers and investors
- **Account**: Financial accounts with balances and currencies
- **Movement**: Financial transactions (expenses, rents, transfers, investments)
- **Expense/Rent**: Specific movement types with additional metadata

All models have both API types (with timestamps as numbers) and domain types (with Date objects).

### Authentication & User Management

- Firebase Authentication integration
- User context provides global user state and authentication status
- Automatic user document creation in Firestore on first sign-in
- Protected routing based on authentication status

### Code Conventions

- **Functions**: Prefer arrow functions over function declarations (enforced by Cursor rules)
- **TypeScript**: Strict typing with separate API and domain model types
- **Imports**: Use absolute imports with `@/` alias for src-relative paths
- **Firebase**: Use React Native Firebase v24 (not web SDK)

### Database Structure

Firestore collections are organized around the domain models with document references managed through a centralized `docs` helper system in `firebase/firestore.ts`.

### Development Notes

- Uses Expo SDK 55 with React Native 0.83.6 and React 19.2
- Supports iOS, Android, and web platforms
- Firebase project configured with iOS/Android platform-specific config files
- Yarn as package manager (yarn.lock present)