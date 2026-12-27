import path from 'node:path'
import { pathToFileURL } from 'node:url'
import type { SsrRendererModulePort } from '../src/application/use-cases/cli/prerenderCli'
import { createPrerenderContainer } from '../src/composition/cli'

async function run() {
  const racine = process.cwd()
  const distDir = path.join(racine, 'dist')
  const ssrEntryPath = path.join(racine, 'node_modules', '.tmp', 'ssr', 'entry-server.js')

  const ssr = (await import(pathToFileURL(ssrEntryPath).href)) as SsrRendererModulePort
  const { executerPrerender } = createPrerenderContainer()
  const bilan = await executerPrerender.execute({ distDir, ssr })

  console.log(
    `Pré-rendu SEO & IA terminé : ${bilan.routesCount} pages canoniques + 404.html + sitemap.xml + robots.txt + llms.txt + llms-full.txt + ${bilan.markdownMirrorsCount} miroirs Markdown + comparateur-2027.json (${bilan.siteUrl})`,
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
