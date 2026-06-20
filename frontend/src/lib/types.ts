export type MealSlot = 'None' | 'Lunch' | 'Dinner'

export const MEAL_SLOTS: MealSlot[] = ['None', 'Lunch', 'Dinner']

export interface MenuItem {
  id: number
  name: string
  description?: string | null
  price: number
  imageUrl?: string | null
  category?: string | null
  /** Optional selling unit, e.g. "kg" for batter or "glass" for rose milk. */
  unit?: string | null
  /** Whether this item is today's Lunch or Dinner of the day. */
  mealSlot: MealSlot
}

export type OrderStatus =
  | 'Pending'
  | 'Preparing'
  | 'OutForDelivery'
  | 'Completed'

export const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Preparing',
  'OutForDelivery',
  'Completed',
]

export interface OrderItem {
  id: number
  menuItemId: number
  menuItemName: string
  quantity: number
  unitPrice: number
}

export interface Order {
  id: number
  userId: number
  createdAt: string
  status: OrderStatus
  total: number
  items: OrderItem[]
}

export interface AuthUser {
  id: number
  username: string
  isAdmin: boolean
}

export interface AuthResponse extends AuthUser {
  token: string
}
