import {MetadataRoute} from 'next'
import {sanityFetch} from '@/sanity/lib/live'
import {guitarSitemapData, sitemapData} from '@/sanity/lib/queries'
import {getSiteUrl, isPreviewSite} from '@/sanity/lib/site'

/**
 * Creates a sitemap (sitemap.xml) for the application. Learn more:
 * https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap
 */

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const allPages = await sanityFetch({query: sitemapData})
  const allGuitars = await sanityFetch({query: guitarSitemapData})
  const domain = await getSiteUrl()
  // Approval copy: nothing to offer search engines.
  if (isPreviewSite(domain)) return []

  const sitemap: MetadataRoute.Sitemap = [
    {
      url: `${domain}/`,
      lastModified: new Date(),
      priority: 1,
      changeFrequency: 'monthly',
    },
  ]

  if (allPages?.data?.length) {
    for (const page of allPages.data) {
      sitemap.push({
        url: `${domain}/${page.slug}`,
        lastModified: page._updatedAt || new Date(),
        priority: 0.8,
        changeFrequency: 'monthly',
      })
    }
  }

  // Sold guitars keep their page for anyone with the link, but stay out of the sitemap.
  for (const guitar of allGuitars?.data ?? []) {
    sitemap.push({
      url: `${domain}/guitars/${guitar.slug}`,
      lastModified: guitar._updatedAt || new Date(),
      priority: 0.6,
      changeFrequency: 'weekly',
    })
  }

  return sitemap
}
