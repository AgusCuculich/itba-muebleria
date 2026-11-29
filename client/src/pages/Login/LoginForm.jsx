import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import toast from "react-hot-toast";
import { loginUser } from "../../services/api";
import { useAuth } from "../../components/auth/AuthProvider";
import "../../components/auth/AuthForm.css";

export function LoginForm() {
  const [loading, setLoading] = useState(false);
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname ? location.state.from : "/";

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;

    const formData = new FormData(form);
    const credentials = {
      email: formData.get("email").trim(),
      password: formData.get("password"),
    };

    setLoading(true);
    try {
      const data = await loginUser(credentials);
      login(data.token);
      form.reset();
      toast.success("Sesión iniciada exitosamente");
      navigate(from, { replace: true });
    } catch (err) {
      console.error("Error:", err);
      toast.error(err.message || "Error de conexión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      <section className="auth-seccion">
        <div className="auth-encabezado">
          <h1>Iniciar sesión</h1>
          <p className="auth-subtitulo">
            Ingresá con tu cuenta para sumar piezas a tu hogar y seguir tus pedidos.
          </p>
        </div>

        <div className="auth-tarjeta">
          <form onSubmit={handleSubmit} className="auth-formulario">
            <div className="auth-campo">
              <label htmlFor="email" className="auth-etiqueta">
                Email <span className="required-field">*</span>
              </label>
              <input
                id="email"
                type="email"
                name="email"
                placeholder="tu-email@gmail.com"
                maxLength={254}
                autoComplete="email"
                required
                className="auth-input"
              />
            </div>

            <div className="auth-campo">
              <label htmlFor="password" className="auth-etiqueta">
                Contraseña <span className="required-field">*</span>
              </label>
              <input
                id="password"
                type="password"
                name="password"
                placeholder="Contraseña"
                maxLength={72}
                autoComplete="current-password"
                required
                className="auth-input"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="auth-btn-submit"
            >
              {loading ? "Iniciando sesión..." : "Iniciar sesión"}
            </button>
          </form>

          <p className="auth-pie">
            ¿Todavía no tenés cuenta?{" "}
            <Link to="/registro" className="auth-link">
              Registrate acá
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
