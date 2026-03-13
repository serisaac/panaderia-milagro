# 🔐 Guía de Roles y Permisos - Panadería Milagro

## Sistema de Roles

El sistema detecta automáticamente si un usuario es **cliente**, **empleado** o **admin** según el campo `role` en la tabla `profiles`.

### Roles disponibles:
- **`cliente`** → Acceso a `/tienda/` (comprar, ver pedidos)
- **`empleado`** → Acceso a `/empleado/` (gestionar pedidos y entregas)
- **`admin`** → Acceso a `/dashboard/` (panel administrativo)

---

## 📋 Flujo de Autenticación

```
1. Usuario se registra con email y contraseña
   ↓
2. Sistema crea usuario en Supabase Auth
   ↓
3. Sistema crea perfil en tabla `profiles` con role='cliente'
   ↓
4. Al login, sistema busca el role en `profiles`
   ↓
5. Redirige según rol:
   - cliente → /tienda/
   - empleado → /dashboard/ (con acceso a /empleado/)
   - admin → /dashboard/
```

---

## 🔄 Cómo Convertir un Cliente en Empleado

### Opción 1: Directamente en Supabase Dashboard

1. Accede a https://supabase.com/
2. Inicia sesión con tu cuenta
3. Abre tu proyecto `panaderia-milagro`
4. Ve a la tabla `profiles`
5. Busca el usuario por su email
6. Cambia el campo `role` de `"cliente"` a `"empleado"`
7. El usuario verá `/empleado/` al próximo login

### Opción 2: Usando endpoint (para programar)

Desde dashboard o admin:

```bash
curl -X POST https://tudominio.com/api/auth/set-employee-role \
  -H "Content-Type: application/json" \
  -H "Cookie: sb-access-token=TOKEN_ADMIN" \
  -d '{
    "email": "empleado@example.com",
    "role": "empleado"
  }'
```

**Nota:** Solo un admin puede usar este endpoint.

---

## 🎯 Pasos Rápidos para Crear tu Primer Empleado

### 1. Regístrate como cliente
- Ve a `/auth/register`
- Llena email, contraseña y nombre
- Inicia sesión

### 2. Abre Supabase Dashboard
- Ve a https://supabase.com/
- Abre tu proyecto
- Ve a tabla `profiles`

### 3. Cambia el rol
- Busca tu usuario por email
- Cambia `role` de `"cliente"` a `"admin"` o `"empleado"`
- Recarga la página en el navegador

### 4. Listo ✅
- Ahora verás `/empleado/` en el menú

---

## 📊 Estructura de la Tabla `profiles`

```sql
-- Campo debe existir en tu tabla profiles
role TEXT DEFAULT 'cliente' -- valores: 'cliente', 'empleado', 'admin'
```

Si tu tabla no tiene este campo, agrégalo:

```sql
ALTER TABLE profiles ADD COLUMN role TEXT DEFAULT 'cliente';
```

---

## 🔗 URLs Importantes

### Para Clientes
- Tienda: `https://tudominio.com/tienda/`
- Mi Perfil: `https://tudominio.com/tienda/perfil/`
- Mis Pedidos: `https://tudominio.com/tienda/pedidos/`
- Mis Entregas: `https://tudominio.com/tienda/entregas/`

### Para Empleados
- Panel de Pedidos: `https://tudominio.com/empleado/`
- Gestión de Entregas: `https://tudominio.com/empleado/entregas/`

### Para Administradores
- Dashboard: `https://tudominio.com/dashboard/`
- (Incluye más opciones de gestión)

---

## ❓ Solución de Problemas

### "No veo la opción de empleado"
1. Verifica que tu `role` en `profiles` sea `"empleado"` o `"admin"`
2. Cierra sesión completamente
3. Vuelve a iniciar sesión
4. Recarga la página (Ctrl+F5)

### "El cambio de rol no se ve"
- Los cambios de rol se detectan en el **siguiente login**
- Cierra sesión y vuelve a iniciar

### "Me sale error de permisos"
- Verifica que el usuario exista en `profiles` (no solo en Auth)
- Si no existe, crealo manualmente o vuelve a registrarse

---

## 🗝️ Credenciales Supabase (Para Pruebas)

Tus credenciales están en: `src/lib/supabase.ts` y otros archivos

```
URL: https://qjxhmgbumghawwdjtvmd.supabase.co
Proyecto: panaderia-milagro
```

