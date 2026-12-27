import { useEffect } from 'react'
import type { PageMetadata } from '../../../../domain/publication/seoMetadata'
import { useAppContainer } from '../context/AppContainerContext'

/** Synchronise le `<head>` via le port `MetaDocumentPort`. */
export function useDocumentMeta(meta: PageMetadata) {
  const { metaDocument, siteConfig: configSite } = useAppContainer()

  useEffect(() => {
    metaDocument.apply(meta, configSite.getSiteUrl())
  }, [metaDocument, configSite, meta])
}
