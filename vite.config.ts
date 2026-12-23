import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig(({ command, isPreview }) => ({
  // GitHub Pages sert le site sous https://mafifame.github.io/jobflux/.
  // `vite preview` sert le build : il lui faut la même base.
  base: command === 'build' || isPreview ? '/jobflux/' : '/',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/setupTests.ts',
  },
}))
