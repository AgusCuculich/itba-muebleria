import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
// NUEVO: contexto de sesión y función para enviar POST /api/pedidos
import { useAuth } from '../auth/AuthProvider'
import { createOrder } from '../../services/api'
import './PanelCarrito.css'

const IMAGE_URL = import.meta.env.VITE_IMAGE_URL || 'http://localhost:3000/images/'

// Formato de moneda consistente con la vista de detalle
const formatearPrecio = (valor) => `$ ${(valor || 0).toLocaleString('es-AR')}`

// Panel lateral (drawer) con los productos del carrito.
export const PanelCarrito = ({
  abierto,
  onCerrar,
  carrito,
  onModificarCantidad,
  onEliminar,
  // NUEVO: función que viene de Layout.jsx para vaciar el carrito tras comprar
  onVaciarCarrito,
}) => {
  // NUEVO: controla el estado de carga y el mensaje de compra exitosa o error
  const [procesando, setProcesando] = useState(false)
  const [estadoCompra, setEstadoCompra] = useState({ tipo: '', mensaje: '' })

  const { isAuthenticated, getAuthHeaders, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // Total a pagar, calculado en cada render a partir del carrito
  const totalPrecio = carrito.reduce((acc, item) => acc + (item.precio || 0) * (item.cantidad || 0), 0)

  // NUEVO: limpia los avisos de compra antes de cerrar el panel
  const handleCerrar = () => {
    setEstadoCompra({ tipo: '', mensaje: '' })
    onCerrar()
  }

  // NUEVO: cierra el panel y lleva al historial de pedidos
  const handleIrAMisPedidos = () => {
    handleCerrar()
    navigate('/mis-pedidos')
  }

  // NUEVO: exige sesión, envía el pedido al backend con JWT y vacía el carrito
  const handleFinalizarCompra = async () => {
    if (carrito.length === 0 || procesando) return

    if (!isAuthenticated) {
      handleCerrar()
      navigate('/login', { state: { from: location } })
      return
    }

    setProcesando(true)
    setEstadoCompra({ tipo: '', mensaje: '' })

    try {
      const payload = {
        items: carrito.map((item) => ({
          productoId: String(item.id || item._id || item.slug),
          nombre: item.nombre,
          cantidad: item.cantidad,
          precio: item.precio,
        })),
        total: totalPrecio,
      }

      await createOrder(payload, getAuthHeaders())

      // Vacía el carrito automáticamente tras un pedido exitoso
      onVaciarCarrito?.()
      setEstadoCompra({
        tipo: 'exito',
        mensaje: '¡Compra realizada! Guardamos tu pedido en tu historial.',
      })
    } catch (error) {
      if (error.status === 401) {
        logout()
        handleCerrar()
        navigate('/login', { state: { from: location } })
        return
      }

      setEstadoCompra({
        tipo: 'error',
        mensaje: error.message || 'No pudimos registrar tu pedido. Intentá nuevamente.',
      })
    } finally {
      setProcesando(false)
    }
  }

  return (
    <>
      {/* Fondo oscuro detrás del panel: al hacer click, lo cierra */}
      <div
        className={`overlay-carrito ${abierto ? 'abierto' : ''}`}
        onClick={handleCerrar}
        aria-hidden="true"
      />

      {/* Panel lateral; la clase "abierto" dispara la animación por CSS */}
      <aside className={`panel-carrito ${abierto ? 'abierto' : ''}`} aria-hidden={!abierto}>
        <div className="header-panel">
          <h2>Tu selección</h2>
          <button type="button" className="btn-cerrar" aria-label="Cerrar carrito" onClick={handleCerrar}>
            ×
          </button>
        </div>

        <div className="contenido-carrito">
          {/* NUEVO: si recién se confirmó la compra, muestra el aviso y el botón al historial */}
          {estadoCompra.tipo === 'exito' ? (
            <div className="alerta-carrito alerta-carrito--exito" role="status" aria-live="polite">
              <p className="alerta-carrito-titulo">{estadoCompra.mensaje}</p>
              <p className="alerta-carrito-subtexto">
                Podés revisar el detalle de tus piezas cuando quieras desde tu cuenta.
              </p>
              <button
                type="button"
                className="btn-ver-pedidos"
                onClick={handleIrAMisPedidos}
              >
                Ver mis pedidos
              </button>
            </div>
          ) : carrito.length === 0 ? (
            // Estado vacío
            <p className="mensaje-vacio-carrito">
              Todavía no elegiste ninguna pieza. Están esperando en el taller.
            </p>
          ) : (
            // Un bloque por cada producto del carrito
            carrito.map((item) => (
              <div key={item.id} className="item-carrito">
                {/* Si falla la carga de la imagen, se oculta */}
                <img
                  src={`${IMAGE_URL}${item.imagen}`}
                  alt={item.nombre}
                  className="item-imagen"
                  onError={(e) => (e.currentTarget.style.display = 'none')}
                />

                <div className="item-detalles">
                  <h3 className="item-nombre">{item.nombre}</h3>
                  <p className="item-precio">{formatearPrecio(item.precio)} c/u</p>

                  <div className="item-controles">
                    <div className="controles-cantidad">
                      <button
                        type="button"
                        className="btn-cantidad"
                        onClick={() => onModificarCantidad(item.id, -1)}
                        aria-label="Restar una unidad"
                      >
                        -
                      </button>
                      <span className="cantidad-valor">{item.cantidad}</span>
                      <button
                        type="button"
                        className="btn-cantidad"
                        onClick={() => onModificarCantidad(item.id, 1)}
                        disabled={item.stock !== undefined && item.cantidad >= item.stock}
                        aria-label="Sumar una unidad"
                      >
                        +
                      </button>
                    </div>

                    <button type="button" className="btn-eliminar" onClick={() => onEliminar(item.id)}>
                      Quitar todo
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pie del panel: avisos, total y botón de compra (deshabilitado si el carrito está vacío) */}
        <div className="footer-panel">
          {/* NUEVO: muestra mensaje de error si falla el envío del pedido */}
          {estadoCompra.tipo === 'error' && (
            <div className="alerta-carrito alerta-carrito--error" role="alert" aria-live="polite">
              {estadoCompra.mensaje}
            </div>
          )}

          {/* NUEVO: aviso si intenta comprar sin haber iniciado sesión */}
          {!isAuthenticated && carrito.length > 0 && (
            <p className="aviso-login-carrito">
              Necesitás iniciar sesión para registrar tu pedido.
            </p>
          )}

          <div className="total-carrito">
            <span>Total:</span>
            <span>{formatearPrecio(totalPrecio)}</span>
          </div>

          <button
            type="button"
            className="btn-primario btn-bloque"
            disabled={carrito.length === 0 || procesando}
            onClick={handleFinalizarCompra}
          >
            {procesando
              ? 'Registrando pedido...'
              : isAuthenticated
                ? 'Finalizar compra'
                : 'Iniciar sesión para comprar'}
          </button>
        </div>
      </aside>
    </>
  )
}