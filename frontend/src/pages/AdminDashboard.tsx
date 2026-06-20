import { useEffect, useState, type FormEvent } from 'react'
import { Pencil, Plus, Trash2, X } from 'lucide-react'
import { api, apiErrorMessage } from '../lib/api'
import type { MenuItem, Order, OrderStatus, MealSlot } from '../lib/types'
import { ORDER_STATUSES, MEAL_SLOTS } from '../lib/types'
import { money, statusLabel, priceLabel, mealSlotLabel } from '../lib/format'

interface FormState {
  id: number | null
  name: string
  description: string
  price: string
  imageUrl: string
  category: string
  unit: string
  mealSlot: MealSlot
}

const EMPTY_FORM: FormState = {
  id: null,
  name: '',
  description: '',
  price: '',
  imageUrl: '',
  category: '',
  unit: '',
  mealSlot: 'None',
}

export default function AdminDashboard() {
  const [menu, setMenu] = useState<MenuItem[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function loadAll() {
    try {
      const [m, o] = await Promise.all([
        api.get<MenuItem[]>('/api/menu'),
        api.get<Order[]>('/api/orders'),
      ])
      setMenu(m.data)
      setOrders(o.data)
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not load admin data.'))
    }
  }

  useEffect(() => {
    loadAll()
  }, [])

  function editItem(item: MenuItem) {
    setForm({
      id: item.id,
      name: item.name,
      description: item.description ?? '',
      price: String(item.price),
      imageUrl: item.imageUrl ?? '',
      category: item.category ?? '',
      unit: item.unit ?? '',
      mealSlot: item.mealSlot ?? 'None',
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function saveItem(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSaving(true)
    const payload = {
      name: form.name.trim(),
      description: form.description || null,
      price: Number(form.price),
      imageUrl: form.imageUrl || null,
      category: form.category || null,
      unit: form.unit || null,
      mealSlot: form.mealSlot,
    }
    try {
      if (form.id == null) {
        await api.post('/api/menu', payload)
      } else {
        await api.put(`/api/menu/${form.id}`, payload)
      }
      setForm(EMPTY_FORM)
      await loadAll()
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not save the menu item.'))
    } finally {
      setSaving(false)
    }
  }

  async function deleteItem(id: number) {
    if (!confirm('Delete this menu item?')) return
    try {
      await api.delete(`/api/menu/${id}`)
      await loadAll()
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not delete the item.'))
    }
  }

  async function changeStatus(id: number, status: OrderStatus) {
    try {
      await api.put(`/api/orders/${id}/status`, { status })
      await loadAll()
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not update the order status.'))
    }
  }

  return (
    <div className="space-y-10">
      <h1 className="font-display text-3xl font-[600]">Admin dashboard</h1>

      {error && (
        <div className="card border-destructive p-4 text-sm text-destructive">{error}</div>
      )}

      {/* ---- Menu management ---- */}
      <section className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <form onSubmit={saveItem} className="card h-fit space-y-3 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-[600]">
              {form.id == null ? 'Add dish' : 'Edit dish'}
            </h2>
            {form.id != null && (
              <button
                type="button"
                className="icon-btn"
                onClick={() => setForm(EMPTY_FORM)}
                aria-label="Cancel edit"
              >
                <X size={16} />
              </button>
            )}
          </div>
          <input
            className="input"
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <textarea
            className="input min-h-[72px] resize-y py-3"
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <div className="flex gap-3">
            <input
              className="input"
              placeholder="Price"
              type="number"
              step="0.01"
              min="0"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              required
            />
            <input
              className="input"
              placeholder="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
          </div>
          <div className="flex gap-3">
            <input
              className="input"
              placeholder="Unit (e.g. kg, glass)"
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
            />
            <select
              className="input"
              value={form.mealSlot}
              onChange={(e) => setForm({ ...form, mealSlot: e.target.value as MealSlot })}
              aria-label="Meal of the day"
            >
              {MEAL_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot === 'None' ? 'Not a daily special' : mealSlotLabel(slot)}
                </option>
              ))}
            </select>
          </div>
          <input
            className="input"
            placeholder="Image URL"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
          />
          <button type="submit" className="btn-primary w-full" disabled={saving}>
            <Plus size={18} />
            {form.id == null ? 'Add to menu' : 'Save changes'}
          </button>
        </form>

        <div className="space-y-3">
          {menu.map((item) => (
            <div key={item.id} className="card flex items-center gap-4 p-3">
              <img
                src={item.imageUrl ?? ''}
                alt=""
                className="h-14 w-14 shrink-0 rounded-md object-cover ring-1 ring-black/5"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">
                  {item.name}
                  {(item.mealSlot === 'Lunch' || item.mealSlot === 'Dinner') && (
                    <span className="badge ml-2 bg-primary text-primary-foreground align-middle">
                      {mealSlotLabel(item.mealSlot)}
                    </span>
                  )}
                </p>
                <p className="text-sm text-muted-foreground">
                  {item.category ?? 'Uncategorized'} ·{' '}
                  <span className="tnum">{priceLabel(item.price, item.unit)}</span>
                </p>
              </div>
              <button className="icon-btn" onClick={() => editItem(item)} aria-label="Edit">
                <Pencil size={16} />
              </button>
              <button
                className="icon-btn text-destructive"
                onClick={() => deleteItem(item.id)}
                aria-label="Delete"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* ---- Order management ---- */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-[600]">Orders</h2>
        {orders.length === 0 ? (
          <div className="card p-6 text-center text-muted-foreground">No orders yet.</div>
        ) : (
          orders.map((o) => (
            <div key={o.id} className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="font-display text-lg font-[600]">Order #{o.id}</span>
                  <span className="ml-2 text-sm text-muted-foreground">
                    {new Date(o.createdAt).toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="tnum font-[600]">{money(o.total)}</span>
                  <select
                    className="input h-10 w-auto"
                    value={o.status}
                    onChange={(e) => changeStatus(o.id, e.target.value as OrderStatus)}
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {statusLabel(s)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                {o.items.map((it) => (
                  <li key={it.id}>
                    {it.menuItemName} × {it.quantity}
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </section>
    </div>
  )
}
