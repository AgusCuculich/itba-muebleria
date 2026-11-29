import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../../context/AuthContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;
const ANIMATION_MS = 200;

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const INPUT_BASE_CLASS =
  'w-full rounded-lg border bg-white px-4 py-3 text-base text-carbon placeholder:text-carbon/50 transition-shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-siena motion-reduce:transition-none';

const PRIMARY_BTN_CLASS =
  'w-full rounded-lg border border-siena bg-siena px-6 py-3 text-base font-medium text-alabastro transition-colors hover:bg-transparent hover:text-siena active:bg-siena/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-siena focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-siena disabled:hover:text-alabastro motion-reduce:transition-none';

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function mapAuthErrorMessage(error, vista) {
  if (!error || typeof error.status !== 'number') {
    return 'No pudimos comunicarnos con el taller. Probá de nuevo en un rato.';
  }

  if (vista === 'login') {
    if (error.status === 401 || error.status === 400) {
      return 'El e-mail o la contraseña no coinciden. Probá de nuevo.';
    }
  }

  if (vista === 'register') {
    if (error.status === 400) {
      if (error.message && error.message.toLowerCase().includes('ya tiene una cuenta')) {
        return 'Ese e-mail ya tiene una cuenta. Probá ingresando.';
      }
      return error.message || 'Revisá los datos ingresados y probá de nuevo.';
    }
  }

  return 'No pudimos comunicarnos con el taller. Probá de nuevo en un rato.';
}

