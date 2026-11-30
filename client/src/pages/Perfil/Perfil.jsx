import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../../components/auth/AuthProvider'
import { fetchPerfil } from '../../services/api'
import './Perfil.css'

// Formatea la fecha ISO del backend a formato legible en español argentino
const formatearFecha = (fechaIso) => {
  if (!fechaIso) return 'No disponible'
  const fecha = new Date(fechaIso)
  if (Number.isNaN(fecha.getTime())) return 'No disponible'

  return fecha.toLocaleDateString('es-AR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export const Perfil = () => {
  const { user, getAuthHeaders, logout } = useAuth()

  const [perfil, setPerfil] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  // Contador para poder reintentar la carga sin disparar setState síncrono dentro del useEffect
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    const tituloAnterior = document.title
    document.title = 'Hermanos Jota - Mi Perfil'
    return () => {
      document.title = tituloAnterior
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    fetchPerfil(getAuthHeaders(), { signal: controller.signal })
      .then((data) => {
        setPerfil(data)
        setError('')
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        if (err.status === 401) {
          logout()
          return
        }
        setError(err.message || 'No pudimos cargar los datos de tu cuenta.')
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

  // Usa los datos frescos de la API o los del contexto como respaldo
  const datosUsuario = perfil || user
  const esAdmin = datosUsuario?.rol === 'administrador'
  const nombreVisible = datosUsuario?.nombre || 'Mi cuenta'
  const inicial = (datosUsuario?.nombre || datosUsuario?.email || 'U')
    .trim()
    .charAt(0)
    .toUpperCase()

  return (
    <main>
      <section className="perfil-seccion">
        <div className="perfil-encabezado">
          <h1>Mi Perfil</h1>
          <p>Consultá los datos de tu cuenta en Hermanos Jota</p>
        </div>

        {cargando ? (
          <p className="mensaje-carga" role="status">
            Cargando los datos de tu cuenta...
          </p>
        ) : error && !datosUsuario ? (
          <div className="perfil-tarjeta perfil-estado-error" role="alert">
            <p>{error}</p>
            <button type="button" className="perfil-btn-primario" onClick={handleReintentar}>
              Intentar de nuevo
            </button>
          </div>
        ) : (
          <article className="perfil-tarjeta">
            {error && (
              <div className="perfil-alerta-error" role="alert" aria-live="polite">
                <span>{error}</span>
                <button type="button" className="perfil-btn-reintentar" onClick={handleReintentar}>
                  Reintentar
                </button>
              </div>
            )}

            {/* Cabecera con avatar, nombre y rol */}
            <div className="perfil-cabecera">
              <div className="perfil-avatar" aria-hidden="true">
                {inicial}
              </div>
              <div className="perfil-resumen">
                <h2 className="perfil-nombre">{nombreVisible}</h2>
                <span
                  className={`perfil-badge-rol ${
                    esAdmin ? 'perfil-badge-rol--admin' : 'perfil-badge-rol--cliente'
                  }`}
                >
                  {esAdmin ? 'Administrador' : 'Cliente'}
                </span>
              </div>
            </div>

            {/* Datos de la cuenta */}
            <dl className="perfil-datos-grid">
              <div className="perfil-dato-item">
                <dt className="perfil-dato-etiqueta">Nombre completo</dt>
                <dd className="perfil-dato-valor">{nombreVisible}</dd>
              </div>

              <div className="perfil-dato-item">
                <dt className="perfil-dato-etiqueta">Correo electrónico</dt>
                <dd className="perfil-dato-valor">{datosUsuario?.email || 'No disponible'}</dd>
              </div>

              <div className="perfil-dato-item">
                <dt className="perfil-dato-etiqueta">Tipo de cuenta</dt>
                <dd className="perfil-dato-valor">
                  {esAdmin ? 'Administrador del catálogo' : 'Cliente de la tienda'}
                </dd>
              </div>

              <div className="perfil-dato-item">
                <dt className="perfil-dato-etiqueta">Miembro desde</dt>
                <dd className="perfil-dato-valor">{formatearFecha(datosUsuario?.createdAt)}</dd>
              </div>
            </dl>

            {/* Accesos rápidos según rol */}
            <div className="perfil-acciones">
              {esAdmin ? (
                <Link to="/admin/crear-producto" className="perfil-btn-primario">
                  Ir al Panel de Administrador
                </Link>
              ) : (
                <Link to="/mis-pedidos" className="perfil-btn-primario">
                  Ver mis pedidos
                </Link>
              )}

              <Link to="/productos" className="perfil-btn-secundario">
                Explorar catálogo
              </Link>
            </div>
          </article>
        )}
      </section>
    </main>
  )
}