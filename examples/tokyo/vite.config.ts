import { fileURLToPath } from 'node:url';
import remdx from '@nkzw/vite-plugin-remdx';
import react from '@vitejs/plugin-react';
import { defineConfig, searchForWorkspaceRoot } from 'vite-plus';

export default defineConfig({
  fmt: {
    experimentalSortImports: {
      newlinesBetween: false,
    },
    experimentalSortPackageJson: {
      sortScripts: true,
    },
    ignorePatterns: ['dist/', 'index.html', 'pnpm-lock.yaml'],
    singleQuote: true,
  },
  plugins: [remdx(), react({ compiler: true })],
  resolve: {
    dedupe: ['@nkzw/remdx', 'react', 'react-dom'],
  },
  server: {
    fs: {
      // The linked Apollo build serves its fonts from outside this workspace.
      allow: [
        searchForWorkspaceRoot(process.cwd()),
        fileURLToPath(new URL('./fonts/', import.meta.resolve('@nkzw/design/remdx.css'))),
      ],
    },
  },
  staged: {
    '*': 'vp check --fix',
  },
});
