import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { api, apiErrorMessage } from '../lib/api'
import type { MenuItem } from '../lib/types'
import { useCart } from '../context/CartContext'
import Hero from '../components/Hero'
import CuisineChips from '../components/CuisineChips'
import DishCard from '../components/DishCard'

export default function Home() {
  const { add } = useCart()
  const [items, setItems] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const { data } = await api.get<MenuItem[]>('/api/menu')
        if (!cancelled) setItems(data)
      } catch (err) {
        if (!cancelled) setError(apiErrorMessage(err, 'Could not load the menu.'))
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const categories = useMemo(
    () => Array.from(new Set(items.map((i) => i.category).filter(Boolean) as string[])),
    [items],
  )

  // Today's Lunch / Dinner of the day, featured above the full menu.
  const todaysMeals = useMemo(
    () =>
      items
        .filter((i) => i.mealSlot === 'Lunch' || i.mealSlot === 'Dinner')
        .sort((a, b) => (a.mealSlot === 'Lunch' ? -1 : 1)),
    [items],
  )

  const visible = useMemo(
    () => (activeCategory ? items.filter((i) => i.category === activeCategory) : items),
    [items, activeCategory],
  )

  function scrollToMenu() {
    menuRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-8"
    >
      <Hero onBrowse={scrollToMenu} />

      {todaysMeals.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="font-display text-2xl font-[600]">Today's Kitchen</h2>
              <p className="text-sm text-muted-foreground">
                Freshly cooked Lunch &amp; Dinner of the day — order before they sell out.
              </p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {todaysMeals.map((item) => (
              <DishCard key={item.id} item={item} onAdd={add} featured />
            ))}
          </div>
        </section>
      )}

      <div ref={menuRef} className="space-y-5 scroll-mt-24">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-2xl font-[600]">Full menu</h2>
          <span className="text-sm text-muted-foreground">{visible.length} items</span>
        </div>

        {categories.length > 0 && (
          <CuisineChips
            categories={categories}
            active={activeCategory}
            onSelect={setActiveCategory}
          />
        )}

        {error && (
          <div className="card border-destructive p-4 text-sm text-destructive">{error}</div>
        )}

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="card relative h-40 overflow-hidden p-4">
                <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-black/5 to-transparent" />
              </div>
            ))}
          </div>
        ) : visible.length === 0 && !error ? (
          <div className="card p-8 text-center text-muted-foreground">No dishes here yet.</div>
        ) : (
          <div className="menu-grid grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((item) => (
              <DishCard key={item.id} item={item} onAdd={add} />
            ))}
          </div>
        )}
      </div>
    </motion.div>
  )
}
