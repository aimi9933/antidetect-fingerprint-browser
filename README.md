# Anti-Detect Fingerprint Browser

A modern, open-source anti-detect fingerprint browser with multi-account isolation, fingerprint masking, proxy support, and automation capabilities.

## Features

- 🔐 **Multi-Account Isolation**: Run multiple browser profiles with complete isolation
- 🎭 **Fingerprint Masking**: Advanced fingerprint spoofing for undetectable browsing
- 🌐 **Proxy Support**: HTTP and SOCKS5 proxy support for each profile
- 🤖 **Automation**: Built-in automation support for repetitive tasks
- 📊 **Dashboard**: Intuitive Vue 3-based user interface
- 🔒 **Secure**: Local SQLite database with encrypted data storage
- 🚀 **Fast**: Electron-based for cross-platform performance

## Tech Stack

- **Framework**: Electron + TypeScript
- **Frontend**: Vue 3 + TypeScript + Tailwind CSS
- **State Management**: Pinia
- **Desktop Build**: Vite
- **Backend**: Node.js + Fastify
- **Database**: SQLite3
- **Logging**: Custom Winston-based logger

## Prerequisites

- Node.js >= 18.0.0
- npm, yarn, or pnpm

## Quick Start

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd antidetect-fingerprint-browser

# Install dependencies
npm install
```

### Development

```bash
# Start development server
npm run dev

# Run Electron app in development mode
npm run electron:dev
```

### Building for Production

```bash
# Build the application
npm run build

# Preview the production build
npm run preview
```

### Testing

```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage
```

## Project Structure

```
antidetect-fingerprint-browser/
├── electron/              # Electron main process
│   ├── main.ts           # Main entry point
│   ├── preload.ts        # Preload script
│   └── utils/            # Electron utilities
│       ├── logger.ts     # Logging utility
│       └── config.ts     # Configuration management
├── src/                  # Vue 3 frontend
│   ├── components/       # Vue components
│   ├── views/            # Page views
│   ├── stores/           # Pinia stores
│   ├── services/         # Business logic
│   ├── api/              # API clients
│   ├── types/            # TypeScript definitions
│   ├── App.vue           # Root component
│   └── main.ts           # Vue entry point
├── backend/              # Fastify backend API
│   ├── app.ts            # Fastify application
│   ├── routes/           # API routes
│   ├── services/         # Backend services
│   └── utils/            # Backend utilities
├── database/             # Database management
│   ├── schema.ts         # Database schema definitions
│   ├── migrations/       # Migration files
│   └── sqlite.ts         # SQLite initialization
├── tests/                # Test files
│   ├── unit/             # Unit tests
│   └── integration/      # Integration tests
├── .env.example          # Environment variables example
├── .gitignore            # Git ignore rules
├── package.json          # Project dependencies
├── tsconfig.json         # TypeScript configuration
├── vite.config.ts        # Vite configuration
└── README.md             # This file
```

## Configuration

### Environment Variables

Create a `.env` file based on `.env.example`:

```env
VITE_API_BASE_URL=http://localhost:3000
VITE_LOG_LEVEL=debug
SQLITE_DB_PATH=./app-data/app.db
NODE_ENV=development
```

### Database Configuration

The SQLite database is stored in the `app-data` directory by default. You can customize the path via the `SQLITE_DB_PATH` environment variable.

## Database Schema

### Profiles

Browser profiles with fingerprint and proxy configurations.

- `id`: Unique identifier (UUID)
- `name`: Profile name
- `fingerprint`: JSON fingerprint data
- `proxy`: JSON proxy configuration
- `userDataDir`: User data directory path
- `status`: Profile status (idle, running, stopped)

### Proxies

Proxy configurations for profiles.

- `id`: Unique identifier
- `protocol`: Proxy type (http, socks5)
- `host`: Proxy host
- `port`: Proxy port
- `username/password`: Optional authentication
- `isAlive`: Proxy health status

### Groups

Organize profiles into groups.

- `id`: Unique identifier
- `name`: Group name
- `description`: Optional description
- `color`: Color for UI display
- `profileCount`: Number of profiles in group

### Tasks

Track automation tasks.

- `id`: Unique identifier
- `type`: Task type
- `profileId`: Associated profile
- `status`: Task status (pending, running, completed, failed)
- `config`: Task configuration
- `result`: Task result data

## API Documentation

### Profile Endpoints

- `GET /api/v1/profiles` - List all profiles
- `GET /api/v1/profiles/:id` - Get profile by ID
- `POST /api/v1/profiles` - Create new profile
- `PATCH /api/v1/profiles/:id` - Update profile
- `DELETE /api/v1/profiles/:id` - Delete profile

### Proxy Endpoints

- `GET /api/v1/proxies` - List all proxies
- `POST /api/v1/proxies` - Create new proxy
- `PATCH /api/v1/proxies/:id` - Update proxy
- `DELETE /api/v1/proxies/:id` - Delete proxy

### Group Endpoints

- `GET /api/v1/groups` - List all groups
- `POST /api/v1/groups` - Create new group
- `PATCH /api/v1/groups/:id` - Update group
- `DELETE /api/v1/groups/:id` - Delete group

## Development Guide

### Adding New Features

1. **Type Definitions**: Add types to `src/types/`
2. **Database Schema**: Update `database/schema.ts`
3. **API Layer**: Create API clients in `src/api/`
4. **Services**: Implement business logic in `src/services/`
5. **Components**: Build UI components in `src/components/`
6. **IPC Handlers**: Add IPC handlers in `electron/main.ts`

### Code Style

- Use TypeScript strict mode
- Follow ESLint rules
- Use Prettier for formatting
- Write meaningful commit messages
- Add tests for new features

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License - see LICENSE file for details.

## Support

For issues, questions, or contributions, please open an issue on GitHub.

## Acknowledgments

- Built with [Electron](https://www.electronjs.org/)
- UI powered by [Vue 3](https://vuejs.org/)
- Backend API with [Fastify](https://www.fastify.io/)
- Database via [SQLite](https://www.sqlite.org/)
