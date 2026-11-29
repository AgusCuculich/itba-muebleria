import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../../components/auth/AuthProvider'
import { fetchMyOrders } from '../../services/api'
import './MisPedidos.css'

// Formato de moneda consistente con el catálogo y el carrito
const formatearPrecio = (valor) => `$ ${(valor || 0).toLocaleString('es-AR')}`

// Formato de fecha y hora de compra en español argentino
const formatearFechaHora = (fechaIso) => {
  if (!fechaIso) return 'Fecha no disponible'
  const fecha = new Date(fechaIso)
  if (Number.isNaN(fecha.getTime())) return 'Fecha no disponible'

  return fecha.toLocaleString('es-AR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export const MisPedidos = () => {
  const { getAuthHeaders, logout } = useAuth()

  const [pedidos, setPedidos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    const tituloAnterior = document.title
    document.title = 'Hermanos Jota - Mis Pedidos'
    return () => {
      document.title = tituloAnterior
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    fetchMyOrders(getAuthHeaders(), { signal: controller.signal })
      .then((data) => {
        setPedidos(Array.isArray(data) ? data : [])
        setError('')
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        if (err.status === 401) {
          logout()
          return
        }
        setError(err.message || 'No pudimos cargar tu historial de compras.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setCargando(false)
      })

    return () => controller.abort()
  }, [getAuthHeaders, logout, intento])

  const handleReintentar = () => {
    setCargando(true)
    setError('')
    setIntento((prev) => prev + 1)
  }

  return (
    <main>
      <section className="pedidos-seccion">
        <div className="pedidos-encabezado">
          <h1>Mis Pedidos</h1>
          <p>Historial de las piezas que elegiste para tu hogar</p>
        </div>

        {cargando ? (
          <p className="mensaje-carga" role="status">
            Buscando tu historial de compras...
          </p>
        ) : error ? (
          <div className="pedidos-tarjeta-estado" role="alert">
            <p className="pedidos-error-texto">{error}</p>
            <button type="button" className="pedidos-btn-primario" onClick={handleReintentar}>
              Intentar de nuevo
            </button>
          </div>
        ) : pedidos.length === 0 ? (
          <div className="pedidos-tarjeta-estado">
            <p className="pedidos-vacio-titulo">
              Todavía no registraste ninguna compra en tu historial.
            </p>
            <p className="pedidos-vacio-subtexto">
              Cuando elijas tus próximas piezas del taller, vas a encontrar cada detalle guardado acá.
            </p>
            <Link to="/productos" className="pedidos-btn-primario">
              Explorar el catálogo
            </Link>
          </div>
        ) : (
          <div className="pedidos-lista">
            {pedidos.map((pedido) => {
              const referencia = String(pedido._id || '').slice(-6).toUpperCase()
              const cantidadPiezas = (pedido.items || []).reduce(
                (acc, item) => acc + (item.cantidad || 0),
                0
              )

              return (
                <article key={pedido._id} className="pedido-card">
                  {/* Cabecera del historial: referencia y fecha */}
                  <div className="pedido-card-header">
                    <div className="pedido-meta">
                      <h2 className="pedido-referencia">
                        Compra {referencia ? `#${referencia}` : 'registrada'}
                      </h2>
                      <time className="pedido-fecha" dateTime={pedido.createdAt}>
                        {formatearFechaHora(pedido.createdAt)}
                      </time>
                    </div>
                    <span className="pedido-cantidad-badge">
                      {cantidadPiezas} {cantidadPiezas === 1 ? 'pieza' : 'piezas'}
                    </span>
                  </div>

                  {/* Detalle de productos comprados */}
                  <ul className="pedido-items">
                    {(pedido.items || []).map((item, index) => {
                      const subtotal = (item.precio || 0) * (item.cantidad || 0)

                      return (
                        <li
                          key={`${pedido._id}-${item.productoId || index}-${index}`}
                          className="pedido-item"
                        >
                          <div className="pedido-item-info">
                            {item.productoId ? (
                              <Link
                                to={`/productos/${item.productoId}`}
                                className="pedido-item-nombre"
                              >
                                {item.nombre}
                              </Link>
                            ) : (
                              <span className="pedido-item-nombre">{item.nombre}</span>
                            )}
                            <span className="pedido-item-detalle">
                              {item.cantidad} {item.cantidad === 1 ? 'unidad' : 'unidades'} ×{' '}
                              {formatearPrecio(item.precio)}
                            </span>
                          </div>
                          <span className="pedido-item-subtotal">
                            {formatearPrecio(subtotal)}
                          </span>
                        </li>
                      )
                    })}
                  </ul>

                  {/* Total de la compra */}
                  <div className="pedido-card-footer">
                    <span className="pedido-total-etiqueta">Total abonado</span>
                    <span className="pedido-total-valor">{formatearPrecio(pedido.total)}</span>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </main>
  )
}