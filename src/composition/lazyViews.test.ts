import { describe, expect, it, mock } from 'bun:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import {
  AppContainerProvider,
  useContentContainer,
  useMethodologyContainer,
  useMyCandidateContainer,
  type AppContainer,
  type MethodologyContainer,
  type MyCandidateContainer,
} from '../adapters/primary/web/context/AppContainerContext'
import type {
  CandidateRepositoryPort,
  ProgramRepositoryPort,
  ProposalRepositoryPort,
  SourceRepositoryPort,
} from '../application/ports/repositories'
import { createLazyWebViews, type LazyViewLoaders, type ProgramUseCasesModule } from './lazyViews'

function makeFakeBase(label: string): AppContainer {
  return { label } as unknown as AppContainer
}

function makeFakeContentBase(label: string) {
  const attachHeavy = mock(() => {})
  const base = {
    label,
    repositories: {
      candidates: {} as CandidateRepositoryPort,
    },
    buildPageMetadata: { attachHeavy },
  } as unknown as AppContainer
  return { base, attachHeavy }
}

function makeFakeLoaders(overrides?: Partial<LazyViewLoaders>): {
  loaders: LazyViewLoaders
  seenBases: string[]
} {
  const seenBases: string[] = []
  const readLabel = (base: AppContainer) => (base as unknown as { label: string }).label

  const FakeMethodologyPage = ({ onNavigate }: { onNavigate: (href: string) => void }) => {
    void onNavigate
    const ctx = useMethodologyContainer() as unknown as { tag: string }
    return createElement('div', { 'data-view': 'methode', 'data-container': ctx.tag })
  }

  const FakeSourcesPage = ({ onNavigate }: { onNavigate: (href: string) => void }) => {
    void onNavigate
    const ctx = useMethodologyContainer() as unknown as { tag: string }
    return createElement('div', { 'data-view': 'sources', 'data-container': ctx.tag })
  }

  const FakeMyCandidatePage = () => {
    const ctx = useMyCandidateContainer() as unknown as { tag: string }
    return createElement('div', { 'data-view': 'mon-candidat', 'data-container': ctx.tag })
  }

  const FakeRankingPage = () => {
    const ctx = useContentContainer()
    const label = (ctx as unknown as { label: string }).label
    return createElement('div', { 'data-view': 'classement', 'data-container': label })
  }

  const FakeReportCardPage = () => {
    const ctx = useContentContainer()
    const label = (ctx as unknown as { label: string }).label
    return createElement('div', { 'data-view': 'appreciation', 'data-container': label })
  }

  const FakeProgramComparisonPage = () => {
    const ctx = useContentContainer()
    const label = (ctx as unknown as { label: string }).label
    return createElement('div', { 'data-view': 'programmes', 'data-container': label })
  }

  const fakePrograms = { tag: 'programs' } as unknown as ProgramRepositoryPort
  const fakeSources = { tag: 'sources' } as unknown as SourceRepositoryPort
  const fakeUseCases = {
    EvaluateDomainPrograms: class {},
    GetRanking: class {},
    GetCandidateReportCard: class {},
    ExportReportCardPdf: class {},
  } as unknown as ProgramUseCasesModule

  const loaders: LazyViewLoaders = {
    loadRankingPage: mock(async () => ({ RankingPage: FakeRankingPage })),
    loadReportCardPage: mock(async () => ({ ReportCardPage: FakeReportCardPage })),
    loadReportCardPdf: mock(async () => ({
      buildReportCardPdf: () => ({ fileName: '', bytes: new Uint8Array(new ArrayBuffer(0)) }),
    })),
    loadProgramComparisonPage: mock(async () => ({
      ProgramComparisonPage: FakeProgramComparisonPage,
    })),
    loadProgramRepository: mock(async () => ({
      createStaticProgramRepository: () => fakePrograms,
    })),
    loadSourceRepository: mock(async () => ({
      createStaticSourceRepository: () => fakeSources,
    })),
    loadProgramUseCases: mock(async () => fakeUseCases),
    loadMethodologyPage: mock(async () => ({ MethodologyPage: FakeMethodologyPage })),
    loadSourcesPage: mock(async () => ({ SourcesPage: FakeSourcesPage })),
    loadMethodologyContainer: mock(async () => ({
      createMethodologyContainer: (base: AppContainer) => {
        const label = readLabel(base)
        seenBases.push(`meth:${label}`)
        return { tag: `meth:${label}` } as unknown as MethodologyContainer
      },
    })),
    loadMyCandidatePage: mock(async () => ({ MyCandidatePage: FakeMyCandidatePage })),
    loadMyCandidateContainer: mock(async () => ({
      createMyCandidateContainer: (base: AppContainer) => {
        const label = readLabel(base)
        seenBases.push(`cand:${label}`)
        return { tag: `cand:${label}` } as unknown as MyCandidateContainer
      },
    })),
    loadProposalRepository: mock(async () => ({}) as ProposalRepositoryPort),
    ...overrides,
  }

  return { loaders, seenBases }
}

