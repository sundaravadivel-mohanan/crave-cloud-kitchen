import { motion } from 'framer-motion'
import { Star, Clock } from 'lucide-react'

export default function Hero({ onBrowse }: { onBrowse: () => void }) {
  return (
    <section className="grain relative overflow-hidden rounded-2xl border border-border bg-surface-muted px-6 py-10 sm:px-10 sm:py-14">
      <div className="relative grid items-center gap-8 md:grid-cols-[1.1fr_0.9fr]">
        <div>
          <span className="badge-accent mb-4">★ Authentic South Indian</span>
          <h1 className="font-display text-4xl font-[900] leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            Dinner, sorted in <span className="text-primary">30 minutes.</span>
          </h1>
          <p className="mt-4 max-w-md text-base text-muted-foreground">
            Crispy dosas, fragrant biryani and frothy filter coffee — freshly made
            and delivered warm to your door.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button onClick={onBrowse} className="btn-primary">
              Explore the menu
            </button>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock size={16} /> Avg. 25–35 min
            </div>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16, rotate: -3 }}
          animate={{ opacity: 1, y: 0, rotate: -3 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="relative mx-auto w-full max-w-sm"
        >
          <img
            src="https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=800&q=80"
            alt="Freshly served South Indian thali"
            className="aspect-[4/5] w-full rounded-2xl object-cover shadow-float"
            loading="eager"
          />
          <div className="absolute -bottom-4 -left-4 flex items-center gap-2 rounded-full bg-surface px-4 py-2 shadow-float">
            <Star size={16} className="fill-accent text-accent" />
            <span className="text-sm font-semibold">4.9</span>
            <span className="text-xs text-muted-foreground">· 2 min ago</span>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
