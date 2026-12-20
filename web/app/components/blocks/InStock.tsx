import {Suspense} from 'react'
import {stegaClean} from 'next-sanity'

import ResolvedLink from '@/app/components/ResolvedLink'
import StockGrid from '@/app/components/StockGrid'
import {rowBackground, rowPadding} from '@/app/components/blocks/rowTheme'
import type {StockGuitar} from '@/app/components/guitars'
import type {Block, DereferencedLink} from '@/sanity/lib/types'
import {linkArrow, linkResolver} from '@/sanity/lib/utils'

// Filters show up on their own from this many guitars.
const FILTERS_FROM = 12

/**
 * In Stock: the guitars on the wall right now, newest first. A grid with a
 * filter row, or one row of the newest few. See
 * studio/src/schemaTypes/objects/blocks/inStock.ts.
 */
export default function InStock({block}: {block: Block<'inStock'>}) {
  const show = stegaClean(block.show) ?? 'all'
  const isRow = stegaClean(block.layout) === 'row'

  // Option values arrive with Visual Editing markers in draft mode; clean the ones we compare.
  let guitars = ((block.guitars ?? []) as unknown as StockGuitar[]).map((g) => ({
    ...g,
    type: stegaClean(g.type),
    condition: stegaClean(g.condition),
  }))
  if (show !== 'all') guitars = guitars.filter((g) => g.type === show)

  const total = guitars.length
  if (isRow) guitars = guitars.slice(0, Math.min(Math.max(block.count ?? 4, 3), 8))

  const filters = stegaClean(block.filters) ?? 'auto'
  const showFilters = !isRow && (filters === 'always' || (filters === 'auto' && total >= FILTERS_FROM))

  const bg = rowBackground(stegaClean(block.background))
  const light = bg.tone === 'light'
  const compact = stegaClean(block.spacing) === 'compact'
  const link = block.link as DereferencedLink | null | undefined
  const hasLink = isRow && Boolean(block.linkLabel && linkResolver(link ?? undefined))
  const hasHeading = Boolean(block.eyebrow || block.title || block.intro)

  return (
    <section className={`${bg.section} ${block.divider ? `border-t ${bg.rule}` : ''} ${rowPadding(compact)}`}>
      <div className="wrap">
        {hasHeading && (
          <div className="mb-10 flex flex-wrap items-end justify-between gap-x-16 gap-y-5">
            <div className="flex flex-[0_1_auto] flex-col gap-3">
              {block.eyebrow && (
                <p className={`font-mono text-[13px] tracking-[0.12em] uppercase ${bg.eyebrow}`}>
                  {stegaClean(block.eyebrow)}
                </p>
              )}
              {block.title && <h2 className="display-lg">{block.title}</h2>}
            </div>
            {block.intro && (
              <p className={`max-w-[30em] flex-[1_1_18em] pb-1 text-[17px] leading-relaxed ${light ? 'text-stone' : 'text-soft'}`}>
                {block.intro}
              </p>
            )}
          </div>
        )}

        {guitars.length === 0 ? (
          <p className={`border px-6 py-14 text-center ${light ? 'border-rule text-stone' : 'border-line text-soft'}`}>
            Nothing is listed online right now. Come in and see what’s on the wall.
          </p>
        ) : (
          // The grid reads the address bar for its filters, so it waits inside Suspense.
          <Suspense fallback={null}>
            <StockGrid
              guitars={guitars}
              showFilters={showFilters}
              showTypeButtons={show === 'all'}
              light={light}
              columns="grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
            />
          </Suspense>
        )}

        {hasLink && (
          <div className="mt-10">
            <ResolvedLink
              link={link!}
              className={`inline-flex min-h-11 items-center gap-2 font-mono text-sm underline decoration-1 underline-offset-4 ${light ? 'text-ink hover:text-stone' : 'text-bone hover:text-orange'}`}
            >
              {block.linkLabel} <span aria-hidden="true">{linkArrow(link)}</span>
            </ResolvedLink>
          </div>
        )}
      </div>
    </section>
  )
}
