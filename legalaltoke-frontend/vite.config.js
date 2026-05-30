import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Permite que dispositivos externos (como tu móvil) se conecten al servidor de desarrollo
    host: true, 
    
    // 🚀 CONFIGURACIÓN DE ALTA ESTABILIDAD PARA TÚNELES HTTP PLANOS (PORT FORWARDING)
    // Evita el bucle de reinicios infinitos al forzar el WebSocket estándar en el puerto 80
    hmr: {
      protocol: 'ws',       // WebSocket sin cifrar adecuado para túneles HTTP
      clientPort: 80,       // Puerto estándar que utiliza Microsoft para enrutar el tráfico HTTP externo
    },
  },
})