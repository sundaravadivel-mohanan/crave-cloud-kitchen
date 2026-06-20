import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Minus, Plus, ShoppingBag, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { api, apiErrorMessage } from '../lib/api'
import { money } from '../lib/format'

export default function CartDrawer() {
  const { lines, total, count, isOpen, close, add, decrement, clear } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function checkout() {
    setError(null)
    if (!user) {
      close()
      navigate('/login')
      return
    }
    setSubmitting(true)
    try {
      await api.post('/api/orders', {
        items: lines.map((l) => ({ menuItemId: l.item.id, quantity: l.qty })),
      })
      clear()
      close()
      navigate('/orders')
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not place your order.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            className="fixed inset-0 z-50 bg-black/40"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-[420px] flex-col rounded-l-2xl bg-surface shadow-float"
            role="dialog"
            aria-label="Your cart"
          >
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <h2 className="font-display text-xl font-[600]">Your cart</h2>
              <button className="icon-btn" onClick={close} aria-label="Close cart">
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {lines.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center text-muted-foreground">
                  <ShoppingBag size={40} className="mb-3 opacity-50" />
                  <p className="font-medium">Your cart is empty</p>
                  <p className="text-sm">Add a dish to get started.</p>
                </div>
              ) : (
                <ul className="space-y-3">
                  {lines.map(({ item, qty }) => (
                    <li key={item.id} className="flex items-center gap-3">
                      <img
                        src={item.imageUrl ?? ''}
                        alt=""
                        className="h-14 w-14 shrink-0 rounded-md object-cover ring-1 ring-black/5"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{item.name}</p>
                        <p className="tnum text-sm text-muted-foreground">{money(item.price)}</p>
                      </div>
                      <div className="flex items-center gap-2 rounded-full bg-surface-muted px-2 py-1">
                        <button
                          className="grid h-6 w-6 place-items-center rounded-full text-primary hover:bg-border/50"
                          onClick={() => decrement(item.id)}
                          aria-label={`Remove one ${item.name}`}
                        >
                          <Minus size={14} />
                        </button>
                        <span className="tnum w-5 text-center text-sm font-semibold">{qty}</span>
                        <button
                          className="grid h-6 w-6 place-items-center rounded-full text-primary hover:bg-border/50"
                          onClick={() => add(item)}
                          aria-label={`Add one ${item.name}`}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="border-t border-border px-5 py-4">
              {error && <p className="mb-3 text-sm text-destructive">{error}</p>}
              <div className="mb-3 flex items-center justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="tnum text-lg font-[600]">{money(total)}</span>
              </div>
              <button
                className="btn-primary w-full"
                disabled={count === 0 || submitting}
                onClick={checkout}
              >
                {submitting
                  ? 'Placing order…'
                  : user
                    ? `Checkout · ${money(total)}`
                    : 'Login to checkout'}
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
