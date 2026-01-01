# Antidetect Fingerprint Browser

<div align="center">

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-green.svg)
![Electron](https://img.shields.io/badge/electron-28.0-yellow.svg)
![Vue](https://img.shields.io/badge/vue-3.3-4FC08D.svg)

**An open-source anti-detect fingerprint browser for multi-account isolation and privacy protection.**

[AdsPower](https://adspower.net/) • [BitBrowser](https://bitbrowser.net/) • Similar functionality

</div>

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
- [Project Structure](#-project-structure)
- [Development](#-development)
- [Building](#-building)
- [Database Schema](#-database-schema)
- [API Documentation](#-api-documentation)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ Features

### 🔒 Fingerprint Spoofing
- Customizable browser fingerprints (User-Agent, Canvas, WebGL, Audio, etc.)
- Screen resolution and timezone randomization
- Hardware concurrency and device memory spoofing
- Font fingerprinting protection

### 🌐 Proxy Support
- Multiple proxy protocols (HTTP, SOCKS5)
- Proxy verification and health checking
- Batch proxy import/export
- Automatic proxy rotation (coming soon)

### 📂 Account Isolation
- Complete user data isolation per profile
- Separate browser storage and cookies
- Independent browser sessions

### ⚡ Automation
- Task scheduling and automation
- API integration for programmatic control
- Batch operations support

### 🎨 Modern UI
- Dark theme optimized interface
- Responsive design
- Real-time status monitoring

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|------------|
| Core Framework | Electron + TypeScript |
| Desktop Build | Vite |
| Frontend | Vue 3 + TypeScript |
| State Management | Pinia |
| Backend API | Fastify |
| Database | SQLite3 |
| Styling | Tailwind CSS |
| HTTP Client | Axios |

---

## 🚀 Getting Started

### Prerequisites

- Node.js >= 18.0.0
- npm or yarn
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-org/antidetect-fingerprint-browser.git
   cd antidetect-fingerprint-browser
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env with your preferences
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Start Electron app** (in another terminal)
   ```bash
   npm run dev:electron
   ```

---

## 📁 Project Structure

```
antidetect-fingerprint-browser/
├── electron/                 # Electron main process
│   ├── main.ts              # App entry point, window creation, IPC handlers
│   ├── preload.ts           # Secure IPC bridge to renderer
│   └── utils/
│       ├── config.ts        # Configuration management
│       └── logger.ts        # Logging utilities (Winston)
├── src/                     # Vue frontend application
│   ├── components/          # Reusable Vue components
│   ├── views/               # Page components
│   ├── stores/              # Pinia state stores
│   ├── services/            # Business logic services
│   ├── api/                 # API client functions
│   ├── types/               # TypeScript type definitions
│   ├── App.vue              # Root component
│   ├── main.ts              # Vue app entry
│   └── style.css            # Global styles
├── backend/                 # Fastify API server
│   ├── app.ts               # Server configuration
│   └── routes/              # API route handlers
│       ├── profiles.ts      # Profile CRUD operations
│       ├── proxies.ts       # Proxy management
│       ├── groups.ts        # Group management
│       ├── tasks.ts         # Task automation
│       └── settings.ts      # Settings management
├── database/                # SQLite database
│   ├── sqlite.ts            # Database connection & utilities
│   ├── schema.ts            # Schema definitions & migrations
│   └── migrations/          # Database migrations
├── tests/                   # Test files
│   ├── unit/                # Unit tests
│   └── integration/         # Integration tests
├── .env.example             # Environment variables template
├── .gitignore
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── README.md
```

---

## 💻 Development

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite development server |
| `npm run dev:electron` | Start Electron app (after dev server) |
| `npm run build` | Build for production (web + electron) |
| `npm run build:web` | Build web frontend only |
| `npm run build:electron` | Build Electron app only |
| `npm run preview` | Preview production build |
| `npm run test` | Run all tests |
| `npm run test:unit` | Run unit tests |
| `npm run test:integration` | Run integration tests |
| `npm run lint` | Lint and fix code |
| `npm run typecheck` | TypeScript type checking |

### Code Style

- **TypeScript**: Strict mode enabled
- **Linting**: ESLint + TypeScript ESLint
- **Formatting**: Prettier
- **Commits**: Conventional Commits

---

## 🏗 Building

### Production Build

```bash
# Build both web and Electron
npm run build

# Build Electron installer (requires electron-builder)
npm run build:electron
```

### Platform-specific Builds

```bash
# Windows
npm run build:electron -- --win

# macOS
npm run build:electron -- --mac

# Linux
npm run build:electron -- --linux
```

---

## 🗄 Database Schema

### Main Tables

| Table | Description |
|-------|-------------|
| `profiles` | Browser profile configurations |
| `proxies` | Proxy server configurations |
| `groups` | Profile grouping |
| `profile_groups` | Profile-Group many-to-many relationship |
| `tasks` | Automation tasks |
| `browser_instances` | Running browser instances |
| `settings` | Application settings |
| `users` | User accounts (future) |

### Profile Structure

```typescript
interface Profile {
  id: string              // UUID
  name: string            // Unique profile name
  fingerprint: Fingerprint // Browser fingerprint config
  proxy: ProxyConfig      // Proxy configuration
  userDataDir: string     // Isolated user data path
  status: 'idle' | 'running' | 'stopped'
  groupId?: string        // Optional group association
  createdAt: Date
  updatedAt: Date
}
```

---

## 📡 API Documentation

### Base URL

```
http://localhost:3000/api/v1
```

### Endpoints

#### Profiles

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/profiles` | List all profiles |
| GET | `/profiles/:id` | Get single profile |
| POST | `/profiles` | Create profile |
| PUT | `/profiles/:id` | Update profile |
| DELETE | `/profiles/:id` | Delete profile |
| POST | `/profiles/:id/start` | Start browser |
| POST | `/profiles/:id/stop` | Stop browser |
| POST | `/profiles/:id/duplicate` | Duplicate profile |

#### Proxies

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/proxies` | List all proxies |
| GET | `/proxies/:id` | Get single proxy |
| POST | `/proxies` | Create proxy |
| PUT | `/proxies/:id` | Update proxy |
| DELETE | `/proxies/:id` | Delete proxy |
| POST | `/proxies/:id/verify` | Verify proxy |
| POST | `/proxies/batch/verify` | Batch verify proxies |

#### Groups

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/groups` | List all groups |
| GET | `/groups/:id` | Get single group |
| POST | `/groups` | Create group |
| PUT | `/groups/:id` | Update group |
| DELETE | `/groups/:id` | Delete group |

#### Tasks

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/tasks` | List all tasks |
| GET | `/tasks/:id` | Get single task |
| POST | `/tasks` | Create task |
| PUT | `/tasks/:id` | Update task |
| DELETE | `/tasks/:id` | Delete task |
| POST | `/tasks/:id/start` | Start task |
| POST | `/tasks/:id/cancel` | Cancel task |

#### Settings

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/settings` | Get all settings |
| GET | `/settings/:key` | Get setting by key |
| PUT | `/settings/:key` | Set setting |
| DELETE | `/settings/:key` | Delete setting |

---

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | Backend API URL | `http://localhost:3000` |
| `VITE_LOG_LEVEL` | Logging level | `info` |
| `SQLITE_DB_PATH` | Database file path | `./app-data/app.db` |
| `NODE_ENV` | Environment | `development` |
| `PORT` | API server port | `3000` |
| `HOST` | API server host | `0.0.0.0` |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

Please read [CONTRIBUTING.md](CONTRIBUTING.md) for details on our code of conduct.

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [Electron](https://www.electronjs.org/) - Build cross-platform apps
- [Vue.js](https://vuejs.org/) - Progressive JavaScript Framework
- [Fastify](https://www.fastify.io/) - Fast web framework
- [SQLite](https://www.sqlite.org/) - Lightweight database
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework

---

<div align="center">

**Built with ❤️ for privacy and security**

</div>
