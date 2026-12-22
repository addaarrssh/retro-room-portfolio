import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { SITE, caseStudies, rolePages } from './src/data/pages.js'

/* Writes one HTML file per page, so each address has its own title and link
   preview, plus sitemap.xml. Without this every page would preview as "/". */
function staticPages() {
  let out
  const escape = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
  const swap = (html, pattern, value) => {
    if (!pattern.test(html)) throw new Error(`index.html no longer matches ${pattern}`)
    return html.replace(pattern, (_, before, after) => before + value + after)
  }
  return {
    name: 'static-pages',
    apply: 'build',
    configResolved: (c) => (out = resolve(c.root, c.build.outDir)),
    closeBundle() {
      const base = readFileSync(resolve(out, 'index.html'), 'utf8')
      const pages = { ...rolePages, ...caseStudies }
      for (const [path, page] of Object.entries(pages)) {
        const title = escape(page.title.includes('Adarsh Sahu') ? page.title : `${page.title} — Adarsh Sahu`)
        const description = escape(page.description)
        let html = swap(base, /(<title>)[^<]*(<\/title>)/, title)
        html = swap(html, /(<meta\s+name="description"\s+content=")[^"]*(")/, description)
        html = swap(html, /(<link rel="canonical" href=")[^"]*(")/, SITE + path)
        html = swap(html, /(<meta property="og:url" content=")[^"]*(")/, SITE + path)
        html = swap(html, /(<meta property="og:title" content=")[^"]*(")/, title)
        html = swap(html, /(<meta\s+property="og:description"\s+content=")[^"]*(")/, description)
        html = swap(html, /(<meta name="twitter:title" content=")[^"]*(")/, title)
        const file = resolve(out, `.${path}/index.html`)
        mkdirSync(dirname(file), { recursive: true })
        writeFileSync(file, html)
      }
      const urls = ['/', ...Object.keys(pages)].map((p) => `  <url><loc>${SITE}${p}</loc></url>`)
      writeFileSync(
        resolve(out, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
      )
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), staticPages()],
  server: { port: 5180 },
})
