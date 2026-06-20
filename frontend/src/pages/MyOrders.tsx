import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { api, apiErrorMessage } from '../lib/api'
import type { Order } from '../lib/types'
import { money, statusLabel } from '../lib/format'
import StatusTracker from '../components/StatusTracker'

export default function MyOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const { data } = await api.get<Order[]>('/api/orders/my')
        if (!cancelled) setOrders(data)
      } catch (err) {
        if (!cancelled) setError(apiErrorMessage(err, 'Could not load your orders.'))
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-[600]">My orders</h1>

      {error && (
        <div className="card border-destructive p-4 text-sm text-destructive">{error}</div>
      )}

      {loading ? (
        <div className="card p-8 text-center text-muted-foreground">Loading…</div>
      ) : orders.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="text-lg font-medium">No orders yet</p>
          <p className="mt-1 text-sm text-muted-foreground">Your tasty history will live here.</p>
          <Link to="/" className="btn-primary mt-4 inline-flex">
            Browse the menu
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <motion.div
              key={o.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="card p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-display text-lg font-[600]">Order #{o.id}</span>
                  <span className="ml-2 text-sm text-muted-foreground">
                    {new Date(o.createdAt).toLocaleString()}
                  </span>
                </div>
                <span
                  className={o.status === 'Completed' ? 'badge-success' : 'badge-accent'}
                >
                  {statusLabel(o.status)}
                </span>
              </div>

              <div className="my-5">
                <StatusTracker status={o.status} />
              </div>

              <ul className="space-y-1 text-sm">
                {o.items.map((it) => (
                  <li key={it.id} className="flex justify-between">
                    <span>
                      {it.menuItemName} <span className="text-muted-foreground">× {it.quantity}</span>
                    </span>
                    <span className="tnum">{money(it.unitPrice * it.quantity)}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex justify-between border-t border-border pt-3">
                <span className="font-medium">Total</span>
                <span className="tnum text-lg font-[600]">{money(o.total)}</span>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
