import { Route, Routes } from 'react-router'
import { Layout } from './components/layout/Layout'
import { RequireAuth } from './components/RequireAuth'
import About from './pages/About'
import AdminInquiries from './pages/admin/AdminInquiries'
import AdminLayout from './pages/admin/AdminLayout'
import AdminOrders from './pages/admin/AdminOrders'
import AdminProducts from './pages/admin/AdminProducts'
import Dashboard from './pages/admin/Dashboard'
import Blog from './pages/Blog'
import BlogDetail from './pages/BlogDetail'
import Contact from './pages/Contact'
import Home from './pages/Home'
import Login from './pages/Login'
import ProductDetail from './pages/ProductDetail'
import Products from './pages/Products'
import Service from './pages/Service'
import { NotFound, Privacy } from './pages/SimplePages'

export default function App() {
  return (
    <Routes>
      {/* หน้าเว็บสาธารณะ */}
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="products" element={<Products />} />
        <Route path="products/:slug" element={<ProductDetail />} />
        <Route path="about" element={<About />} />
        <Route path="service" element={<Service />} />
        <Route path="blog" element={<Blog />} />
        <Route path="blog/:slug" element={<BlogDetail />} />
        <Route path="contact" element={<Contact />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="login" element={<Login />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* หลังบ้าน: ต้อง login และแต่ละหน้าเช็ก permission */}
      <Route
        path="admin"
        element={
          <RequireAuth>
            <AdminLayout />
          </RequireAuth>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="products" element={<RequireAuth permission="products.manage"><AdminProducts /></RequireAuth>} />
        <Route path="inquiries" element={<RequireAuth permission="inquiries.view"><AdminInquiries /></RequireAuth>} />
        <Route path="orders" element={<RequireAuth permission="orders.view"><AdminOrders /></RequireAuth>} />
      </Route>
    </Routes>
  )
}
