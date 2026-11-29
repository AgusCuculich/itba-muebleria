import { useState } from "react";
import toast from "react-hot-toast";
import { registerUser } from "../../services/api";

export function RegisterForm() {
  const [loading, setLoading] = useState(false);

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
    } catch (err) {
      console.error("Error:", err);
      toast.error(err.message || "Error de conexión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="nombre">
        Nombre <span className="required-field">*</span>
      </label>
      <input
        id="nombre"
        type="text"
        name="nombre"
        placeholder="Nombre"
        autoComplete="name"
        required
      />

      <label htmlFor="email">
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
      />

      <label htmlFor="password">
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
      />
      <small id="password-help">Mínimo 6 caracteres.</small>

      <button type="submit" disabled={loading}>
        {loading ? "Registrando..." : "Registrarse"}
      </button>
    </form>
  );
}