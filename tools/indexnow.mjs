/**
 * Pings IndexNow (Bing, Yandex, Seznam) with every URL in the sitemap.
 * Run after a deploy:  node tools/indexnow.mjs
 */
import { readFileSync, readdirSync } from 'node:fs'

const HOST = process.env.INDEXNOW_HOST ?? 'easetask.vercel.app'
const ORIGIN = `https://${HOST}`

const keyFile = readdirSync('public').find((file) => /^[a-f0-9]{32}\.txt$/.test(file))
if (!keyFile) throw new Error('Aucune clé IndexNow trouvée dans public/ (fichier <clé>.txt).')
const token = readFileSync(`public/${keyFile}`, 'utf8').trim()

const sitemap = readFileSync('public/sitemap.xml', 'utf8')
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].trim())
if (urlList.length === 0) throw new Error('Sitemap vide.')

const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host: HOST,
    key: token,
    keyLocation: `${ORIGIN}/${keyFile}`,
    urlList,
  }),
})

console.log(`IndexNow -> ${response.status} ${response.statusText} · ${urlList.length} URLs`)
if (response.status >= 400) console.log(await response.text())
