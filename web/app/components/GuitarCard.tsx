import Link from 'next/link'

import Image from '@/app/components/SanityImage'
import {formatPrice, type StockGuitar} from '@/app/components/guitars'

/**
 * One guitar in the grid: a portrait photo, at most one tag, the brand (and
 * "Left-handed" when it is), the model, the one-line detail and the price. The
 * whole card is one link to the guitar's page.
 */
export default function GuitarCard({guitar, light}: {guitar: StockGuitar; light: boolean}) {
  const image = guitar.image?.asset?._ref ? guitar.image : null
  const title = [guitar.brand, guitar.name].filter(Boolean).join(' ')
  // A regular price only counts when it is higher than the price.
  const onSale = typeof guitar.listPrice === 'number' && (guitar.price ?? 0) < guitar.listPrice
  // One tag at most: "Just in" wins over "Sale", and "Sale" over "Used".
  const tag = guitar.justIn ? 'Just in' : onSale ? 'Sale' : guitar.condition === 'used' ? 'Used' : null

  return (
    <li
      className={`group relative flex flex-col ${light ? 'border border-rule bg-white/50' : 'bg-cab'}`}
    >
      <div className={`relative aspect-[4/5] overflow-hidden ${light ? 'bg-rule' : 'bg-line'}`}>
        {image && (
          <Image
            id={image.asset!._ref!}
            alt=""
            width={640}
            height={800}
            mode="cover"
            hotspot={image.hotspot ?? undefined}
            crop={image.crop ?? undefined}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        )}
        {tag && (
          <span
            className={`absolute top-3 left-3 px-2.5 py-1 font-mono text-xs font-medium tracking-[0.06em] uppercase text-ink ${tag === 'Used' ? 'bg-bone' : 'bg-orange'}`}
          >
            {tag}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4 sm:p-5">
        {(guitar.brand || guitar.leftHanded) && (
          <p
            className={`flex flex-wrap gap-x-3 font-mono text-xs tracking-[0.12em] uppercase ${light ? 'text-label' : 'text-muted'}`}
          >
            {guitar.brand && <span>{guitar.brand}</span>}
            {/* One unit, so it wraps whole instead of splitting at the hyphen. */}
            {guitar.leftHanded && (
              <span className={`whitespace-nowrap ${light ? 'text-ink' : 'text-bone'}`}>Left-handed</span>
            )}
          </p>
        )}
        <h3 className={`card-title text-[26px] sm:text-[30px] ${light ? 'text-ink' : 'text-bone'}`}>
          {/* The stretched link makes the whole card clickable; the photo is decorative. */}
          <Link
            href={`/guitars/${guitar.slug}`}
            className="after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-orange"
            aria-label={title}
          >
            {guitar.name}
          </Link>
        </h3>
        {guitar.detail && (
          <p className={`text-sm leading-snug ${light ? 'text-stone' : 'text-soft'}`}>{guitar.detail}</p>
        )}
        <p
          className={`mt-auto flex flex-wrap items-baseline gap-x-2.5 pt-3 font-display text-2xl font-extrabold ${light ? 'text-ink' : 'text-bone'}`}
        >
          {formatPrice(guitar.price)}
          {onSale && (
            <s className={`font-sans text-sm font-normal ${light ? 'text-label' : 'text-muted'}`}>
              <span className="sr-only">Regular price </span>
              {formatPrice(guitar.listPrice)}
            </s>
          )}
        </p>
      </div>
    </li>
  )
}
