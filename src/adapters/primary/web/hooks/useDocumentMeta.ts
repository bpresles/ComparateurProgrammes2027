import { useEffect } from 'react'
import type { PageMetadata } from '../../../../domain/publication/seoMetadata'
import { useAppContainer } from '../context/AppContainerContext'

/** Synchronise le `<head>` via le port `MetaDocumentPort`. */
export function useDocumentMeta(meta: PageMetadata) {
  const { metaDocument, siteConfig } = useAppContainer()

  useEffect(() => {
    metaDocument.apply(meta, siteConfig.getSiteUrl())
  }, [metaDocument, siteConfig, meta])
}
