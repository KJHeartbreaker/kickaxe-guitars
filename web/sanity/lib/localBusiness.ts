import type {FooterData, Settings} from '@/sanity/lib/types'

const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/** "5:30" in a shop's closing time means 17:30: a closing time earlier than the opening time is the afternoon. */
function toTimes(opens?: string | null, closes?: string | null) {
  const parse = (t?: string | null) => {
    const m = t?.trim().match(/^(\d{1,2})(?::(\d{2}))?$/)
    return m ? {h: Number(m[1]), m: Number(m[2] ?? 0)} : null
  }
  const o = parse(opens)
  const c = parse(closes)
  if (!o || !c) return null
  if (c.h < o.h) c.h += 12
  const fmt = (t: {h: number; m: number}) => `${String(t.h).padStart(2, '0')}:${String(t.m).padStart(2, '0')}`
  return {opens: fmt(o), closes: fmt(c)}
}

/** schema.org MusicStore for the home page, built from Site Settings → Shop Info. */
export function buildLocalBusiness(siteUrl: string, settings: Settings | null, footer: FooterData | null) {
  const shop = settings?.shopInfo
  if (!shop) return null
  const [city, rest] = (shop.cityLine ?? '').split(',').map((s) => s.trim())
  const [region, postalCode] = [rest?.split(' ')[0], rest?.split(' ').slice(1).join(' ')]

  const openingHoursSpecification = (shop.hours ?? []).flatMap((row) => {
    const times = toTimes(row.opens, row.closes)
    const days = (row.weekdays ?? []).map((d) => dayNames[Number(d)]).filter(Boolean)
    return times && days.length ? [{'@type': 'OpeningHoursSpecification', dayOfWeek: days, ...times}] : []
  })
  const sameAs = (footer?.social ?? []).map((s) => s.url).filter(Boolean)

  return {
    '@context': 'https://schema.org',
    '@type': 'MusicStore',
    '@id': `${siteUrl}/#shop`,
    name: settings?.title || 'Kickaxe Guitars',
    url: `${siteUrl}/`,
    ...(shop.phone && {telephone: shop.phone}),
    ...(shop.email && {email: shop.email}),
    address: {
      '@type': 'PostalAddress',
      ...(shop.address && {streetAddress: shop.address}),
      ...(city && {addressLocality: city}),
      ...(region && {addressRegion: region}),
      ...(postalCode && {postalCode}),
      addressCountry: 'CA',
    },
    ...(openingHoursSpecification.length && {openingHoursSpecification}),
    ...(sameAs.length && {sameAs}),
  }
}
