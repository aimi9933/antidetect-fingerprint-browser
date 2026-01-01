#!/usr/bin/env node

/**
 * Quick verification script for MVP setup
 */

import { existsSync, readFileSync } from 'fs';
import { resolve } from 'path';

console.log('🔍 Verifying MVP Setup...\n');

const checks = [
  {
    name: 'package.json',
    path: 'package.json',
    required: true,
  },
  {
    name: 'tsconfig.json',
    path: 'tsconfig.json',
    required: true,
  },
  {
    name: 'vite.config.ts',
    path: 'vite.config.ts',
    required: true,
  },
  {
    name: 'vitest.config.ts',
    path: 'vitest.config.ts',
    required: true,
  },
  {
    name: '.env.example',
    path: '.env.example',
    required: true,
  },
  {
    name: '.gitignore',
    path: '.gitignore',
    required: true,
  },
  {
    name: 'README.md',
    path: 'README.md',
    required: true,
  },
  {
    name: 'Database schema',
    path: 'database/schema.ts',
    required: true,
  },
  {
    name: 'SQLite connection',
    path: 'database/sqlite.ts',
    required: true,
  },
  {
    name: 'Electron main',
    path: 'electron/main.ts',
    required: true,
  },
  {
    name: 'Electron preload',
    path: 'electron/preload.ts',
    required: true,
  },
  {
    name: 'Logger utility',
    path: 'electron/utils/logger.ts',
    required: true,
  },
  {
    name: 'Config utility',
    path: 'electron/utils/config.ts',
    required: true,
  },
  {
    name: 'Backend app',
    path: 'backend/app.ts',
    required: true,
  },
  {
    name: 'Vue app',
    path: 'src/App.vue',
    required: true,
  },
  {
    name: 'Vue main',
    path: 'src/main.ts',
    required: true,
  },
  {
    name: 'Profile types',
    path: 'src/types/profile.ts',
    required: true,
  },
  {
    name: 'Proxy types',
    path: 'src/types/proxy.ts',
    required: true,
  },
  {
    name: 'Group types',
    path: 'src/types/group.ts',
    required: true,
  },
  {
    name: 'API types',
    path: 'src/types/api.ts',
    required: true,
  },
  {
    name: 'IPC types',
    path: 'src/types/ipc.ts',
    required: true,
  },
  {
    name: 'Tailwind config',
    path: 'tailwind.config.js',
    required: true,
  },
  {
    name: 'PostCSS config',
    path: 'postcss.config.js',
    required: true,
  },
  {
    name: 'ESLint config',
    path: '.eslintrc.json',
    required: true,
  },
  {
    name: 'Prettier config',
    path: '.prettierrc',
    required: true,
  },
  {
    name: 'Example test',
    path: 'tests/unit/example.test.ts',
    required: true,
  },
];

let passed = 0;
let failed = 0;

for (const check of checks) {
  const filePath = resolve(process.cwd(), check.path);
  const exists = existsSync(filePath);

  if (exists) {
    console.log(`✅ ${check.name}`);
    passed++;
  } else {
    console.log(`❌ ${check.name} - Missing: ${check.path}`);
    if (check.required) failed++;
  }
}

console.log(`\n📊 Results: ${passed}/${checks.length} checks passed`);

if (failed === 0) {
  console.log('\n🎉 All MVP setup files verified successfully!');
  console.log('\n📝 Next steps:');
  console.log('   1. Run: npm install');
  console.log('   2. Run: npm run dev');
  console.log('   3. Run: npm run lint');
  process.exit(0);
} else {
  console.log(`\n⚠️  ${failed} required files are missing!`);
  process.exit(1);
}
