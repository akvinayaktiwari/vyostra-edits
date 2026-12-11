import { Helmet } from 'react-helmet-async'
import { documentTitle } from '../../lib/site'

/**
 * Head for pages that must stay out of search: account, approve, download and 404.
 * noindex rather than only a robots.txt Disallow, because a blocked URL can still be indexed from links.
 */
export function NoIndexMeta({ title }: { title: string }): JSX.Element {
  return (
    <Helmet>
      <title>{documentTitle(title)}</title>
      <meta name="robots" content="noindex, nofollow" />
    </Helmet>
  )
}
