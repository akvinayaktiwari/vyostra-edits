import { Helmet } from 'react-helmet-async'
import { SITE_NAME, absoluteUrl, documentTitle } from '../../lib/site'
import { graphDocument, organizationNode, websiteNode } from '../../lib/structured-data'
import type { JsonLdNode } from '../../lib/structured-data'
import type { PageEntry } from '../../types/seo'

/** 1200x630, the size Facebook, LinkedIn, WhatsApp and X crop previews to. */
const OG_IMAGE = '/og-image.png'

interface PageMetaProps {
  page: PageEntry
  /** Page-specific JSON-LD; Organization and WebSite are always added. */
  jsonLd?: readonly JsonLdNode[]
  type?: 'website' | 'article'
}

/** Title, description, canonical, Open Graph, Twitter card and JSON-LD for one public page. */
export function PageMeta({ page, jsonLd = [], type = 'website' }: PageMetaProps): JSX.Element {
  const title = documentTitle(page.title)
  const url = absoluteUrl(page.path)
  const image = absoluteUrl(OG_IMAGE)
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={page.description} />
      <link rel="canonical" href={url} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={page.description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={page.description} />
      <meta name="twitter:image" content={image} />
      <script type="application/ld+json">{graphDocument([organizationNode(), websiteNode(), ...jsonLd])}</script>
    </Helmet>
  )
}
