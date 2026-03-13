# 🔍 Guía de Debugging - Navegación Tienda

## ✅ Cambios Realizados

He mejorado el sistema de autenticación y sesiones en tu aplicación Astro para resolver problemas de navegación:

### 1. **login.ts** - Mejorado manejo de tokens
   - Corregida configuración de cookies para desarrollo local
   - Mejor manejo de errores
   - Logging detallado para debugging

### 2. **Páginas de tienda** - Mejor validación de sesión
   - `/tienda/index.astro`
   - `/tienda/pedidos.astro`
   - `/tienda/entregas.astro`
   - `/tienda/perfil.astro`

   **Cambios:**
   - Logging detallado con emojis (✅, ❌, ⚠️)
   - Validación paso a paso de autenticación
   - Mejor manejo de errores

---

## 🧪 Cómo Verificar

### Opción 1: Via Consola del Servidor (Recomendado)

1. **Abre la terminal** donde corre Astro
2. **Haz login** en http://localhost:3000/auth/login
3. **Busca en los logs:**
   ```
   ✅ Login successful for: usuario@email.com
   ✅ Cookies set successfully
   ✅ User authenticated: [user-id]
   ```

4. **Navega a cada sección:**
   - Click en "Mis Pedidos" → verás `✅ User authenticated:...`
   - Click en "Entregas" → mismo log
   - Click en "Perfil" → mismo log

5. **Si ves errores (❌):**
   ```
   ❌ Auth error: [error details]
   ❌ Profile fetch error: [error details]
   ```
   = El problema está identificado en los logs

---

### Opción 2: Via DevTools (F12)

1. **Abre DevTools** (F12)
2. **Ve a estiqueta "Application" o "Storage"**
3. **Busca "Cookies"**
4. **Verifica que existan:**
   - ✅ `sb-access-token` (debe tener un valor largo)
   - ✅ `sb-refresh-token` (debe tener un valor)

5. **Si las cookies no están:**
   - El login no guardó correctamente
   - Verifica que el servidor esté respondiendo sin errores

---

### Opción 3: Consulta en Base de Datos

**Verifica que el usuario exista en Supabase:**

1. Ve a https://supabase.com (tu proyecto)
2. Tabla `profiles` → busca tu usuario
3. Verifica que tenga:
   - ✅ `full_name` (no vacío)
   - ✅ `role` = 'cliente' (no 'admin' o 'empleado')

---

## 🐛 Troubleshooting

### Problema: "Keeps redirecting to /auth/login"

**Solución:**
1. Limpia cookies (DevTools → Application → Delete all)
2. Haz logout completamente
3. Intenta login nuevamente
4. Mira los logs en la consola del servidor

### Problema: Las cookies se ven vacías

**Solución:**
1. Verifica que estés en `localhost` (no en IP)
2. Si usas puerto diferente a 3000, verifica que sea consistente
3. Revisa que no haya errores en la respuesta de login

### Problema: No puedo ver los logs

**Solución:**
1. Reinicia el servidor de Astro
2. Asegúrate que la terminal esté visible (no minimizada)
3. Haz login nuevamente

---

## 📋 Checklist de Verificación

- [ ] El login funciona sin errores
- [ ] Después del login, veo logs `✅ Cookies set successfully`
- [ ] Las cookies existen en DevTools
- [ ] Puedo navegar a `/tienda/pedidos`
- [ ] Puedo navegar a `/tienda/entregas`
- [ ] Puedo navegar a `/tienda/perfil`
- [ ] En cada página veo el log `✅ User authenticated:`

---

## 🚀 Si Todo Funciona

¡Excelente! Ahora tu aplicación tiene:
- ✅ Autenticación robusta
- ✅ Mejor logging para debugging
- ✅ Manejo consistente de sesiones
- ✅ Navegación entre páginas funcional

---

## 💡 Próximas Mejoras (Opcional)

1. Crear un componente `ProtectedPage.astro` reutilizable
2. Agregar refresh automático de tokens
3. Agregar validación de sesión en middleware central
4. Mejorar messages de error para el usuario

---

**¿Necesitas ayuda?** Copia el contenido de los logs y comparte qué errores ves.
