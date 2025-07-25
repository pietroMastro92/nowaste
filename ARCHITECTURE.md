# NoWaste App Architecture

## Overview
Mobile-first React 18 TypeScript PWA for food waste reduction through expiry date tracking.

## Tech Stack
- **Frontend**: React 18 + Vite + TypeScript
- **State Management**: Zustand (lightweight, performant)
- **Database**: IndexedDB via idb library (offline-first)
- **Routing**: React Router v6
- **Date Handling**: date-fns (lightweight, tree-shakeable)
- **Barcode Scanning**: @zxing/browser
- **Notifications**: Web Notifications API + Service Worker
- **Testing**: Vitest + Testing Library
- **PWA**: Vite PWA plugin + Workbox

## Project Structure
```
src/
├── components/          # Reusable UI components
│   ├── common/         # Generic components (Button, Modal, etc.)
│   ├── forms/          # Form-specific components
│   └── layout/         # Layout components (Header, Navigation)
├── pages/              # Route components
│   ├── Dashboard/      # Main food list view
│   ├── AddItem/        # Add/edit food items
│   └── Settings/       # App configuration
├── hooks/              # Custom React hooks
├── services/           # Business logic services
│   ├── database.ts     # IndexedDB operations
│   ├── notifications.ts # Notification management
│   └── barcode.ts      # Barcode scanning logic
├── store/              # Zustand state management
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
└── test/               # Test setup and utilities
```

## Key Design Decisions

### State Management
- **Zustand**: Chosen over Context API for better performance and simpler API
- Minimal global state: current view, settings, notification permissions
- Local component state for forms and UI interactions

### Data Architecture
- **IndexedDB**: Full offline capability, no backend dependency
- Structured schema with indexes for efficient querying
- Automatic data migration for schema updates

### Notification Strategy
- **Service Worker**: Background notifications even when app is closed
- **Fallback Strategy**: In-app notifications if permissions denied
- **Configurable**: User-defined lead time for expiry warnings

### Mobile-First Design
- **Responsive**: CSS Grid/Flexbox with mobile breakpoints
- **Touch-Friendly**: 44px minimum touch targets
- **Progressive Enhancement**: Core functionality works without JavaScript

### Accessibility
- **ARIA Labels**: Screen reader support
- **Keyboard Navigation**: Full keyboard accessibility
- **Color Contrast**: WCAG AA compliance
- **Focus Management**: Logical tab order

### Performance Optimizations
- **Code Splitting**: Route-based lazy loading
- **Tree Shaking**: Import only needed date-fns functions
- **Service Worker**: Aggressive caching strategy
- **Virtual Scrolling**: For large item lists

## Data Flow
1. User input → Form validation → Store update → IndexedDB persistence
2. Background service checks expiry dates → Schedules notifications
3. Notification triggers → User interaction → Navigate to relevant items

## Testing Strategy
- **Unit Tests**: Date calculations, notification scheduling
- **Integration Tests**: Database operations, state management
- **Component Tests**: User interactions, accessibility
- **E2E Tests**: Critical user journeys 