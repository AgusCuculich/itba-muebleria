import { createBrowserRouter, RouterProvider } from 'react-router'
import { Layout } from './components/Layout/Layout'
import { Home } from './pages/Home/Home'
import { Producto } from './pages/Producto/Producto.jsx'
import { Productos } from './pages/Productos/Productos.jsx'
import { Contacto } from './pages/Contacto/Contacto.jsx'
import { ProductForm } from './pages/Admin/ProductForm.jsx'
// NUEVO: importa las páginas protegidas de perfil e historial de pedidos
import { Perfil } from './pages/Perfil/Perfil.jsx'
import { MisPedidos } from './pages/MisPedidos/MisPedidos.jsx'
import { ProtectedRoute } from './components/auth/ProtectedRoute.jsx'

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      // Rutas públicas
      { path: '/', element: <Home /> },
      { path: '/productos/:id', element: <Producto /> },
      { path: '/productos', element: <Productos /> },
      { path: '/contacto', element: <Contacto /> },

      // Rutas que requieren estar autenticado (cualquier rol)
      {
        element: <ProtectedRoute />,
        children: [
          // NUEVO: rutas protegidas activadas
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
  return <RouterProvider router={router} />
}

export default App
