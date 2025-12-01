#!/usr/bin/env node

/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync, readFileSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load .env file
const envPath = join(__dirname, '.env');
if (existsSync(envPath)) {
  const envContent = readFileSync(envPath, 'utf-8');
  const envLines = envContent.split('\n');

  for (const line of envLines) {
    // Skip empty lines and comments
    if (!line.trim() || line.trim().startsWith('#')) {
      continue;
    }

    // Parse KEY=VALUE
    const match = line.match(/^([^=]+)=(.*)$/);
    if (match) {
      const key = match[1].trim();
      const value = match[2].trim();
      // Only set if not already in environment
      if (!process.env[key]) {
        process.env[key] = value;
      }
    }
  }
}

// Check if RENDER_API_KEY is set
if (!process.env.RENDER_API_KEY) {
  console.error('Error: RENDER_API_KEY is not set.');
  console.error('Please create a .env file with your Render.com API key.');
  console.error('You can copy .env.example to .env and fill in your API key.');
  process.exit(1);
}

// Start mcp-remote with the loaded environment
// Use command string with shell: true for proper argument handling
const authHeader = `Authorization: Bearer ${process.env.RENDER_API_KEY}`;
const command = `npx mcp-remote https://mcp.render.com/mcp --header "${authHeader}"`;

const child = spawn(command, {
  stdio: 'inherit',
  env: process.env,
  shell: true,
});

child.on('exit', (code) => {
  process.exit(code || 0);
});
