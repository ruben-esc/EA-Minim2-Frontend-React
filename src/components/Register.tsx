import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../utils/api-error';

export function Register() {
  const { register } = useAuth();
  const [redirecting, setRedirecting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleRegister = async () => {
    if (redirecting) return;
    setRedirecting(true);
    setSubmitError(null);
    try {
      await register('/');
    } catch (err) {
      setSubmitError(errorMessage(err));
      setRedirecting(false);
    }
  };

  return (
    <section className="kp-auth-shell">
      <div className="kp-auth-header">
        <span className="kp-badge kp-badge--leisure">Únete a Huddle</span>
        <h1>Crear cuenta</h1>
        <p>
          Crea tu cuenta o regístrate con Google en Keycloak. Si eres una tienda, podrás solicitar
          el rol de tienda desde tu perfil en Preferencias una vez inicies sesión.
        </p>
      </div>

      {submitError && <p role="alert">{submitError}</p>}

      <button
        type="button"
        disabled={redirecting}
        onClick={handleRegister}
        style={{ width: '100%' }}
      >
        {redirecting ? 'Redirigiendo a Keycloak…' : 'Crear cuenta con Keycloak'}
      </button>

      <p className="kp-auth-footer">
        ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
      </p>
    </section>
  );
}
