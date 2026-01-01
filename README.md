# Antidetect Fingerprint Browser MVP

An open-source anti-detect fingerprint browser built with Electron, Vue 3, TypeScript, and SQLite.

## Features (Roadmap)
- [x] Basic Project Structure
- [x] Database Schema & SQLite Integration
- [x] Electron Main & Preload Process setup
- [ ] Profile Management (CRUD)
- [ ] Browser Fingerprinting Masking
- [ ] Proxy Support (HTTP/SOCKS5)
- [ ] Fastify Backend Integration
- [ ] Vue 3 Dashboard

## Project Structure
```
antidetect-fingerprint-browser/
├── electron/
│   ├── main.ts              # Electron Main Process
│   ├── preload.ts           # Preload Script
│   └── utils/               # Electron Utilities (Logger, Config)
├── src/
│   ├── components/          # Vue Components
│   ├── views/               # Views/Pages
│   ├── stores/              # Pinia Stores
│   ├── services/            # Business Logic Services
│   ├── api/                 # API Calls
│   ├── types/               # TS Type Definitions
│   ├── App.vue              # Root Component
│   └── main.ts              # Vue Entry
├── backend/                 # Fastify Backend (Coming Soon)
├── database/
│   ├── schema.ts            # SQL Schema Definitions
│   ├── sqlite.ts            # SQLite Management
│   └── migrations/          # Migration Scripts
├── app-data/                # Local database & config storage
└── tests/                   # Unit & Integration Tests
```

## Quick Start

### Prerequisites
- Node.js >= 18.x

### Installation
```bash
npm install
```

### Development
```bash
npm run dev
```

### Build
```bash
npm run build
```

## Configuration
Copy `.env.example` to `.env` and adjust the values as needed.

## License
MIT
