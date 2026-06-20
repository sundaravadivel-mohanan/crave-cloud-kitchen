export function money(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value)
}

const STATUS_LABELS: Record<string, string> = {
  Pending: 'Pending',
  Preparing: 'Preparing',
  OutForDelivery: 'Out for delivery',
  Completed: 'Delivered',
}

export function statusLabel(status: string): string {
  return STATUS_LABELS[status] ?? status
}

/** "$4.99 / kg" when a selling unit is set, otherwise just the price. */
export function priceLabel(value: number, unit?: string | null): string {
  return unit ? `${money(value)} / ${unit}` : money(value)
}

const MEAL_SLOT_LABELS: Record<string, string> = {
  Lunch: 'Lunch of the day',
  Dinner: 'Dinner of the day',
}

export function mealSlotLabel(slot: string): string {
  return MEAL_SLOT_LABELS[slot] ?? slot
}
