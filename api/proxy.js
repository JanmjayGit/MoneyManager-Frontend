import process from 'node:process'
import { Buffer } from 'node:buffer'

// Keep the upstream URL server-side and forward only the API headers the SPA uses.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store')
  const base = process.env.API_BASE_URL || process.env.VITE_API_URL
  if (!base) return res.status(503).json({ message: 'API unavailable' })

  const { route, ...query } = req.query
  if (typeof route !== 'string' || !/^[a-zA-Z0-9_-]+(\/[a-zA-Z0-9_-]+)*$/.test(route)) {
    return res.status(400).end()
  }

  try {
    const url = new URL(base.replace(/\/+$/, '') + '/' + route)
    for (const [key, value] of Object.entries(query)) {
      for (const item of [value].flat()) url.searchParams.append(key, item)
    }
    const headers = new Headers()
    for (const name of ['authorization', 'accept', 'content-type']) {
      if (req.headers[name]) headers.set(name, req.headers[name])
    }
    const body = ['GET', 'HEAD'].includes(req.method) ? undefined : req.body
    const response = await fetch(url, {
      method: req.method,
      headers,
      body: typeof body === 'object' && !Buffer.isBuffer(body) ? JSON.stringify(body) : body,
      redirect: 'error',
    })
    const data = Buffer.from(await response.arrayBuffer())
    for (const name of ['content-type', 'content-disposition']) {
      if (response.headers.has(name)) res.setHeader(name, response.headers.get(name))
    }
    res.status(response.status).end(data)
  } catch {
    res.status(502).json({ message: 'Could not reach the API' })
  }
}
