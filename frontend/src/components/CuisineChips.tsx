import { motion } from 'framer-motion'

interface Props {
  categories: string[]
  active: string | null
  onSelect: (category: string | null) => void
}

export default function CuisineChips({ categories, active, onSelect }: Props) {
  const chips = ['All', ...categories]

  return (
    <div className="-mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-2">
      {chips.map((label) => {
        const value = label === 'All' ? null : label
        const isActive = active === value
        return (
          <motion.button
            key={label}
            whileHover={{ y: -4 }}
            onClick={() => onSelect(value)}
            className={`snap-start whitespace-nowrap rounded-2xl border px-4 py-3 text-sm font-medium transition-colors ${
              isActive
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-surface text-foreground hover:border-primary'
            }`}
          >
            {label}
          </motion.button>
        )
      })}
    </div>
  )
}
