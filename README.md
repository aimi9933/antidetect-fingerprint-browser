# AntiDetect Fingerprint Browser

An open-source anti-detect fingerprint browser with multi-account isolation, fingerprint spoofing, and proxy support. Similar to AdsPower or BitBrowser, but fully open-source.

## Features

- 🎭 **Multi-Account Isolation**: Create and manage multiple browser profiles with completely isolated browsing contexts
- 🔒 **Fingerprint Spoofing**: Comprehensive fingerprint manipulation to bypass detection systems
- 🌐 **Proxy Support**: HTTP and SOCKS5 proxy support for each profile
- 🤖 **Automation**: Built-in automation capabilities for browser operations
- 📦 **Group Management**: Organize profiles into groups for better management
- 🚀 **Cross-Platform**: Built with Electron for Windows, macOS, and Linux
- 📊 **Local Database**: SQLite database for reliable offline storage

## Technology Stack

- **Core Framework**: Electron + TypeScript
- **Build Tool**: Vite
- **Frontend**: Vue 3 + TypeScript + TailwindCSS
- **State Management**: Pinia
- **Backend API**: Fastify (Node.js)
- **Database**: SQLite3
- **Styling**: TailwindCSS

## Project Structure

```
antidetect-fingerprint-browser/
├── electron/              # Electron main process
│   ├── main.ts           # Main process entry point
│   ├── preload.ts        # Preload script for IPC
│   └── utils/            # Electron utilities
│       ├── logger.ts     # Logging utility
│       └── config.ts     # Configuration management
├── src/                   # Vue 3 frontend
│   ├── components/       # Vue components
│   ├── views/           # Page views
│   ├── stores/          # Pinia stores
│   ├── services/        # Business logic services
│   ├── api/             # API clients
│   ├── types/           # TypeScript type definitions
│   ├── App.vue          # Root component
│   └── main.ts          # App entry point
├── backend/             # Fastify backend server
│   ├── app.ts           # Fastify app setup
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   ├── models/          # Data models
│   └── utils/           # Utility functions
├── database/            # Database layer
│   ├── schema.ts        # Database schema definitions
│   ├── migrations/      # Database migrations
│   └── sqlite.ts        # SQLite connection and operations
├── tests/               # Test files
│   ├── unit/           # Unit tests
│   └── integration/    # Integration tests
├── .env.example        # Environment variables template
├── package.json        # Project dependencies
├── tsconfig.json       # TypeScript configuration
├── vite.config.ts      # Vite build configuration
└── README.md           # This file
```

## Database Schema

The application uses SQLite with the following main tables:

### Profiles
Stores browser profile configurations including fingerprints and proxy settings.

### Proxies
Manages proxy configurations for profile assignment.

### Groups
Organizes profiles into logical groups.

### Tasks
Tracks automation tasks and their execution status.

### Settings
Application-wide configuration settings.

## Getting Started

### Prerequisites

- Node.js >= 18.x
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd antidetect-fingerprint-browser
```

2. Install dependencies:
```bash
npm install
```

3. Create environment configuration:
```bash
cp .env.example .env
```

4. Start the development server:
```bash
npm run dev
```

This will start:
- Vite development server (http://localhost:5173)
- Electron application window
- Fastify backend server (http://localhost:3000)

### Building for Production

```bash
npm run build
```

This will create:
- Optimized Vue app in `dist/`
- Electron app in `dist-electron/`
- Platform-specific installers in `dist/`

## Configuration

Edit the `.env` file to configure application settings:

```env
NODE_ENV=development
VITE_API_BASE_URL=http://localhost:3000
VITE_LOG_LEVEL=debug
SQLITE_DB_PATH=./app-data/app.db
APP_NAME=AntiDetect Browser
APP_VERSION=0.1.0
```

## Available Scripts

- `npm run dev` - Start development environment
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm test` - Run tests
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier

## Development

### Adding New Features

1. **Types**: Define TypeScript types in `src/types/`
2. **Database**: Add/modify schema in `database/schema.ts`
3. **API**: Add IPC handlers in `electron/main.ts`
4. **Frontend**: Create Vue components in `src/components/`
5. **Backend**: Add routes in `backend/routes/`

### Database Migrations

Database schema changes should be versioned. To add a migration:

1. Create a new migration file in `database/migrations/`
2. Update `schemaVersion` in `database/schema.ts`
3. Implement migration logic in `sqlite.ts`

## Testing

Run the test suite:

```bash
npm test
```

Run tests with coverage:

```bash
npm run test:coverage
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Code Style

This project follows ESLint and Prettier for code formatting:

```bash
npm run lint
npm run format
```

## License

MIT License - see LICENSE file for details

## Acknowledgments

- Inspired by AdsPower and BitBrowser
- Built with amazing open-source tools:
  - Electron
  - Vue 3
  - Fastify
  - SQLite
  - Vite

## Support

For issues, questions, or contributions, please visit our GitHub repository.

---

**Note**: This is currently in MVP development stage. Features and APIs may change.
