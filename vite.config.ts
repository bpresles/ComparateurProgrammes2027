import { Buffer } from 'node:buffer'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

interface ApiTarget {
  modulePath: string
  filePath: string
  request: Request
}

type ApiModule = {
  GET: (request: Request) => Response | Promise<Response>
  HEAD?: (request: Request) => Response | Promise<Response>
}

const REGEX_ROUTE_PODIUM = /^\/(?:qui-veut-etre-mon-president|p)\/([^/]+)\/?$/
const REGEX_ROUTE_OG_PNG = /^\/og\/podium\/([^/]+)\/card\.png$/

function resolveApiTarget(req: IncomingMessage): ApiTarget | null {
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
  const podiumToken = matchPodium?.[1]
  if (podiumToken !== undefined) {
    const targetUrl = new URL('/api/podium', origin)
    incoming.searchParams.forEach((value, key) => {
      targetUrl.searchParams.append(key, value)
    })
    let token: string
    try {
      token = decodeURIComponent(podiumToken)
    } catch {
      token = podiumToken
    }
    targetUrl.searchParams.set('r', token)
    return {
      modulePath: '/api/podium.ts',
      filePath: 'api/podium.ts',
      request: new Request(targetUrl.toString(), { method }),
    }
  }

  const matchOgPng = REGEX_ROUTE_OG_PNG.exec(incoming.pathname)
  const ogPngToken = matchOgPng?.[1]
  if (ogPngToken !== undefined) {
    const targetUrl = new URL('/api/og-podium', origin)
    let token: string
    try {
      token = decodeURIComponent(ogPngToken)
    } catch {
      token = ogPngToken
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

async function sendWebResponse(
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
        const cible = resolveApiTarget(req)
        if (!cible) {
          next()
          return
        }
        void (async () => {
          try {
            const mod = (await server.ssrLoadModule(cible.modulePath)) as ApiModule
            const handler = req.method === 'HEAD' ? (mod.HEAD ?? mod.GET) : mod.GET
            const response = await handler(cible.request)
            await sendWebResponse(req, res, response)
          } catch (err) {
            next(err)
          }
        })()
      })
    },
    configurePreviewServer(server) {
      const isBunRuntime = typeof (globalThis as { Bun?: unknown }).Bun === 'object'
      if (!isBunRuntime) {
        server.config.logger.warn(
          '[og-podium-dev-middleware] Les routes preview /api/*, /p/* et /og/podium/* nécessitent Bun (`bun run preview`) pour charger directement les fonctions TypeScript ESM.',
        )
      }
      server.middlewares.use((req, res, next) => {
        const cible = resolveApiTarget(req)
        if (!cible) {
          next()
          return
        }
        if (!isBunRuntime) {
          res.statusCode = 501
          res.setHeader('Content-Type', 'text/plain; charset=utf-8')
          res.end(
            req.method === 'HEAD'
              ? undefined
              : 'Preview des fonctions api/*.ts indisponible hors Bun : utilisez `bun run preview`.',
          )
          return
        }
        void (async () => {
          try {
            const urlModule = pathToFileURL(resolve(process.cwd(), cible.filePath)).href
            const mod = (await import(urlModule)) as ApiModule
            const handler = req.method === 'HEAD' ? (mod.HEAD ?? mod.GET) : mod.GET
            const response = await handler(cible.request)
            await sendWebResponse(req, res, response)
          } catch (err) {
            next(err)
          }
        })()
      })
    },
  }
}

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss(), ogPodiumDevPlugin()],
  build: isSsrBuild
    ? undefined
    : {
        rolldownOptions: {
          output: {
            codeSplitting: {
              groups: [
                {
                  name: 'vendor',
                  test: /node_modules[\\/]/,
                  priority: 30,
                },
                {
                  name: 'data-categories',
                  test: /thematicPrograms[\\/]categories\.ts$/,
                  priority: 25,
                },
                {
                  name: 'data-programs-economy',
                  test: /thematicPrograms[\\/](?:polony[\\/])?(?:shared|economy|employment|publicFinances|pensions)\.ts$/,
                  priority: 20,
                },
                {
                  name: 'data-programs-social',
                  test: /thematicPrograms[\\/](?:polony[\\/])?(?:ecology|education|health|housing|family|society)\.ts$/,
                  priority: 20,
                },
                {
                  name: 'data-programs-regalian',
                  test: /thematicPrograms[\\/](?:polony[\\/])?(?:democracy|culture|defense|security|justice|immigration|territories|foreignAffairs)\.ts$/,
                  priority: 20,
                },
                {
                  name: 'data-sources',
                  test: /adapters[\\/]secondary[\\/]static[\\/]data[\\/]sources\.ts$/,
                  priority: 20,
                },
                {
                  name: 'data-precedents',
                  test: /adapters[\\/]secondary[\\/]static[\\/]data[\\/]sectoralPrecedents\.ts$/,
                  priority: 20,
                },
                {
                  name: 'data-references',
                  test: /adapters[\\/]secondary[\\/]static[\\/]data[\\/](?:disputes|taxBrackets|historicalPrecedents|baseline|distribution|modelParameters|referenceTaxation)\.ts$|adapters[\\/]secondary[\\/]static[\\/]data[\\/]candidates[\\/]/,
                  priority: 20,
                },
              ],
            },
          },
        },
      },
}))
