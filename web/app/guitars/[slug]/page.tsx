import type {Metadata} from 'next'
import Link from 'next/link'
import {notFound} from 'next/navigation'
import {stegaClean} from 'next-sanity'

import JsonLd from '@/app/components/JsonLd'
import GuitarGallery from '@/app/components/GuitarGallery'
import {formatPrice, guitarTypes} from '@/app/components/guitars'
import {telHref} from '@/app/components/shop'
import {sanityFetch} from '@/sanity/lib/live'
import {getGuitarQuery, guitarSlugs} from '@/sanity/lib/queries'
import {getSiteUrl} from '@/sanity/lib/site'
import {resolveOpenGraphImage} from '@/sanity/lib/utils'

/**
 * A guitar's own page, from its Guitar document. Guitars that exist at build
 * time are prebuilt; new ones render on first visit.
 */
export async function generateStaticParams() {
  const {data} = await sanityFetch({
    query: guitarSlugs,
    // Use the published perspective in generateStaticParams
    perspective: 'published',
    stega: false,
  })
  return data
}

export async function generateMetadata(props: PageProps<'/guitars/[slug]'>): Promise<Metadata> {
  const params = await props.params
  const {data: guitar} = await sanityFetch({
    query: getGuitarQuery,
    params,
    // Metadata should never contain stega
    stega: false,
  })
  if (!guitar) return {}

  const title = [guitar.brand, guitar.name].filter(Boolean).join(' ')
  const ogImage = resolveOpenGraphImage(guitar.images?.[0])

  return {
    title: `${title} · ${formatPrice(guitar.price)}`,
    ...(guitar.detail && {description: guitar.detail}),
    ...(ogImage && {openGraph: {images: [ogImage]}}),
    // A sold guitar's page stays up for the people who saved the link, but not in search.
    ...(guitar.status === 'sold' && {robots: {index: false}}),
  } satisfies Metadata
}

const labelClass = 'font-mono text-xs tracking-[0.12em] uppercase text-muted'

