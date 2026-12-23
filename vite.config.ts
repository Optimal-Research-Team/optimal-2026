import { defineConfig } from 'vite'
/** The first page should not wait in line. The styles travel inside the page itself, and the script, the letters and the first picture are all sent for at once instead of one after the other. */
const first = {
  name: 'first', enforce: 'post', transformIndexHtml: { order: 'post', handler(html, { bundle }) {
    if (!bundle) return html; const all = Object.values(bundle), css = all.find(f => f.fileName.endsWith('.css')), main = all.find(f => f.type === 'chunk' && f.name === 'main'), fonts = all.filter(f => f.fileName.endsWith('.woff2'))
    const style = String(css.source).replace(/url\((?!data:)(?:\.\/)?([^)]+)\)/g, 'url(./assets/$1)'); delete bundle[css.fileName]
    return html.replace(/<link rel="stylesheet"[^>]*>/, '').replace('</title>', `</title>\n<link rel="modulepreload" crossorigin href="./${main.fileName}">` + fonts.map(f => `<link rel="preload" as="font" type="font/woff2" crossorigin href="./${f.fileName}">`).join('')).replace('</head>', () => `<style>${style}</style>\n</head>`)
  } },
}
export default defineConfig({ base: './', plugins: [first], build: { target: 'es2020', assetsInlineLimit: 0, cssCodeSplit: false, modulePreload: { polyfill: false } } })
