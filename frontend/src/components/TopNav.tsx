import { Link, NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ShoppingBag, UtensilsCrossed, LogOut } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import ThemeToggle from './ThemeToggle'

export default function TopNav() {
  const { count, open } = useCart()
  const { user, isAdmin, logout } = useAuth()

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors hover:text-primary ${
      isActive ? 'text-primary' : 'text-foreground'
    }`

  return (
    <header className="sticky top-0 z-40 h-[72px] border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-foreground">
            <UtensilsCrossed size={18} />
          </span>
          <span className="font-display text-2xl font-[700] tracking-tight">Crave</span>
        </Link>

        <nav className="hidden items-center gap-6 sm:flex">
          <NavLink to="/" end className={linkClass}>
            Menu
          </NavLink>
          {user && (
            <NavLink to="/orders" className={linkClass}>
              My Orders
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={linkClass}>
              Admin
            </NavLink>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          {user ? (
            <div className="flex items-center gap-2">
              <span className="hidden text-sm text-muted-foreground sm:inline">
                Hi, <span className="font-medium text-foreground">{user.username}</span>
              </span>
              <button className="icon-btn" aria-label="Log out" onClick={logout}>
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn-ghost">
              Login
            </Link>
          )}

          <button
            onClick={open}
            className="btn-primary relative h-10 px-4"
            aria-label={`Open cart, ${count} items`}
          >
            <ShoppingBag size={18} />
            <span className="hidden sm:inline">Cart</span>
            {count > 0 && (
              <motion.span
                key={count}
                initial={{ scale: 0.6 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-xs font-semibold text-accent-foreground"
              >
                {count}
              </motion.span>
            )}
          </button>
        </div>
      </div>
    </header>
  )
}
