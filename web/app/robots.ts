import type {MetadataRoute} from 'next'

import {getSiteUrl, isPreviewSite} from '@/sanity/lib/site'

export default async function robots(): Promise<MetadataRoute.Robots> {
  const siteUrl = await getSiteUrl()
  // Approval copy: ask crawlers to stay away entirely (pages also say noindex).
  if (isPreviewSite(siteUrl)) return {rules: {userAgent: '*', disallow: '/'}}
  return {
    rules: {userAgent: '*', allow: '/', disallow: '/api/'},
    sitemap: `${siteUrl}/sitemap.xml`,
  }
}
