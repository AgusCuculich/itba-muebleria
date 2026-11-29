import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import toast from "react-hot-toast";
import { registerUser } from "../../services/api";
import { useAuth } from "../../components/auth/AuthProvider";
import "../../components/auth/AuthForm.css";

export function RegisterForm() {
  const [loading, setLoading] = useState(false);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;

    const formData = new FormData(form);
    const userData = {
      nombre: formData.get("nombre").trim(),
      email: formData.get("email").trim(),
      password: formData.get("password"),
    };

    setLoading(true);
    try {
      await registerUser(userData);
      form.reset();
      toast.success("Usuario creado exitosamente");
      navigate("/login");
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
          <h1>Crear cuenta</h1>
          <p className="auth-subtitulo">
            Registrate para guardar tus piezas favoritas y seguir tus pedidos.
          </p>
        </div>

        <div className="auth-tarjeta">
          <form onSubmit={handleSubmit} className="auth-formulario">
            <div className="auth-campo">
              <label htmlFor="nombre" className="auth-etiqueta">
                Nombre <span className="required-field">*</span>
              </label>
              <input
                id="nombre"
                type="text"
                name="nombre"
                placeholder="Nombre"
                autoComplete="name"
                required
                className="auth-input"
              />
            </div>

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
                minLength={6}
                maxLength={72}
                autoComplete="new-password"
                aria-describedby="password-help"
                required
                className="auth-input"
              />
              <small id="password-help" className="auth-ayuda">
                Mínimo 6 caracteres.
              </small>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="auth-btn-submit"
            >
              {loading ? "Registrando..." : "Registrarse"}
            </button>
          </form>

          <p className="auth-pie">
            ¿Ya tenés cuenta?{" "}
            <Link to="/login" className="auth-link">
              Iniciá sesión acá
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
