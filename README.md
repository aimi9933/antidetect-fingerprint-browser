# AntiDetect Browser

An open-source anti-detect fingerprint browser similar to AdsPower/BitBrowser, designed for multi-account management, fingerprint spoofing, proxy support, and automation.

## Features

- **Multi-Account Management**: Create and manage multiple browser profiles with isolated user data
- **Fingerprint Spoofing**: Configure browser fingerprints to avoid detection
- **Proxy Support**: HTTP and SOCKS5 proxy support for each profile
- **Group Management**: Organize profiles into groups for better organization
- **Task Automation**: Schedule and run automated tasks on profiles
- **Cross-Platform**: Built with Electron for Windows, macOS, and Linux

## Tech Stack

- **Core Framework**: Electron + TypeScript
- **Desktop Build**: Vite
- **Backend Service**: Node.js + Fastify
- **Database**: SQLite3
- **Frontend**: Vue 3 + TypeScript + Pinia
- **Styling**: TailwindCSS
- **Logging**: Pino
- **Testing**: Vitest

## Project Structure

```
antidetect-fingerprint-browser/
├── electron/              # Electron main process
│   ├── main.ts           # Main process entry point
│   ├── preload.ts        # Preload script for IPC
│   ├── tsconfig.json     # TypeScript config for Electron
│   └── utils/            # Utility modules
│       ├── logger.ts     # Logging utility
│       └── config.ts     # Configuration management
├── src/                   # Vue frontend
│   ├── api/              # API client
│   ├── components/       # Vue components
│   ├── services/         # Business logic
│   ├── stores/           # Pinia state management
│   ├── styles/           # Global styles
│   ├── types/            # TypeScript type definitions
│   ├── views/            # Page views
│   ├── App.vue           # Root component
│   └── main.ts           # Vue app entry point
├── backend/              # Backend services
│   ├── app.ts            # Fastify application
│   ├── models/           # Database models
│   ├── routes/           # API routes
│   ├── services/         # Business logic services
│   └── utils/            # Utility functions
├── database/             # Database
│   ├── schema.ts         # Database schema definitions
│   ├── sqlite.ts         # SQLite initialization and wrapper
│   └── migrations/       # Database migration files
├── tests/                # Test files
│   ├── unit/             # Unit tests
│   └── integration/      # Integration tests
├── .env.example          # Environment variables example
├── .eslintrc.json        # ESLint configuration
├── .gitignore            # Git ignore rules
├── .prettierrc.json      # Prettier configuration
├── index.html            # HTML entry point
├── package.json          # Project dependencies and scripts
├── postcss.config.js     # PostCSS configuration
├── README.md             # This file
├── tailwind.config.js    # TailwindCSS configuration
├── tsconfig.json         # TypeScript configuration
├── tsconfig.node.json    # TypeScript config for Node.js
└── vite.config.ts        # Vite configuration
```

## Quick Start

### Prerequisites

- Node.js >= 18.x
- npm, yarn, or pnpm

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

3. Copy environment variables:
```bash
cp .env.example .env
```

4. Run in development mode:
```bash
npm run dev
```

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run build:client` - Build client only
- `npm run build:electron` - Build Electron main process only
- `npm run preview` - Preview production build
- `npm run test` - Run tests
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier

### Configuration

Environment variables can be configured in the `.env` file:

```env
# API Configuration
VITE_API_BASE_URL=http://localhost:3000

# Logging
VITE_LOG_LEVEL=debug

# Database
SQLITE_DB_PATH=./app-data/app.db

# Environment
NODE_ENV=development
```

### Database

The database is automatically initialized on first run. The SQLite database file is stored in `app-data/app.db` by default.

The database includes the following tables:
- `profiles` - Browser profiles
- `proxies` - Proxy configurations
- `groups` - Profile groups
- `profile_groups` - Profile-group relationships
- `tasks` - Automated tasks
- `users` - User accounts (for future authentication)
- `settings` - Application settings

## Architecture

### Main Process (Electron)

The main process (`electron/main.ts`) handles:
- Application lifecycle management
- Window creation and management
- IPC (Inter-Process Communication)
- Database initialization
- System-level operations

### Renderer Process (Vue)

The renderer process (`src/`) handles:
- UI rendering with Vue 3
- State management with Pinia
- API communication via IPC
- User interactions

### Backend Services

The backend (`backend/`) provides:
- RESTful API endpoints with Fastify
- Business logic services
- Data models for database operations

### Database Layer

The database layer (`database/`) provides:
- SQLite connection management
- Schema versioning and migrations
- Transaction support
- Backup and restore functionality

## API Reference

### IPC Channels

The application uses IPC for communication between main and renderer processes. Available channels:

#### Profile Operations
- `profile:getAll` - Get all profiles
- `profile:getById` - Get profile by ID
- `profile:create` - Create a new profile
- `profile:update` - Update a profile
- `profile:delete` - Delete a profile
- `profile:start` - Start a profile
- `profile:stop` - Stop a profile

#### Proxy Operations
- `proxy:getAll` - Get all proxies
- `proxy:getById` - Get proxy by ID
- `proxy:create` - Create a new proxy
- `proxy:update` - Update a proxy
- `proxy:delete` - Delete a proxy
- `proxy:test` - Test a proxy
- `proxy:verifyAll` - Verify all proxies

#### Group Operations
- `group:getAll` - Get all groups
- `group:getById` - Get group by ID
- `group:create` - Create a new group
- `group:update` - Update a group
- `group:delete` - Delete a group
- `group:addProfile` - Add a profile to a group
- `group:removeProfile` - Remove a profile from a group

#### Task Operations
- `task:getAll` - Get all tasks
- `task:getById` - Get task by ID
- `task:create` - Create a new task
- `task:update` - Update a task
- `task:delete` - Delete a task
- `task:start` - Start a task
- `task:stop` - Stop a task
- `task:cancel` - Cancel a task

#### Settings Operations
- `settings:getAll` - Get all settings
- `settings:getByKey` - Get setting by key
- `settings:set` - Set a setting value
- `settings:delete` - Delete a setting

## Building for Production

### Windows

```bash
npm run build
```

Then use an electron-builder configuration (to be added) to create the installer.

### macOS

```bash
npm run build
```

Then use an electron-builder configuration (to be added) to create the .dmg or .app file.

### Linux

```bash
npm run build
```

Then use an electron-builder configuration (to be added) create .AppImage or .deb package.

## Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Run tests and linting (`npm test` and `npm run lint`)
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

### Code Style

- Use TypeScript for all new code
- Follow ESLint and Prettier rules
- Write meaningful commit messages
- Add tests for new features
- Update documentation as needed

## Roadmap

- [ ] Complete UI implementation
- [ ] Implement profile management
- [ ] Add fingerprint spoofing
- [ ] Integrate proxy support
- [ ] Add task automation
- [ ] Implement user authentication
- [ ] Add browser automation
- [ ] Create installer packages
- [ ] Add internationalization (i18n)
- [ ] Implement plugins system

## License

MIT License - see LICENSE file for details

## Acknowledgments

- Inspired by AdsPower and BitBrowser
- Built with amazing open-source tools

## Support

For issues and questions:
- Open an issue on GitHub
- Check existing documentation
- Join our community (coming soon)

## Disclaimer

This tool is provided for educational and legitimate purposes only. Users are responsible for ensuring their use complies with applicable laws and terms of service of the websites they access.