describe('createLazyWebViews', () => {
  it('isole strictement l’état et le conteneur de base entre deux instances', async () => {
    const first = makeFakeLoaders()
    const second = makeFakeLoaders()

    const instanceA = createLazyWebViews(first.loaders)
    const instanceB = createLazyWebViews(second.loaders)

    const baseA = makeFakeBase('A')
    const baseB = makeFakeBase('B')

    await instanceA.preloadView('methode', baseA)
    await instanceA.preloadView('sources', baseA)
    await instanceA.preloadView('mon-candidat', baseA)

    expect(first.seenBases).toEqual(['meth:A', 'cand:A'])
    expect(second.seenBases).toEqual([])
    expect(second.loaders.loadMethodologyPage).not.toHaveBeenCalled()
    expect(second.loaders.loadSourcesPage).not.toHaveBeenCalled()
    expect(second.loaders.loadMyCandidatePage).not.toHaveBeenCalled()

    const htmlA = renderToStaticMarkup(
      createElement(AppContainerProvider, {
        container: baseA,
        children: createElement(instanceA.lazyViews.MethodologyView, { onNavigate: () => {} }),
      }),
    )
    expect(htmlA).toContain('data-view="methode"')
    expect(htmlA).toContain('data-container="meth:A"')

    // L'instance B n'est pas polluée par A et affiche encore le fallback tant qu'elle n'a pas préchargé
    const htmlBBefore = renderToStaticMarkup(
      createElement(AppContainerProvider, {
        container: baseB,
        children: createElement(instanceB.lazyViews.MethodologyView, { onNavigate: () => {} }),
      }),
    )
    expect(htmlBBefore).toContain('Chargement…')

    await instanceB.preloadView('methode', baseB)
    expect(second.seenBases).toEqual(['meth:B'])

    const htmlBAfter = renderToStaticMarkup(
      createElement(AppContainerProvider, {
        container: baseB,
        children: createElement(instanceB.lazyViews.MethodologyView, { onNavigate: () => {} }),
      }),
    )
    expect(htmlBAfter).toContain('data-container="meth:B"')
  })

  it('nettoie la promesse rejetée et permet la reprise après échec réseau sur methode', async () => {
    let calls = 0
    const { loaders, seenBases } = makeFakeLoaders({
      loadMethodologyPage: mock(async () => {
        calls += 1
        if (calls === 1) throw new Error('Erreur réseau simulée (methode)')
        return {
          MethodologyPage: () => createElement('div', { 'data-ok': 'methode' }),
        }
      }),
    })
    const { preloadView, lazyViews } = createLazyWebViews(loaders)
    const base = makeFakeBase('retry-meth')

    await expect(preloadView('methode', base)).rejects.toThrow('Erreur réseau simulée (methode)')
    expect(seenBases).toEqual([])

    await preloadView('methode', base)
    expect(calls).toBe(2)
    expect(seenBases).toEqual(['meth:retry-meth'])

    const html = renderToStaticMarkup(
      createElement(AppContainerProvider, {
        container: base,
        children: createElement(lazyViews.MethodologyView, { onNavigate: () => {} }),
      }),
    )
    expect(html).toContain('data-ok="methode"')
  })

  it('nettoie la promesse rejetée et permet la reprise après échec réseau sur sources', async () => {
    let calls = 0
    const { loaders, seenBases } = makeFakeLoaders({
      loadSourcesPage: mock(async () => {
        calls += 1
        if (calls === 1) throw new Error('Erreur réseau simulée (sources)')
        return {
          SourcesPage: () => createElement('div', { 'data-ok': 'sources' }),
        }
      }),
    })
    const { preloadView, lazyViews } = createLazyWebViews(loaders)
    const base = makeFakeBase('retry-sources')

    await expect(preloadView('sources', base)).rejects.toThrow('Erreur réseau simulée (sources)')
    expect(seenBases).toEqual([])

    await preloadView('sources', base)
    expect(calls).toBe(2)
    expect(seenBases).toEqual(['meth:retry-sources'])

    const html = renderToStaticMarkup(
      createElement(AppContainerProvider, {
        container: base,
        children: createElement(lazyViews.SourcesView, { onNavigate: () => {} }),
      }),
    )
    expect(html).toContain('data-ok="sources"')
  })

  it('nettoie la promesse rejetée et permet la reprise après échec réseau sur mon-candidat', async () => {
    let repositoryCalls = 0
    const { loaders, seenBases } = makeFakeLoaders({
      loadProposalRepository: mock(async () => {
        repositoryCalls += 1
        if (repositoryCalls === 1) throw new Error('Erreur réseau simulée (mon-candidat)')
        return {} as ProposalRepositoryPort
      }),
    })
    const { preloadView, lazyViews } = createLazyWebViews(loaders)
    const base = makeFakeBase('retry-cand')

    await expect(preloadView('mon-candidat', base)).rejects.toThrow(
      'Erreur réseau simulée (mon-candidat)',
    )
    expect(seenBases).toEqual([])

    await preloadView('mon-candidat', base)
    expect(repositoryCalls).toBe(2)
    expect(seenBases).toEqual(['cand:retry-cand'])

    const html = renderToStaticMarkup(
      createElement(AppContainerProvider, {
        container: base,
        children: createElement(lazyViews.MyCandidateView, {
          scenario: 'median',
          onNavigate: () => {},
        }),
      }),
    )
    expect(html).toContain('data-view="mon-candidat"')
  })

  it('ignore les vues non-paresseuses et déduplique les chargements concurrents', async () => {
    const { loaders, seenBases } = makeFakeLoaders()
    const { preloadView } = createLazyWebViews(loaders)
    const base = makeFakeBase('dedup')

    await preloadView('comparateur', base)
    expect(seenBases).toEqual([])

    await Promise.all([preloadView('methode', base), preloadView('methode', base)])
    expect(loaders.loadMethodologyPage).toHaveBeenCalledTimes(1)
    expect(loaders.loadMethodologyContainer).toHaveBeenCalledTimes(1)
  })

  it('charge la famille classement avec le sous-conteneur complet et reprend après échec réseau', async () => {
    let calls = 0
    const { base, attachHeavy } = makeFakeContentBase('content-retry')
    const FakeRankingAfterRetry = () => {
      useContentContainer()
      return createElement('div', { 'data-view': 'classement-ok' })
    }
    const { loaders } = makeFakeLoaders({
      loadRankingPage: mock(async () => {
        calls += 1
        if (calls === 1) throw new Error('Erreur réseau simulée (classement)')
        return { RankingPage: FakeRankingAfterRetry }
      }),
    })
    const { preloadView, lazyViews } = createLazyWebViews(loaders)

    await expect(preloadView('classement', base)).rejects.toThrow(
      'Erreur réseau simulée (classement)',
    )
    await preloadView('classement', base)
    expect(calls).toBe(2)
    expect(loaders.loadProgramRepository).toHaveBeenCalledTimes(1)
    expect(loaders.loadSourceRepository).toHaveBeenCalledTimes(1)
    expect(attachHeavy).toHaveBeenCalledTimes(1)

    const html = renderToStaticMarkup(
      createElement(AppContainerProvider, {
        container: base,
        children: createElement(lazyViews.RankingView, {
          comparison: {} as never,
          domain: 'global-domaines',
          criterion: 'programme',
          horizon: '2027-2035',
          onChangeHorizon: () => {},
          evaluationMode: 'fond',
          onChangeEvaluationMode: () => {},
          onOpenProfile: () => {},
          onNavigate: () => {},
        }),
      }),
    )
    expect(html).toContain('data-view="classement-ok"')
  })
})
