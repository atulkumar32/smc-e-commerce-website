import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

function muiShimPlugin() {
  const materialPath = path.resolve(__dirname, 'src/shims/mui/material.jsx')
  const stylesPath = path.resolve(__dirname, 'src/shims/mui/styles.js')
  const iconsPath = path.resolve(__dirname, 'src/shims/mui/icons.jsx')
  const emotionPath = path.resolve(__dirname, 'src/shims/mui/emotion.js')

  return {
    name: 'mui-shim-plugin',
    enforce: 'pre' as const,
    resolveId(id: string) {
      if (id === '@mui/material/styles') {
        return stylesPath
      }
      if (id.startsWith('@mui/material/')) {
        const comp = id.replace('@mui/material/', '')
        return `\0virtual:mui-subpath:${comp}`
      }
      if (id === '@mui/material') {
        return materialPath
      }
      if (id === '@emotion/react' || id === '@emotion/styled') {
        return emotionPath
      }
      if (id.startsWith('@mui/icons-material/')) {
        const iconName = id.replace('@mui/icons-material/', '')
        return `\0virtual:mui-icon:${iconName}`
      }
      if (id === '@mui/icons-material') {
        return iconsPath
      }
      return null
    },
    load(id: string) {
      if (id.startsWith('\0virtual:mui-subpath:')) {
        const comp = id.replace('\0virtual:mui-subpath:', '')
        return `
          import * as Mui from '/src/shims/mui/material.jsx';
          const Component = Mui['${comp}'] || Mui.Box;
          export default Component;
          export * from '/src/shims/mui/material.jsx';
        `
      }
      if (id.startsWith('\0virtual:mui-icon:')) {
        const iconName = id.replace('\0virtual:mui-icon:', '')
        return `
          import { getIcon } from '/src/shims/mui/icons.jsx';
          const Icon = getIcon('${iconName}');
          export default Icon;
          export { Icon as ${iconName} };
        `
      }
      return null
    }
  }
}

// https://vite.dev/config/
export default defineConfig({
  base: '/',
  resolve: {
    alias: [
      { find: /^@mui\/material\/styles$/, replacement: path.resolve(__dirname, 'src/shims/mui/styles.js') },
      { find: /^@mui\/material$/, replacement: path.resolve(__dirname, 'src/shims/mui/material.jsx') },
      { find: /^@mui\/icons-material$/, replacement: path.resolve(__dirname, 'src/shims/mui/icons.jsx') },
      { find: /^@emotion\/react$/, replacement: path.resolve(__dirname, 'src/shims/mui/emotion.js') },
      { find: /^@emotion\/styled$/, replacement: path.resolve(__dirname, 'src/shims/mui/emotion.js') },
    ]
  },
  optimizeDeps: {
    exclude: ['@mui/material', '@mui/icons-material', '@emotion/react', '@emotion/styled']
  },
  plugins: [
    muiShimPlugin(),
    react()
  ],
  server: {
    proxy: {
      '/smc': {
        target: 'http://localhost',
        changeOrigin: true,
      },
    },
  },
})
