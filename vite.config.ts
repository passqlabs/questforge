import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    // Tests use explicit imports (`import { describe, it, expect } from 'vitest'`),
    // so ambient globals are intentionally off — keeps test files self-describing.
    environment: 'node',
  },
});
