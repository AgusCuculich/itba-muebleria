import { useEffect } from 'react'
import { Link } from 'react-router'
import './ModalPerfil.css'

export const ModalPerfil = ({ abierto, onCerrar, user, onLogout }) => {
  // Cierra la ventana modal al presionar Escape
  useEffect(() => {
    if (!abierto) return

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onCerrar()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [abierto, onCerrar])

  if (!abierto || !user) return null

  const esAdmin = user.rol === 'administrador'
  const nombreVisible = user.nombre || 'Mi cuenta'
  const inicial = (user.nombre || user.email || 'U').trim().charAt(0).toUpperCase()

  return (
    <div
      className="modal-perfil-overlay"
      onClick={onCerrar}
      role="presentation"
    >
      <div
        className="modal-perfil-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-perfil-titulo"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera con inicial, nombre, email y rol */}
        <div className="modal-perfil-header">
          <div className="modal-perfil-usuario">
            <div className="modal-perfil-avatar" aria-hidden="true">
              {inicial}
            </div>
            <div className="modal-perfil-datos">
              <h2 id="modal-perfil-titulo" className="modal-perfil-nombre">
                {nombreVisible}
              </h2>
              {user.email && (
                <p className="modal-perfil-email">{user.email}</p>
              )}
              <span
                className={`modal-perfil-rol ${
                  esAdmin ? 'modal-perfil-rol--admin' : 'modal-perfil-rol--cliente'
                }`}
              >
                {esAdmin ? 'Administrador' : 'Cliente'}
              </span>
            </div>
          </div>

          <button
            type="button"
            className="modal-perfil-cerrar"
            aria-label="Cerrar menú de usuario"
            onClick={onCerrar}
          >
            ×
          </button>
        </div>

        {/* Secciones según rol */}
        <nav className="modal-perfil-nav" aria-label="Opciones de cuenta">
          <Link
            to="/perfil"
            className="modal-perfil-opcion"
            onClick={onCerrar}
          >
            <span className="modal-perfil-icono" aria-hidden="true">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20c0-4 3.6-6 8-6s8 2 8 6" />
              </svg>
            </span>
            <span className="modal-perfil-texto">
              <span className="modal-perfil-opcion-titulo">Mi perfil</span>
              <span className="modal-perfil-opcion-desc">
                Consultá los datos de tu cuenta
              </span>
            </span>
          </Link>

          {esAdmin ? (
            <Link
              to="/admin/crear-producto"
              className="modal-perfil-opcion"
              onClick={onCerrar}
            >
              <span className="modal-perfil-icono" aria-hidden="true">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="3" width="7" height="7" rx="1" />
                  <rect x="14" y="3" width="7" height="7" rx="1" />
                  <rect x="3" y="14" width="7" height="7" rx="1" />
                  <path d="M17.5 14v7" />
                  <path d="M14 17.5h7" />
                </svg>
              </span>
              <span className="modal-perfil-texto">
                <span className="modal-perfil-opcion-titulo">
                  Panel de administrador
                </span>
                <span className="modal-perfil-opcion-desc">
                  Cargá nuevas piezas al catálogo
                </span>
              </span>
            </Link>
          ) : (
            <Link
              to="/mis-pedidos"
              className="modal-perfil-opcion"
              onClick={onCerrar}
            >
              <span className="modal-perfil-icono" aria-hidden="true">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                  <path d="M3 6h18" />
                  <path d="M16 10a4 4 0 0 1-8 0" />
                </svg>
              </span>
              <span className="modal-perfil-texto">
                <span className="modal-perfil-opcion-titulo">Mis pedidos</span>
                <span className="modal-perfil-opcion-desc">
                  Revisá el historial de tus compras
                </span>
              </span>
            </Link>
          )}
        </nav>

        {/* Cierre de sesión */}
        <div className="modal-perfil-footer">
          <button
            type="button"
            className="modal-perfil-logout"
            onClick={onLogout}
          >
            Cerrar sesión
          </button>
        </div>
      </div>
    </div>
  )
}