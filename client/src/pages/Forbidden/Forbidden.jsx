import { Link } from "react-router";
import "../../components/auth/AuthForm.css";

export function Forbidden() {
  return (
    <main>
      <section className="auth-seccion">
        <div className="auth-encabezado">
          <h1>Acceso denegado</h1>
          <p className="auth-subtitulo">
            No tenés permisos para ingresar a esta sección.
          </p>
        </div>

        <div className="auth-tarjeta">
          <p className="auth-pie">
            <Link to="/" className="auth-link">
              Volver al inicio
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
