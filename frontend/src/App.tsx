import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import TopNav from './components/TopNav'
import CartDrawer from './components/CartDrawer'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import MyOrders from './pages/MyOrders'
import AdminDashboard from './pages/AdminDashboard'

export default function App() {
  const { user, isAdmin } = useAuth()

  return (
    <div className="min-h-screen bg-background">
      <TopNav />
      <CartDrawer />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
          <Route path="/register" element={user ? <Navigate to="/" replace /> : <Register />} />
          <Route path="/orders" element={user ? <MyOrders /> : <Navigate to="/login" replace />} />
          <Route
            path="/admin"
            element={isAdmin ? <AdminDashboard /> : <Navigate to="/" replace />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="border-t border-border py-6 text-center text-sm text-muted-foreground">
        Crave · South Indian Kitchen — made with warmth 🍲
      </footer>
    </div>
  )
}
