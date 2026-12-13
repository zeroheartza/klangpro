import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // รับการเชื่อมต่อจากเครื่องอื่นใน LAN (เช่น http://192.168.1.37:5173)
    // Laravel ยังฟังที่ 127.0.0.1 เพราะเครื่องอื่นเรียก /api ผ่าน proxy ด้านล่าง
    host: '0.0.0.0',
    strictPort: true,
    // dev: ส่ง /api ไปที่ Laravel (php artisan serve) จะได้ไม่ติด CORS
    proxy: {
      '/api': { target: 'http://127.0.0.1:8000', changeOrigin: true },
    },
  },
})
