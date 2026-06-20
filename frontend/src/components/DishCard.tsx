import { motion } from 'framer-motion'
import { Plus, Sun, Moon } from 'lucide-react'
import type { MenuItem } from '../lib/types'
import { priceLabel, mealSlotLabel } from '../lib/format'

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80'

export default function DishCard({
  item,
  onAdd,
  featured = false,
}: {
  item: MenuItem
  onAdd: (item: MenuItem) => void
  featured?: boolean
}) {
  const isMeal = item.mealSlot === 'Lunch' || item.mealSlot === 'Dinner'

  return (
    <motion.article
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      className={`card flex gap-4 p-4 hover:shadow-press ${
        featured ? 'ring-2 ring-primary/60' : ''
      }`}
    >
      <div className="min-w-0 flex-1">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          {isMeal && (
            <span className="badge inline-flex items-center gap-1 bg-primary text-primary-foreground">
              {item.mealSlot === 'Lunch' ? <Sun size={13} /> : <Moon size={13} />}
              {mealSlotLabel(item.mealSlot)}
            </span>
          )}
          {item.category && <span className="badge-muted">{item.category}</span>}
        </div>
        <h3 className="text-lg font-[600] leading-snug">{item.name}</h3>
        {item.description && (
          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
        )}
        <p className="tnum mt-3 text-lg font-[600] text-foreground">
          {priceLabel(item.price, item.unit)}
        </p>
      </div>

      <div className="relative shrink-0">
        <img
          src={item.imageUrl || FALLBACK_IMG}
          alt={item.name}
          loading="lazy"
          className="h-28 w-28 rounded-lg object-cover ring-1 ring-black/5"
          onError={(e) => {
            ;(e.currentTarget as HTMLImageElement).src = FALLBACK_IMG
          }}
        />
        <button
          onClick={() => onAdd(item)}
          aria-label={`Add ${item.name} to cart`}
          className="btn-primary absolute -bottom-2 -right-2 h-10 w-10 rounded-full p-0 shadow-press"
        >
          <Plus size={20} />
        </button>
      </div>
    </motion.article>
  )
}
