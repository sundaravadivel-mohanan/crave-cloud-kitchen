import { Check } from 'lucide-react'
import { ORDER_STATUSES, type OrderStatus } from '../lib/types'
import { statusLabel } from '../lib/format'

export default function StatusTracker({ status }: { status: OrderStatus }) {
  const currentIndex = ORDER_STATUSES.indexOf(status)

  return (
    <ol className="flex items-center">
      {ORDER_STATUSES.map((s, i) => {
        const done = i < currentIndex
        const active = i === currentIndex
        const isLast = i === ORDER_STATUSES.length - 1
        const reached = done || active
        return (
          <li key={s} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-1.5">
              <span
                className={`grid h-7 w-7 place-items-center rounded-full text-xs font-semibold ${
                  active
                    ? 'bg-primary text-primary-foreground'
                    : done
                      ? 'text-white'
                      : 'bg-surface-muted text-muted-foreground'
                }`}
                style={done ? { background: 'var(--success)' } : undefined}
              >
                {done ? <Check size={14} /> : i + 1}
              </span>
              <span
                className={`whitespace-nowrap text-[11px] ${
                  reached ? 'font-medium text-foreground' : 'text-muted-foreground'
                }`}
              >
                {statusLabel(s)}
              </span>
            </div>
            {!isLast && (
              <span
                className="mx-1 mb-5 h-0.5 flex-1 rounded"
                style={{ background: done ? 'var(--success)' : 'var(--border)' }}
              />
            )}
          </li>
        )
      })}
    </ol>
  )
}
