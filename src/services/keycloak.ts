import Keycloak from 'keycloak-js';
import { environment } from '../config/environment';

export const keycloak = new Keycloak({
  url: environment.keycloak.url,
  realm: environment.keycloak.realm,
  clientId: environment.keycloak.clientId,
});

// Evita doble inicialización bajo React StrictMode
let initPromise: Promise<boolean> | null = null;

export function initKeycloak(): Promise<boolean> {
  initPromise ??= keycloak.init({
    onLoad: 'check-sso',
    pkceMethod: 'S256',
    checkLoginIframe: false,
  });
  return initPromise;
}

export async function refreshKeycloakToken(minValidity = 30): Promise<string | null> {
  if (!keycloak.authenticated) {
    return null;
  }

  try {
    await keycloak.updateToken(minValidity);
    return keycloak.token ?? null;
  } catch {
    return null;
  }
}

export function loginWithKeycloak(redirectPath = '/'): Promise<void> {
  const redirectUri = `${window.location.origin}${redirectPath.startsWith('/') ? redirectPath : '/'}`;
  return keycloak.login({ redirectUri });
}

export function registerWithKeycloak(redirectPath = '/'): Promise<void> {
  const redirectUri = `${window.location.origin}${redirectPath.startsWith('/') ? redirectPath : '/'}`;
  return keycloak.register({ redirectUri });
}

export function logoutFromKeycloak(): Promise<void> {
  return keycloak.logout({ redirectUri: `${window.location.origin}/login` });
}
