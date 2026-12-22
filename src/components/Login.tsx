import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../utils/api-error';

// Solo se acepta como destino una ruta interna de la aplicación
function safeRedirect(from: unknown): string {
  return typeof from === 'string' && from.startsWith('/') && !from.startsWith('//') ? from : '/';
}

export function Login() {
  const { login } = useAuth();
  const location = useLocation();
  const from = safeRedirect((location.state as { from?: string } | null)?.from);

  const [redirecting, setRedirecting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleLogin = async () => {
    if (redirecting) return;
    setRedirecting(true);
    setSubmitError(null);
    try {
      await login(from);
    } catch (err) {
      setSubmitError(errorMessage(err));
      setRedirecting(false);
    }
  };

  return (
    <section className="kp-auth-shell">
      <div className="kp-auth-header">
        <span className="kp-badge kp-badge--sport">Deporte &amp; Ocio Presencial</span>
        <h1>Iniciar sesión</h1>
        <p>
          Accede con tu cuenta de Huddle o con Google a través del inicio de sesión único
          (Keycloak).
        </p>
      </div>

      {submitError && <p role="alert">{submitError}</p>}

      <button type="button" disabled={redirecting} onClick={handleLogin} style={{ width: '100%' }}>
        {redirecting ? 'Redirigiendo a Keycloak…' : 'Iniciar sesión con Keycloak'}
      </button>

      <p className="kp-auth-footer">
        ¿No tienes cuenta? <Link to="/register">Regístrate aquí</Link>
      </p>
    </section>
  );
}
