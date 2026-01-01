# Antidetect Fingerprint Browser

An open-source anti-detect fingerprint browser MVP.

## Features
- Multi-account isolation
- Fingerprint spoofing
- Proxy support
- Automation (coming soon)

## Tech Stack
- **Core**: Electron + TypeScript
- **Frontend**: Vue 3 + Pinia + Tailwind CSS
- **Database**: SQLite3
- **Backend**: Fastify (integrating)
- **Build**: Vite

## Project Structure
- `electron/`: Main process and Electron utilities
- `src/`: Renderer process (Vue 3)
- `backend/`: Fastify backend service
- `database/`: SQLite schema and initialization
- `app-data/`: Local data storage (profiles, cache, etc.)

## Getting Started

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

## Contributing
Contributions are welcome! Please read the contribution guidelines first.
