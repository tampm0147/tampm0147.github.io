import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Each course notes the archive folder its sources were checked against. That is for the
// authors and the tests, not for the public bundle.
const dropSourceFolders = {
  name: 'drop-source-folders',
  enforce: 'pre', // while the text is still as written
  transform(code, id) {
    if (!id.endsWith('/src/data/curriculum.js')) return null
    return { code: code.replace(/^\s*sourceFolder: '[^']*',\r?\n/gm, ''), map: null }
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    dropSourceFolders,
    react(),
    tailwindcss()
  ]
})
