import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'https://89tr6b3c-4242.brs.devtunnels.ms/api';

export const apiClient = axios.create({
  baseURL: API_URL,
  withCredentials: true, 
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Tunnel-Skip-AntiPhishing-Threshold': 'true'
  }
});

// CONFIGURACIÓN DEL INTERCEPTOR CONDICIONAL
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const { response, config } = error;

    // 🔑 LA LLAVE: Si es un 401 pero viene del LOGIN, NO es una sesión expirada.
    // Dejamos que el error continúe su camino directo hacia el catch del componente.
    if (response && response.status === 401 && config?.url?.includes('/auth/login')) {
      return Promise.reject(error);
    }

    // Lógica global para el resto de la app (Token vencido en otras vistas)
    if (response && response.status === 401) {
      console.warn("Sesión expirada o token inválido.");
      // Aquí puedes meter un window.location.href = '/' si quieres botarlos al inicio
    }

    return Promise.reject(error);
  }
);