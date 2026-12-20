'use client'

import {usePathname, useRouter, useSearchParams} from 'next/navigation'
import {useMemo} from 'react'

import GuitarCard from '@/app/components/GuitarCard'
import {guitarTypes, type GuitarType, type StockGuitar} from '@/app/components/guitars'

type Sort = 'newest' | 'low' | 'high'

const sorts: {value: Sort; label: string}[] = [
  {value: 'newest', label: 'Newest first'},
  {value: 'low', label: 'Price: low to high'},
  {value: 'high', label: 'Price: high to low'},
]

/** "Showing 3 used electric guitars" */
function summary(count: number, type: GuitarType | null, used: boolean, left: boolean) {
  const noun = type === 'bass' ? (count === 1 ? 'bass' : 'basses') : count === 1 ? 'guitar' : 'guitars'
  const adjective = type === 'electric' || type === 'acoustic' ? type : null
  return `Showing ${count} ${[used && 'used', left && 'left-handed', adjective, noun].filter(Boolean).join(' ')}`
}

/**
 * The grid of guitars with its filter row: type buttons with counts, a "Used
 * only" and a "Left-handed" switch, and a sort. The choice lives in the address
 * (?type=bass&used=1&sort=low), so a link to "our basses" can be shared.
 *
 * Every guitar is loaded with the page; filtering happens in the browser.
 */
export default function StockGrid({
  guitars,
  showFilters,
  showTypeButtons,
  light,
  columns,
}: {
  guitars: StockGuitar[]
  /** The filter row: switches and sort (and the type buttons, if `showTypeButtons`). */
  showFilters: boolean
  showTypeButtons: boolean
  light: boolean
  columns: string
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const typeParam = searchParams.get('type')
  // Without a filter row (a Home page row, say) a stray ?type= in the address must do nothing.
  const type =
    showFilters && guitarTypes.some((t) => t.value === typeParam) ? (typeParam as GuitarType) : null
  const used = showFilters && searchParams.get('used') === '1'
  const left = showFilters && searchParams.get('left') === '1'
  const sortParam = searchParams.get('sort')
  const sort: Sort =
    showFilters && sorts.some((s) => s.value === sortParam) ? (sortParam as Sort) : 'newest'

  function update(changes: Record<string, string | null>) {
    // Start from the live address, not the last render's copy, so two quick clicks both stick.
    const next = new URLSearchParams(window.location.search)
    for (const [key, value] of Object.entries(changes)) {
      if (value === null) next.delete(key)
      else next.set(key, value)
    }
    const query = next.toString()
    router.replace(query ? `${pathname}?${query}` : pathname, {scroll: false})
  }

  // The switches narrow the list first, so each type button counts what you would get by choosing it.
  const afterSwitches = useMemo(
    () =>
      guitars.filter(
        (g) => (!used || g.condition === 'used') && (!left || g.leftHanded === true),
      ),
    [guitars, used, left],
  )
  const counts = useMemo(() => {
    const result: Record<GuitarType, number> = {electric: 0, acoustic: 0, bass: 0}
    for (const g of afterSwitches) if (g.type) result[g.type] += 1
    return result
  }, [afterSwitches])

  const visible = useMemo(() => {
    const list = type ? afterSwitches.filter((g) => g.type === type) : afterSwitches
    if (sort === 'newest') return list // already newest first
    const price = (g: StockGuitar) => g.price ?? 0
    return [...list].sort((a, b) => (sort === 'low' ? price(a) - price(b) : price(b) - price(a)))
  }, [afterSwitches, type, sort])

  const filtering = showFilters && (type !== null || used || left)

  const pill = (on: boolean, disabled = false) =>
    `inline-flex min-h-11 shrink-0 items-center gap-2 border px-4 font-mono text-[13px] tracking-[0.06em] uppercase transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
      on
        ? light
          ? 'border-ink bg-ink text-bone'
          : 'border-orange bg-orange text-ink'
        : light
          ? `border-rule text-ink ${disabled ? '' : 'hover:border-ink'}`
          : `border-line text-bone ${disabled ? '' : 'hover:border-bone'}`
    }`

  return (
    <div>
      {showFilters && (
        <div className="mb-8 flex flex-col gap-4">
          {showTypeButtons && (
            <div className="relative -mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
              <div role="group" aria-label="Type of guitar" className="flex gap-2">
                <button
                  type="button"
                  aria-pressed={type === null}
                  onClick={() => update({type: null})}
                  className={pill(type === null)}
                >
                  All <span aria-hidden="true">{afterSwitches.length}</span>
                  <span className="sr-only">({afterSwitches.length})</span>
                </button>
                {guitarTypes.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    aria-pressed={type === t.value}
                    disabled={counts[t.value] === 0}
                    onClick={() => update({type: type === t.value ? null : t.value})}
                    className={pill(type === t.value, counts[t.value] === 0)}
                  >
                    {t.label} <span aria-hidden="true">{counts[t.value]}</span>
                    <span className="sr-only">({counts[t.value]})</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <button
              type="button"
              aria-pressed={used}
              onClick={() => update({used: used ? null : '1'})}
              className={pill(used)}
            >
              Used only
            </button>
            <button
              type="button"
              aria-pressed={left}
              onClick={() => update({left: left ? null : '1'})}
              className={pill(left)}
            >
              Left-handed
            </button>
            <label className="flex items-center gap-3 font-mono text-[13px] tracking-[0.06em] uppercase sm:ml-auto">
              <span className={light ? 'text-label' : 'text-muted'}>Sort</span>
              <select
                value={sort}
                onChange={(event) => update({sort: event.target.value === 'newest' ? null : event.target.value})}
                className={`min-h-11 border bg-transparent px-3 normal-case tracking-normal ${light ? 'border-rule text-ink' : 'border-line text-bone'}`}
              >
                {sorts.map((s) => (
                  <option key={s.value} value={s.value} className="bg-ink text-bone">
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p
            role="status"
            aria-live="polite"
            className={`font-mono text-[13px] tracking-[0.06em] uppercase ${light ? 'text-label' : 'text-muted'}`}
          >
            {summary(visible.length, type, used, left)}
          </p>
        </div>
      )}

      {visible.length > 0 ? (
        <ul className={`grid gap-3 sm:gap-6 ${columns}`}>
          {visible.map((guitar) => (
            <GuitarCard key={guitar._id} guitar={guitar} light={light} />
          ))}
        </ul>
      ) : (
        <div className={`border px-6 py-14 text-center ${light ? 'border-rule' : 'border-line'}`}>
          <p className="card-title">Nothing matches those filters</p>
          <p className={`mx-auto mt-3 max-w-[30em] ${light ? 'text-stone' : 'text-soft'}`}>
            Try fewer filters, or call the shop. We may have just the thing that isn’t listed yet.
          </p>
          {filtering && (
            <button
              type="button"
              onClick={() => update({type: null, used: null, left: null})}
              className={`mt-6 ${light ? 'btn-ink' : 'btn-primary'}`}
            >
              Clear the filters
            </button>
          )}
        </div>
      )}
    </div>
  )
}
