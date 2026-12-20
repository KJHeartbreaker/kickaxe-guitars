/** Shared bits for the In Stock grid and the guitar pages. */

export type GuitarType = 'electric' | 'acoustic' | 'bass'

export const guitarTypes: {value: GuitarType; label: string}[] = [
  {value: 'electric', label: 'Electric'},
  {value: 'acoustic', label: 'Acoustic'},
  {value: 'bass', label: 'Bass'},
]

/** "$1,349": whole Canadian dollars. Prices are entered before GST. */
export function formatPrice(price: number | null | undefined) {
  if (typeof price !== 'number') return ''
  return new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    maximumFractionDigits: 0,
  })
    .format(price)
    .replace('CA$', '$')
}

type Figure = {
  asset?: {_ref?: string} | null
  alt?: string | null
  hotspot?: {x: number; y: number; height: number; width: number} | null
  crop?: {top: number; bottom: number; left: number; right: number} | null
}

/** A guitar as the grid and its cards need it (type and condition already cleaned of Visual Editing markers). */
export type StockGuitar = {
  _id: string
  brand?: string | null
  name?: string | null
  type?: GuitarType | null
  price?: number | null
  /** The regular price, when `price` is a sale price. */
  listPrice?: number | null
  condition?: 'new' | 'used' | null
  detail?: string | null
  leftHanded?: boolean | null
  slug: string
  justIn?: boolean | null
  image?: Figure | null
}