export default async function GuitarPage(props: PageProps<'/guitars/[slug]'>) {
  const params = await props.params
  const {data: guitar} = await sanityFetch({query: getGuitarQuery, params})
  if (!guitar?._id) notFound()

  const title = [guitar.brand, guitar.name].filter(Boolean).join(' ')
  const sold = stegaClean(guitar.status) === 'sold'
  const type = stegaClean(guitar.type)
  const used = stegaClean(guitar.condition) === 'used'
  // A regular price only counts when it is higher than the price.
  const onSale = typeof guitar.listPrice === 'number' && (guitar.price ?? 0) < guitar.listPrice
  const siteUrl = await getSiteUrl()
  const gridHref = `/${guitar.gridPage || 'guitars'}`
  const image = resolveOpenGraphImage(guitar.images?.[0])?.url
  const productLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: stegaClean(title),
    ...(guitar.brand && {brand: {'@type': 'Brand', name: stegaClean(guitar.brand)}}),
    ...(guitar.stockNumber && {sku: stegaClean(guitar.stockNumber)}),
    ...(guitar.detail && {description: stegaClean(guitar.detail)}),
    ...(image && {image}),
    itemCondition: used ? 'https://schema.org/UsedCondition' : 'https://schema.org/NewCondition',
    ...(typeof guitar.price === 'number' && {
      offers: {
        '@type': 'Offer',
        url: `${siteUrl}/guitars/${stegaClean(guitar.slug)}`,
        price: guitar.price,
        priceCurrency: 'CAD',
        availability: sold ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
      },
    }),
  }
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {'@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/`},
      {'@type': 'ListItem', position: 2, name: 'Guitars', item: `${siteUrl}/guitars`},
      {'@type': 'ListItem', position: 3, name: stegaClean(title)},
    ],
  }
  const askHref = `/contact?${new URLSearchParams({
    guitar: [guitar.stockNumber, title].filter(Boolean).join(', '),
  }).toString()}`

  const facts: {label: string; value: string}[] = [
    ...(guitar.stockNumber ? [{label: 'Stock number', value: guitar.stockNumber}] : []),
    {label: 'Type', value: guitarTypes.find((t) => t.value === type)?.label ?? ''},
    {label: 'New or used', value: used ? 'Used' : 'New'},
    // Only said when a case comes with it: no case on the tag doesn't prove there isn't one.
    ...(guitar.caseIncluded ? [{label: 'Case', value: 'Included'}] : []),
    ...(type === 'acoustic' ? [{label: 'Pickup', value: guitar.hasPickup ? 'Yes, you can plug it in' : 'No'}] : []),
    {label: 'Played', value: guitar.leftHanded ? 'Left-handed' : 'Right-handed'},
  ].filter((fact) => fact.value)

  return (
    <article className="wrap pt-10 pb-20 lg:pt-14 lg:pb-28">
      <JsonLd data={productLd} />
      <JsonLd data={breadcrumbLd} />
      <nav aria-label="Breadcrumb" className="font-mono text-[13px] tracking-[0.12em] text-muted uppercase">
        <Link href="/" className="hover:text-orange">
          Home
        </Link>
        <span aria-hidden="true"> / </span>
        <Link href="/guitars" className="hover:text-orange">
          Guitars
        </Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{stegaClean(title)}</span>
      </nav>

      <div className="mt-8 grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <GuitarGallery photos={guitar.images ?? []} fallbackAlt={stegaClean(title)} sold={sold} />

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            {guitar.brand && <p className="eyebrow">{stegaClean(guitar.brand)}</p>}
            <h1 className="display text-[clamp(48px,6vw,88px)] leading-[0.88]">{guitar.name}</h1>
            {guitar.detail && <p className="text-lg text-soft">{guitar.detail}</p>}
          </div>

          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <p
              className={`font-display text-5xl font-extrabold ${sold ? 'text-muted line-through' : ''}`}
            >
              {formatPrice(guitar.price)}
            </p>
            {onSale && !sold && (
              <p className="font-display text-3xl font-bold text-muted">
                <s>
                  <span className="sr-only">Regular price </span>
                  {formatPrice(guitar.listPrice)}
                </s>
              </p>
            )}
            <p className={labelClass}>{sold ? 'Sold' : 'Plus GST'}</p>
          </div>

          {sold ? (
            <div className="flex flex-col items-start gap-4 border border-line bg-cab p-6">
              <p className="card-title">This one has found a home</p>
              <p className="text-soft">Have a look at what’s on the wall now, or ask us what’s coming in.</p>
              <div className="flex flex-wrap gap-3">
                <Link href={gridHref} className="btn-primary">
                  See what’s in stock <span aria-hidden="true">→</span>
                </Link>
                <Link href="/contact" className="btn-outline">
                  Ask us
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              <Link href={askHref} className="btn-primary">
                Ask about this guitar <span aria-hidden="true">→</span>
              </Link>
              {guitar.shopPhone && (
                <a href={telHref(stegaClean(guitar.shopPhone))} className="btn-outline">
                  Call the shop
                </a>
              )}
            </div>
          )}

          <dl className="border-t-2 border-bone font-mono text-[15px]">
            {facts.map((fact) => (
              <div key={fact.label} className="flex justify-between gap-4 border-b border-line py-3">
                <dt className="text-muted">{fact.label}</dt>
                <dd className="text-right">{fact.value}</dd>
              </div>
            ))}
          </dl>

          {guitar.description && (
            <section aria-labelledby="from-the-shop" className="bg-cab p-6">
              <h2 id="from-the-shop" className={labelClass}>
                From the shop
              </h2>
              <p className="mt-3 whitespace-pre-line text-[17px] leading-relaxed text-soft">{guitar.description}</p>
            </section>
          )}

          {guitar.specs && guitar.specs.length > 0 && (
            <section aria-labelledby="specs">
              <h2 id="specs" className={labelClass}>
                Specs
              </h2>
              <dl className="mt-3 border-t-2 border-bone text-[15px]">
                {guitar.specs.map((spec) => (
                  <div key={spec._key} className="flex justify-between gap-6 border-b border-line py-3">
                    <dt className="text-muted">{spec.label}</dt>
                    <dd className="text-right">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          <Link href={gridHref} className="text-link self-start">
            ← All guitars in stock
          </Link>
        </div>
      </div>
    </article>
  )
}
