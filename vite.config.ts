import { Buffer } from 'node:buffer'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

interface CibleApi {
  modulePath: string
  filePath: string
  request: Request
}

type ModuleApi = {
  GET: (request: Request) => Response | Promise<Response>
  HEAD?: (request: Request) => Response | Promise<Response>
}

const REGEX_ROUTE_PODIUM = /^\/(?:qui-veut-etre-mon-president|p)\/([^/]+)\/?$/
const REGEX_ROUTE_OG_PNG = /^\/og\/podium\/([^/]+)\/card\.png$/

function resoudreCibleApi(req: IncomingMessage): CibleApi | null {
  const method = req.method ?? 'GET'
  if (method !== 'GET' && method !== 'HEAD') return null

  const proto =
    typeof req.headers['x-forwarded-proto'] === 'string'
      ? req.headers['x-forwarded-proto']
      : 'http'
  const host = req.headers.host ?? 'localhost:5173'
  const origin = `${proto}://${host}`
  const incoming = new URL(req.url ?? '/', origin)

  const matchPodium = REGEX_ROUTE_PODIUM.exec(incoming.pathname)
  if (matchPodium) {
    const targetUrl = new URL('/api/podium', origin)
    incoming.searchParams.forEach((value, key) => {
      targetUrl.searchParams.append(key, value)
    })
    let token: string
    try {
      token = decodeURIComponent(matchPodium[1])
    } catch {
      token = matchPodium[1]
    }
    targetUrl.searchParams.set('r', token)
    return {
      modulePath: '/api/podium.ts',
      filePath: 'api/podium.ts',
      request: new Request(targetUrl.toString(), { method }),
    }
  }

  const matchOgPng = REGEX_ROUTE_OG_PNG.exec(incoming.pathname)
  if (matchOgPng) {
    const targetUrl = new URL('/api/og-podium', origin)
    let token: string
    try {
      token = decodeURIComponent(matchOgPng[1])
    } catch {
      token = matchOgPng[1]
    }
    targetUrl.searchParams.set('r', token)
    return {
      modulePath: '/api/og-podium.ts',
      filePath: 'api/og-podium.ts',
      request: new Request(targetUrl.toString(), { method }),
    }
  }

  if (incoming.pathname === '/api/podium') {
    return {
      modulePath: '/api/podium.ts',
      filePath: 'api/podium.ts',
      request: new Request(incoming.toString(), { method }),
    }
  }

  if (incoming.pathname === '/api/og-podium') {
    return {
      modulePath: '/api/og-podium.ts',
      filePath: 'api/og-podium.ts',
      request: new Request(incoming.toString(), { method }),
    }
  }

  return null
}

async function envoyerReponseWeb(
  req: IncomingMessage,
  res: ServerResponse,
  response: Response,
): Promise<void> {
  res.statusCode = response.status
  response.headers.forEach((value, key) => {
    res.setHeader(key, value)
  })
  if (req.method === 'HEAD') {
    res.end()
    return
  }
  const body = Buffer.from(await response.arrayBuffer())
  res.end(body)
}

function ogPodiumDevPlugin(): Plugin {
  return {
    name: 'og-podium-dev-middleware',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const cible = resoudreCibleApi(req)
        if (!cible) {
          next()
          return
        }
        void (async () => {
          try {
            const mod = (await server.ssrLoadModule(cible.modulePath)) as ModuleApi
            const handler = req.method === 'HEAD' ? (mod.HEAD ?? mod.GET) : mod.GET
            const response = await handler(cible.request)
            await envoyerReponseWeb(req, res, response)
          } catch (err) {
            next(err)
          }
        })()
      })
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const cible = resoudreCibleApi(req)
        if (!cible) {
          next()
          return
        }
        void (async () => {
          let mod: ModuleApi
          try {
            const urlModule = pathToFileURL(resolve(process.cwd(), cible.filePath)).href
            mod = (await import(urlModule)) as ModuleApi
          } catch {
            next()
            return
          }
          try {
            const handler = req.method === 'HEAD' ? (mod.HEAD ?? mod.GET) : mod.GET
            const response = await handler(cible.request)
            await envoyerReponseWeb(req, res, response)
          } catch (err) {
            next(err)
          }
        })()
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), ogPodiumDevPlugin()],
})
