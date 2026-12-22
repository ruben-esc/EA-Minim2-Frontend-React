// Ajustes de la app. UN solo fichero: las URLs de la API y Keycloak se cambian aquí.

export const environment = {
  // TODO(prod): sustituir por la URL pública de la API en producción
  apiUrl: (import.meta.env.VITE_API_URL ?? 'http://localhost:1337').replace(/\/$/, ''),
  // TODO(prod): sustituir por la URL pública de Socket.IO en producción
  socketUrl: (import.meta.env.VITE_SOCKET_URL ?? 'http://localhost:1337').replace(/\/$/, ''),
  keycloak: {
    // TODO(prod): sustituir por la URL pública de Keycloak en producción
    url: (import.meta.env.VITE_KEYCLOAK_URL ?? 'http://localhost:8080').replace(/\/$/, ''),
    realm: import.meta.env.VITE_KEYCLOAK_REALM ?? 'proyecto-ea',
    clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID ?? 'ea-react',
  },
};
