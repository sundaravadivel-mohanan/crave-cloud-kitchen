import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import type { MenuItem } from '../lib/types'

export interface CartLine {
  item: MenuItem
  qty: number
}

interface CartContextValue {
  lines: CartLine[]
  count: number
  total: number
  isOpen: boolean
  add: (item: MenuItem) => void
  decrement: (id: number) => void
  remove: (id: number) => void
  clear: () => void
  open: () => void
  close: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [map, setMap] = useState<Record<number, CartLine>>({})
  const [isOpen, setIsOpen] = useState(false)

  function add(item: MenuItem) {
    setMap((m) => {
      const existing = m[item.id]
      return { ...m, [item.id]: { item, qty: (existing?.qty ?? 0) + 1 } }
    })
    setIsOpen(true)
  }

  function decrement(id: number) {
    setMap((m) => {
      const existing = m[id]
      if (!existing) return m
      if (existing.qty <= 1) {
        const next = { ...m }
        delete next[id]
        return next
      }
      return { ...m, [id]: { ...existing, qty: existing.qty - 1 } }
    })
  }

  function remove(id: number) {
    setMap((m) => {
      const next = { ...m }
      delete next[id]
      return next
    })
  }

  function clear() {
    setMap({})
  }

  const lines = useMemo(() => Object.values(map), [map])
  const count = useMemo(() => lines.reduce((s, l) => s + l.qty, 0), [lines])
  const total = useMemo(() => lines.reduce((s, l) => s + l.item.price * l.qty, 0), [lines])

  const value: CartContextValue = {
    lines,
    count,
    total,
    isOpen,
    add,
    decrement,
    remove,
    clear,
    open: () => setIsOpen(true),
    close: () => setIsOpen(false),
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within <CartProvider>')
  return ctx
}
