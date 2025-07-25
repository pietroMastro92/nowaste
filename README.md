# NoWaste - Food Expiry Tracker

A modern, mobile-first Progressive Web App (PWA) built with React 18 and TypeScript that helps reduce food waste by tracking expiry dates and sending timely notifications.

## 🚀 Features

- **📱 Mobile-First Design**: Optimized for mobile devices with responsive design
- **📷 Barcode Scanning**: Add items quickly using camera-based barcode scanning
- **🔔 Smart Notifications**: Web push notifications with configurable lead times
- **💾 Offline Storage**: All data stored locally using IndexedDB (no backend required)
- **🎨 Modern UI**: Clean, accessible interface with dark/light theme support
- **⚡ PWA Support**: Installable app with service worker for offline functionality
- **🔍 Smart Filtering**: Search and filter by status, category, and keywords
- **📊 Status Overview**: Visual dashboard showing fresh, expiring, and expired items

## 🛠️ Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **State Management**: Zustand (lightweight alternative to Redux)
- **Database**: IndexedDB via `idb` library
- **Routing**: React Router v6
- **Date Utilities**: date-fns (tree-shakeable, lightweight)
- **Barcode Scanning**: @zxing/browser + @zxing/library
- **Notifications**: Web Notifications API + Service Worker
- **Testing**: Vitest + Testing Library
- **PWA**: Vite PWA plugin + Workbox
- **Styling**: CSS Variables + Mobile-first responsive design

## 📁 Project Structure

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

## 🏗️ Architecture Overview

### State Management
- **Zustand**: Chosen for its minimal boilerplate and excellent TypeScript support
- **Persistence**: Settings and UI state persisted to localStorage
- **Local State**: Form data and temporary UI state managed locally

### Data Architecture
- **IndexedDB**: Provides robust offline storage with indexing capabilities
- **Schema Design**: Separate stores for items, settings, and notification schedules
- **Migration Support**: Built-in schema versioning for future updates

### Notification Strategy
- **Service Worker**: Enables background notifications when app is closed
- **Graceful Degradation**: Falls back to in-app notifications if permissions denied
- **Smart Scheduling**: Prevents duplicate notifications and respects user preferences

### Accessibility Features
- **ARIA Labels**: Comprehensive screen reader support
- **Keyboard Navigation**: Full keyboard accessibility
- **Focus Management**: Logical tab order and focus indicators
- **Color Contrast**: WCAG AA compliance
- **Responsive Design**: Touch-friendly with 44px minimum touch targets

## 🚀 Setup Instructions

### Prerequisites
- Node.js 18+ and npm
- Modern browser with camera support (for barcode scanning)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd nowaste
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:3000`

### Build for Production

```bash
# Build the app
npm run build

# Preview the production build
npm run preview
```

### Testing

```bash
# Run tests
npm test

# Run tests with UI
npm run test:ui

# Generate coverage report
npm run test:coverage
```

### Linting

```bash
npm run lint
```

## 📱 Usage Guide

### Adding Food Items

1. **Manual Entry**: Tap "Add" and fill in the food details
2. **Barcode Scanning**: Use the camera button to scan product barcodes
3. **Required Fields**: Name, category, quantity, and expiry date
4. **Optional Fields**: Purchase date, barcode, and notes

### Managing Items

- **View Dashboard**: See all items grouped by status (Fresh, Expiring, Expired)
- **Search & Filter**: Use the search bar and category filters
- **Edit Items**: Tap the edit button on any item
- **Delete Items**: Tap the delete button (with confirmation)

### Notifications

1. **Enable Permissions**: Go to Settings → Notifications
2. **Configure Lead Time**: Set how many days before expiry to warn
3. **Test Notifications**: Use the "Send Test Notification" button

### Settings

- **Notification Lead Days**: Configure warning timing (1-30 days)
- **Default Quantity**: Set default quantity for new items
- **Theme**: Choose light, dark, or system theme
- **Language**: Select preferred language (future feature)

## 🎯 Key Design Decisions

### Mobile-First Approach
- **Rationale**: Food inventory is typically managed on-the-go
- **Implementation**: CSS Grid/Flexbox with mobile breakpoints
- **Touch Targets**: 44px minimum for accessibility

### IndexedDB for Storage
- **Rationale**: Robust offline storage without backend complexity
- **Benefits**: Structured data, indexing, large storage capacity
- **Trade-offs**: More complex than localStorage but much more capable

### Zustand over Redux
- **Rationale**: Minimal boilerplate, excellent TypeScript support
- **Benefits**: Simpler mental model, built-in persistence
- **Use Cases**: Perfect for small-to-medium apps with clear state needs

### Service Worker Strategy
- **Rationale**: Enable true PWA functionality with background notifications
- **Implementation**: Caching strategy + notification handling
- **Fallbacks**: Graceful degradation when not supported

### date-fns over Moment.js
- **Rationale**: Tree-shakeable, immutable, smaller bundle size
- **Benefits**: Only import needed functions, modern API
- **Performance**: Significantly smaller than alternatives

### Component Architecture
- **Rationale**: Reusable, testable, maintainable code
- **Pattern**: Container/Presentational component separation
- **Testing**: Easy to test individual components in isolation

## 🔒 Privacy & Security

- **Local Storage**: All data stays on your device
- **No Tracking**: No analytics or user tracking
- **Camera Access**: Only used for barcode scanning, not stored
- **Notifications**: Only sent locally, no external services

## 🌐 Browser Support

- **Chrome/Edge**: Full support including PWA installation
- **Firefox**: Full support (PWA installation limited)
- **Safari**: Full support on iOS 14.3+
- **Camera**: Required for barcode scanning feature

## 🔧 Development

### Adding New Features

1. **Types**: Define interfaces in `src/types/index.ts`
2. **Services**: Add business logic in `src/services/`
3. **Components**: Create reusable components in `src/components/`
4. **Pages**: Add new routes in `src/pages/`
5. **Tests**: Add tests alongside components

### Performance Optimizations

- **Code Splitting**: Routes are lazy-loaded
- **Tree Shaking**: Only import used functions from libraries
- **Caching**: Service worker provides aggressive caching
- **Bundle Analysis**: Use `npm run build` to analyze bundle size

## 🐛 Troubleshooting

### Camera Not Working
- Ensure HTTPS or localhost
- Check browser permissions
- Verify camera is not in use by other apps

### Notifications Not Appearing
- Check browser notification permissions
- Verify notifications are enabled in Settings
- Test with "Send Test Notification" button

### App Not Installing
- Must be served over HTTPS
- Check service worker registration
- Verify PWA manifest is valid

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Add tests for new functionality
4. Ensure all tests pass
5. Submit a pull request

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.

---

**Built with ❤️ to help reduce food waste and save money!** 