import { createBrowserRouter, RouterProvider } from 'react-router'
import { Toaster } from 'react-hot-toast'
import { Layout } from './components/Layout/Layout'
import { Home } from './pages/Home/Home'
import { Producto } from './pages/Producto/Producto.jsx'
import { Productos } from './pages/Productos/Productos.jsx'
import { Contacto } from './pages/Contacto/Contacto.jsx'
import { ProductForm } from './pages/Admin/ProductForm.jsx'
import { LoginForm } from './pages/Login/LoginForm.jsx'
import { RegisterForm } from './pages/Register/RegisterForm.jsx'
import { Forbidden } from './pages/Forbidden/Forbidden.jsx'
import { ProtectedRoute } from './components/auth/ProtectedRoute.jsx'
import { Perfil } from './pages/Perfil/Perfil.jsx'
import { MisPedidos } from './pages/MisPedidos/MisPedidos.jsx'

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      // Rutas públicas
      { path: '/', element: <Home /> },
      { path: '/productos/:id', element: <Producto /> },
      { path: '/productos', element: <Productos /> },
      { path: '/contacto', element: <Contacto /> },
      { path: '/login', element: <LoginForm /> },
      { path: '/registro', element: <RegisterForm /> },
      { path: '/403', element: <Forbidden /> },

      // Rutas que requieren estar autenticado (cualquier rol)
      {
        element: <ProtectedRoute />,
        children: [
          { path: '/perfil', element: <Perfil /> },
          { path: '/mis-pedidos', element: <MisPedidos /> },
        ],
      },

      // Rutas exclusivas de administradores
      {
        element: <ProtectedRoute requiredRol="administrador" />,
        children: [
          { path: '/admin/crear-producto', element: <ProductForm /> },
        ],
      },
    ],
  },
])

export const App = () => {
  return (
    <>
      <Toaster />
      <RouterProvider router={router} />
    </>
  )
}

export default App
