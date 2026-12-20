import {sanityFetch} from '@/sanity/lib/live'
import {defineQuery} from 'next-sanity'

const siteUrlQuery = defineQuery(`*[_type == "settings"][0].siteUrl`)

/**
 * The public address of the site, with no trailing slash: "Site URL" in Site
 * Settings. Sitemaps, canonical links and structured data all build on it, so
 * switching to the real domain is one edit in the Studio.
 */
export async function getSiteUrl() {
  const {data} = await sanityFetch({query: siteUrlQuery, stega: false})
  const fromEnv = process.env.VERCEL_PROJECT_PRODUCTION_URL
  const url = data || (fromEnv ? `https://${fromEnv}` : 'http://localhost:3000')
  return url.replace(/\/+$/, '')
}

/**
 * True while the Site URL is still a Vercel address (or local). That is the
 * approval copy for Jay and Lorna, which search engines must never index.
 * Pointing the Site URL at the real domain turns indexing on by itself.
 */
export function isPreviewSite(siteUrl: string) {
  try {
    const host = new URL(siteUrl).hostname
    return host === 'localhost' || host.endsWith('.vercel.app')
  } catch {
    return true
  }
}
