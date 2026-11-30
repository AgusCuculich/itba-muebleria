import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router'
import { useAuth } from '../auth/AuthProvider'
// NUEVO: importa la ventana modal que muestra las opciones según el rol del usuario
import { ModalPerfil } from './ModalPerfil'
import './NavBar.css'

const IMAGE_URL = import.meta.env.VITE_IMAGE_URL || 'http://localhost:3000/images/'

// Links de navegación definidos como datos: agregar una página nueva
// es sumar una línea acá, en vez de copiar un bloque <li> entero.
const LINKS = [
  { href: '/', texto: 'Home' },
  { href: '/productos', texto: 'Catálogo' },
  { href: '/contacto', texto: 'Contacto' },
]

export const NavBar = ({ contador, onAbrirCarrito }) => {
  const [menuAbierto, setMenuAbierto] = useState(false)
  // NUEVO: controla si la ventana modal del perfil está abierta o cerrada
  const [modalPerfilAbierto, setModalPerfilAbierto] = useState(false)
  const { isAuthenticated, user, logout } = useAuth()
  const navigate = useNavigate()

  const cerrarMenu = () => setMenuAbierto(false)

  // NUEVO: cierra el menú mobile (si estaba abierto) y abre la ventana modal del perfil
  const handleAbrirPerfil = () => {
    setMenuAbierto(false)
    setModalPerfilAbierto(true)
  }

  // NUEVO: cierra menú mobile y modal de perfil antes de abrir el panel lateral del carrito
  const handleAbrirCarrito = () => {
    setMenuAbierto(false)
    setModalPerfilAbierto(false)
    onAbrirCarrito()
  }

  const handleLogout = () => {
    logout()
    // NUEVO: cierra la ventana modal al cerrar sesión
    setModalPerfilAbierto(false)
    cerrarMenu()
    navigate('/')
  }

  // NUEVO: Fragment (<>...</>) para poder devolver el <header> y el <ModalPerfil /> juntos
  return (
    <>
      <header className="header-principal">
        <div className="header-contenido">
          <Link to="/" className="logo-link" onClick={cerrarMenu}>
            <img className="img-logo" src={`${IMAGE_URL}logo.svg`} alt="Hermanos Jota" />
          </Link>

          {/* Navegación (en desktop horizontal, en mobile desplegable) */}
          <nav className={`navegacion-principal ${menuAbierto ? 'abierto' : ''}`}>
            <ul className="lista-nav">
              {LINKS.map(({ href, texto }) => (
                <li key={href}>
                  <NavLink
                    to={href}
                    end
                    className={({ isActive }) => `link-nav ${isActive ? 'activo' : ''}`}
                    onClick={cerrarMenu}
                  >
                    {texto}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          {/* Acciones de cabecera derecha */}
          <div className="acciones-header">
            {/* NUEVO: si está logueado (cliente o admin) muestra la bolita de perfil; si no, "Iniciar sesión" */}
            {isAuthenticated ? (
              <button
                type="button"
                className="btn-perfil"
                aria-label="Abrir menú de perfil"
                aria-haspopup="dialog"
                aria-expanded={modalPerfilAbierto}
                onClick={handleAbrirPerfil}
              >
                {/* Ícono de usuario dentro del círculo */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 20c0-4 3.6-6 8-6s8 2 8 6" />
                </svg>
              </button>
            ) : (
              <Link to="/login" className="btn-sesion" onClick={cerrarMenu}>
                Iniciar sesión
              </Link>
            )}

            {/* Botón del carrito: avisa al padre que hay que abrir el panel */}
            <button
              type="button"
              className="contenedor-carrito"
              aria-label="Carrito de compras"
              onClick={handleAbrirCarrito}
            >
              {/* Ícono de carrito (SVG inline para poder colorearlo con currentColor) */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                <path d="M4 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" />
                <path d="M15 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" />
                <path d="M17 17h-11v-14h-2" />
                <path d="M6 5l14 1l-1 7h-13" />
              </svg>

              {/* El contador solo se muestra si hay productos */}
              {contador > 0 && (
                <span className="badge-carrito" id="contador-carrito">
                  {contador}
                </span>
              )}
            </button>

            {/* Botón hamburguesa (solo mobile) */}
            <button
              type="button"
              className="btn-hamburguesa"
              aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={menuAbierto}
              onClick={() => {
                // NUEVO: asegura que la modal de perfil se cierre si se abre el menú mobile
                setModalPerfilAbierto(false)
                setMenuAbierto((prev) => !prev)
              }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {menuAbierto ? (
                  <>
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </>
                ) : (
                  <>
                    <line x1="4" y1="6" x2="20" y2="6" />
                    <line x1="4" y1="12" x2="20" y2="12" />
                    <line x1="4" y1="18" x2="20" y2="18" />
                  </>
                )}
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* NUEVO: ventana modal de perfil (se muestra cuando modalPerfilAbierto es true) */}
      <ModalPerfil
        abierto={modalPerfilAbierto}
        onCerrar={() => setModalPerfilAbierto(false)}
        user={user}
        onLogout={handleLogout}
      />
    </>
  )
}