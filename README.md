# AntiDetect Fingerprint Browser

A powerful anti-detect fingerprint browser with multi-account isolation, fingerprint masking, proxy support, and automation capabilities. Similar to AdsPower and BitBrowser.

## Features

- **Multi-Account Isolation**: Manage multiple browser profiles with complete isolation
- **Fingerprint Masking**: Customize browser fingerprints to avoid detection
- **Proxy Support**: HTTP and SOCKS5 proxy support for each profile
- **Group Management**: Organize profiles into groups for better management
- **Task Automation**: Schedule and automate browser tasks
- **SQLite Database**: Lightweight and fast local database
- **Cross-Platform**: Works on Windows, macOS, and Linux

## Tech Stack

- **Core Framework**: Electron + TypeScript
- **Desktop Build**: Vite
- **Backend Service**: Node.js + Fastify
- **Database**: SQLite3
- **Frontend**: Vue 3 + TypeScript
- **State Management**: Pinia
- **Styling**: TailwindCSS (ready to integrate)

## Project Structure

```
antidetect-fingerprint-browser/
├── electron/              # Electron main process
│   ├── main.ts           # Main process entry
│   ├── preload.ts        # Preload script
│   └── utils/            # Utilities
│       ├── logger.ts     # Logging
│       └── config.ts     # Configuration
├── src/                  # Vue frontend
│   ├── components/       # Vue components
│   ├── views/            # Pages
│   ├── stores/           # Pinia stores
│   ├── services/         # Business logic
│   ├── api/              # API clients
│   ├── types/            # TypeScript types
│   ├── App.vue           # Root component
│   └── main.ts           # Vue entry
├── backend/              # Fastify backend
│   ├── app.ts            # Fastify app
│   ├── routes/           # API routes
│   ├── services/         # Business logic
│   ├── models/           # Data models
│   └── utils/            # Utilities
├── database/             # Database layer
│   ├── schema.ts         # Database schema
│   ├── migrations/       # Migrations
│   └── sqlite.ts         # SQLite wrapper
├── tests/                # Tests
│   ├── unit/             # Unit tests
│   └── integration/      # Integration tests
└── configuration files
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

3. Configure environment variables:
```bash
cp .env.example .env
```

Edit `.env` to customize your settings:
```env
VITE_API_BASE_URL=http://localhost:3000
VITE_LOG_LEVEL=debug
SQLITE_DB_PATH=./app-data/app.db
NODE_ENV=development
```

### Development

Run the development server:
```bash
npm run dev
```

This will start:
- Vite dev server on port 5173
- Electron window
- SQLite database initialized automatically

### Building

Build for production:
```bash
npm run build
```

This will create:
- `dist/` - Built frontend
- `dist-electron/` - Built Electron main process
- Platform-specific installer (via electron-builder)

### Testing

Run tests:
```bash
npm test
```

Run tests with coverage:
```bash
npm run test:coverage
```

### Linting

Run ESLint:
```bash
npm run lint
```

Fix linting issues:
```bash
npm run lint:fix
```

## Database Schema

### Profiles
- `id`: UUID
- `name`: Profile name (unique)
- `fingerprint`: JSON fingerprint data
- `proxy`: JSON proxy configuration
- `userDataDir`: User data directory path
- `status`: idle | running | stopped
- `createdAt`: Timestamp
- `updatedAt`: Timestamp

### Proxies
- `id`: UUID
- `protocol`: http | socks5
- `host`: Proxy host
- `port`: Proxy port
- `username`: Optional username
- `password`: Optional password
- `verifyAt`: Verification timestamp
- `isAlive`: Boolean (stored as integer)
- `failureCount`: Number of consecutive failures
- `lastTestedAt`: Last test timestamp
- `createdAt`: Timestamp
- `updatedAt`: Timestamp

### Groups
- `id`: UUID
- `name`: Group name (unique)
- `description`: Optional description
- `color`: Optional color code
- `profileCount`: Number of profiles in group
- `createdAt`: Timestamp
- `updatedAt`: Timestamp

### Profile_Groups (Junction Table)
- `profileId`: UUID (foreign key)
- `groupId`: UUID (foreign key)

### Tasks
- `id`: UUID
- `type`: automation | batch | scheduled
- `status`: pending | running | completed | failed
- `profileId`: UUID (foreign key)
- `config`: JSON configuration
- `result`: JSON result (optional)
- `error`: Error message (optional)
- `createdAt`: Timestamp
- `updatedAt`: Timestamp
- `startedAt`: Start timestamp (optional)
- `completedAt`: Completion timestamp (optional)

### Settings
- `key`: Setting key (primary)
- `value`: Setting value
- `updatedAt`: Timestamp

## API Reference

### Profiles API

- `GET /profiles` - Get all profiles
- `GET /profiles/:id` - Get profile by ID
- `POST /profiles` - Create new profile
- `PUT /profiles/:id` - Update profile
- `DELETE /profiles/:id` - Delete profile
- `POST /profiles/:id/start` - Start profile
- `POST /profiles/:id/stop` - Stop profile

### Proxies API

- `GET /proxies` - Get all proxies
- `GET /proxies/:id` - Get proxy by ID
- `POST /proxies` - Create new proxy
- `PUT /proxies/:id` - Update proxy
- `DELETE /proxies/:id` - Delete proxy
- `POST /proxies/:id/test` - Test proxy connection
- `POST /proxies/testAll` - Test all proxies

### Groups API

- `GET /groups` - Get all groups
- `GET /groups/:id` - Get group by ID
- `POST /groups` - Create new group
- `PUT /groups/:id` - Update group
- `DELETE /groups/:id` - Delete group
- `POST /groups/:id/profiles/:profileId` - Add profile to group
- `DELETE /groups/:id/profiles/:profileId` - Remove profile from group

### Tasks API

- `GET /tasks` - Get all tasks
- `GET /tasks/:id` - Get task by ID
- `POST /tasks` - Create new task
- `PUT /tasks/:id` - Update task
- `DELETE /tasks/:id` - Delete task
- `POST /tasks/:id/start` - Start task
- `POST /tasks/:id/stop` - Stop task

### Database API

- `POST /database/backup` - Backup database
- `POST /database/restore` - Restore database from backup

## IPC Communication

The application uses Electron IPC for communication between the main and renderer processes. All IPC channels are defined in `src/types/ipc.ts`:

### Profile Channels
- `profile:getAll` - Get all profiles
- `profile:getById` - Get profile by ID
- `profile:create` - Create profile
- `profile:update` - Update profile
- `profile:delete` - Delete profile
- `profile:start` - Start profile
- `profile:stop` - Stop profile

### Proxy Channels
- `proxy:getAll` - Get all proxies
- `proxy:getById` - Get proxy by ID
- `proxy:create` - Create proxy
- `proxy:update` - Update proxy
- `proxy:delete` - Delete proxy
- `proxy:test` - Test proxy
- `proxy:testAll` - Test all proxies

### Group Channels
- `group:getAll` - Get all groups
- `group:getById` - Get group by ID
- `group:create` - Create group
- `group:update` - Update group
- `group:delete` - Delete group
- `group:addProfile` - Add profile to group
- `group:removeProfile` - Remove profile from group

## Configuration

Configuration is managed through environment variables and the `.env` file. The configuration system is implemented in `electron/utils/config.ts`.

Available configuration options:

- `VITE_API_BASE_URL` - API base URL (default: http://localhost:3000)
- `VITE_LOG_LEVEL` - Logging level (default: debug)
- `SQLITE_DB_PATH` - SQLite database path (default: ./app-data/app.db)
- `NODE_ENV` - Environment mode (development/production)

## Logging

The application uses Pino for logging. Logs are configured in `electron/utils/logger.ts`:

- Development: Console output with pretty formatting
- Production: File output with log rotation
- Log levels: fatal, error, warn, info, debug, trace

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Code Style

- TypeScript strict mode enabled
- ESLint for code linting
- Prettier for code formatting
- Follow existing code patterns and conventions

## License

MIT License - see LICENSE file for details

## Acknowledgments

- Inspired by AdsPower and BitBrowser
- Built with Electron, Vue 3, and TypeScript
- Database powered by SQLite3

## Roadmap

- [ ] Advanced fingerprint masking options
- [ ] Browser extension support
- [ ] Cloud synchronization
- [ ] Team collaboration features
- [ ] Advanced automation scripting
- [ ] Mobile app support
- [ ] WebRTC protection
- [ ] Canvas fingerprint masking
- [ ] WebGL fingerprint masking
- [ ] Audio fingerprint masking
- [ ] Font fingerprint masking

## Support

For issues, questions, or contributions, please open an issue on GitHub.