export const AuthModal = ({ abierto, onCerrar, triggerRef }) => {
  const { user, isAuthenticated, login, register, logout } = useAuth();

  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [vista, setVista] = useState('login');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [fieldErrors, setFieldErrors] = useState({});
  const [generalStatus, setGeneralStatus] = useState({ type: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const dialogRef = useRef(null);
  const firstInputRef = useRef(null);
  const accountActionRef = useRef(null);
  const previousFocusRef = useRef(null);
  const closeSuccessTimerRef = useRef(null);

  const titleId = useId();
  const emailId = useId();
  const passwordId = useId();

  const clearTimers = () => {
    if (closeSuccessTimerRef.current) {
      clearTimeout(closeSuccessTimerRef.current);
      closeSuccessTimerRef.current = null;
    }
  };

  // Apertura y cierre con animación respetando prefers-reduced-motion
  useEffect(() => {
    if (abierto) {
      clearTimers();
      previousFocusRef.current = document.activeElement;
      const reduced = prefersReducedMotion();

      const frameId = requestAnimationFrame(() => {
        setVista('login');
        setEmail('');
        setPassword('');
        setFieldErrors({});
        setGeneralStatus({ type: '', message: '' });
        setIsSubmitting(false);
        setMounted(true);

        if (reduced) {
          setVisible(true);
        } else {
          requestAnimationFrame(() => {
            setVisible(true);
          });
        }
      });

      return () => cancelAnimationFrame(frameId);
    }

    if (!mounted) return undefined;

    clearTimers();
    const reduced = prefersReducedMotion();
    const frameId = requestAnimationFrame(() => {
      setVisible(false);
    });

    const delay = reduced ? 0 : ANIMATION_MS;
    const timer = setTimeout(() => {
      setMounted(false);
      const returnTarget = triggerRef?.current || previousFocusRef.current;
      if (returnTarget && typeof returnTarget.focus === 'function') {
        returnTarget.focus();
      }
    }, delay);

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(timer);
    };
  }, [abierto, mounted, triggerRef]);

  // Bloquear scroll del body mientras el modal está abierto
  useEffect(() => {
    if (!mounted) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mounted]);

  // Foco inicial al abrir o al cambiar de vista
  useEffect(() => {
    if (!mounted || !visible) return undefined;

    const timer = setTimeout(() => {
      if (isAuthenticated && generalStatus.type !== 'success') {
        accountActionRef.current?.focus();
      } else {
        firstInputRef.current?.focus();
      }
    }, 10);

    return () => clearTimeout(timer);
  }, [mounted, visible, vista, isAuthenticated, generalStatus.type]);

  // Tecla Escape y focus trap dentro del modal
  useEffect(() => {
    if (!mounted) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCerrar();
        return;
      }

      if (event.key !== 'Tab' || !dialogRef.current) return;

      const focusables = Array.from(dialogRef.current.querySelectorAll(FOCUSABLE_SELECTOR));
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey) {
        if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
          event.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last || !dialogRef.current.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mounted, onCerrar]);

  useEffect(() => {
    return () => clearTimers();
  }, []);

  if (!mounted) return null;

  const switchView = (nextVista) => {
    setVista(nextVista);
    setPassword('');
    setFieldErrors({});
    setGeneralStatus({ type: '', message: '' });
  };

  const handleFieldChange = (field, value) => {
    if (field === 'email') setEmail(value);
    if (field === 'password') setPassword(value);

    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (generalStatus.message) {
      setGeneralStatus({ type: '', message: '' });
    }
  };

  const validateForm = () => {
    const errors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      errors.email = 'Ingresá tu e-mail para continuar.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Ingresá un e-mail válido (ej: tu@correo.com).';
    }

    if (!password) {
      errors.password = 'Ingresá tu contraseña.';
    } else if (password.length < MIN_PASSWORD_LENGTH) {
      errors.password = `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`;
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    setGeneralStatus({ type: '', message: '' });

    if (!validateForm()) {
      setGeneralStatus({
        type: 'error',
        message: 'Revisá los campos marcados antes de continuar.',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const normalizedEmail = email.trim().toLowerCase();
      if (vista === 'login') {
        await login(normalizedEmail, password);
        setGeneralStatus({
          type: 'success',
          message: '¡Qué bueno verte de nuevo! Ya ingresaste a tu cuenta.',
        });
      } else {
        await register(normalizedEmail, password);
        setGeneralStatus({
          type: 'success',
          message: '¡Bienvenido al taller! Tu cuenta ya está lista.',
        });
      }

      closeSuccessTimerRef.current = setTimeout(() => {
        onCerrar();
      }, 450);
    } catch (error) {
      setGeneralStatus({
        type: 'error',
        message: mapAuthErrorMessage(error, vista),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => {
    logout();
    onCerrar();
  };

  const showAccountView = isAuthenticated && generalStatus.type !== 'success';

  const modalContent = (
    <div
      className={`fixed inset-0 z-[1000] flex items-center justify-center bg-carbon/50 p-4 overflow-y-auto transition-opacity duration-200 motion-reduce:transition-none ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onCerrar();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl bg-white p-6 sm:p-8 shadow-xl border border-carbon/10 transition-all duration-200 motion-reduce:transition-none motion-reduce:transform-none ${
          visible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-2'
        }`}
      >
        <button
          type="button"
          onClick={onCerrar}
          aria-label="Cerrar ventana"
          className="absolute top-4 right-4 inline-flex items-center justify-center rounded-lg p-1.5 text-carbon/75 transition-colors hover:bg-alabastro/60 hover:text-siena active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-siena motion-reduce:transition-none motion-reduce:active:scale-100"
        >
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
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {showAccountView ? (
          <div className="flex flex-col gap-5 pr-6">
            <div>
              <h2
                id={titleId}
                className="font-serif text-siena text-xl sm:text-2xl font-bold uppercase tracking-wider leading-tight"
              >
                Tu cuenta
              </h2>
              <p className="mt-2 font-sans text-sm sm:text-base text-carbon/85">
                Ingresaste con tu e-mail al taller de Hermanos Jota.
              </p>
            </div>

            <div className="rounded-lg border border-carbon/20 bg-alabastro/40 px-4 py-3">
              <span className="block text-xs font-medium uppercase tracking-wider text-carbon/70">
                E-mail activo
              </span>
              <p className="mt-1 break-all font-sans text-base font-medium text-carbon">
                {user?.email}
              </p>
            </div>

            <button
              ref={accountActionRef}
              type="button"
              onClick={handleLogout}
              className={PRIMARY_BTN_CLASS}
            >
              Cerrar sesión
            </button>
          </div>
        ) : (
          <div>
            <div className="pr-8">
              <h2
                id={titleId}
                className="font-serif text-siena text-xl sm:text-2xl font-bold uppercase tracking-wider leading-tight"
              >
                {vista === 'login' ? 'Ingresar a tu cuenta' : 'Registrate'}
              </h2>
              <p className="mt-2 font-sans text-sm sm:text-base text-carbon/85">
                {vista === 'login'
                  ? 'Bienvenido nuevamente. Ingresá tus datos.'
                  : 'Completá los datos para registrarte.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col font-sans">
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor={emailId} className="text-sm sm:text-base font-medium text-carbon">
                    E-mail
                  </label>
                  <input
                    ref={firstInputRef}
                    id={emailId}
                    type="email"
                    name="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => handleFieldChange('email', e.target.value)}
                    placeholder="tu@correo.com"
                    required
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={fieldErrors.email ? `${emailId}-error` : undefined}
                    className={`${INPUT_BASE_CLASS} ${
                      fieldErrors.email
                        ? 'border-rosa-polvoriento ring-1 ring-rosa-polvoriento'
                        : 'border-carbon/35'
                    }`}
                  />
                  {fieldErrors.email && (
                    <span
                      id={`${emailId}-error`}
                      aria-live="polite"
                      className="rounded border border-rosa-polvoriento bg-rosa-polvoriento/20 px-2.5 py-1.5 text-sm font-medium text-carbon"
                    >
                      {fieldErrors.email}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor={passwordId} className="text-sm sm:text-base font-medium text-carbon">
                    Contraseña
                  </label>
                  <input
                    id={passwordId}
                    type="password"
                    name="password"
                    autoComplete={vista === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => handleFieldChange('password', e.target.value)}
                    placeholder="Escribí tu contraseña"
                    required
                    minLength={MIN_PASSWORD_LENGTH}
                    aria-invalid={Boolean(fieldErrors.password)}
                    aria-describedby={fieldErrors.password ? `${passwordId}-error` : undefined}
                    className={`${INPUT_BASE_CLASS} ${
                      fieldErrors.password
                        ? 'border-rosa-polvoriento ring-1 ring-rosa-polvoriento'
                        : 'border-carbon/35'
                    }`}
                  />
                  {fieldErrors.password && (
                    <span
                      id={`${passwordId}-error`}
                      aria-live="polite"
                      className="rounded border border-rosa-polvoriento bg-rosa-polvoriento/20 px-2.5 py-1.5 text-sm font-medium text-carbon"
                    >
                      {fieldErrors.password}
                    </span>
                  )}
                </div>
              </div>

              {/* Espacio entre el último campo y el botón reservado para mensajes generales */}
              <div aria-live="polite" className="my-5 min-h-[2.75rem] flex items-center">
                {generalStatus.message && (
                  <div
                    role={generalStatus.type === 'error' ? 'alert' : 'status'}
                    className={`w-full rounded-lg border px-3.5 py-2.5 text-sm font-medium text-carbon ${
                      generalStatus.type === 'success'
                        ? 'border-salvia bg-salvia/20'
                        : 'border-rosa-polvoriento bg-rosa-polvoriento/20'
                    }`}
                  >
                    {generalStatus.message}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting || generalStatus.type === 'success'}
                className={PRIMARY_BTN_CLASS}
              >
                {vista === 'login'
                  ? isSubmitting
                    ? 'Ingresando…'
                    : 'Ingresar'
                  : isSubmitting
                    ? 'Creando tu cuenta…'
                    : 'Registrarme'}
              </button>
            </form>

            <p className="mt-5 text-center font-sans text-sm text-carbon/85">
              {vista === 'login' ? '¿Todavía no tenés cuenta? ' : '¿Ya tenés cuenta? '}
              <button
                type="button"
                onClick={() => switchView(vista === 'login' ? 'register' : 'login')}
                className="inline font-sans text-sm font-medium text-siena underline underline-offset-2 hover:text-[#8A4424] active:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-siena rounded px-1"
              >
                {vista === 'login' ? 'Registrate' : 'Ingresá'}
              </button>
            </p>
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
