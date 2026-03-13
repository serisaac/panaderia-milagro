# ⚡ Verificación Rápida - 5 Minutos

## 🚀 Paso 1: Reinicia el Servidor
```bash
# Terminal donde corre Astro:
Ctrl+C  # Para el servidor
npm run dev  # Reinicia
```

## 🔑 Paso 2: Login
1. Ve a http://localhost:3000/auth/login
2. Ingresa tus credenciales
3. **Mira la consola del servidor** - deberías ver:
   ```
   ✅ Login successful for: tuEmail@gmail.com
   ✅ Cookies set successfully
   ```

## 📄 Paso 3: Navega a Cada Página

### Pedidos
- Click en "Mis Pedidos" en la navegación
- Deberías llegar a `/tienda/pedidos`
- Logs esperados: `✅ User authenticated: [id]`

### Entregas  
- Click en "Entregas" en la navegación
- Deberías llegar a `/tienda/entregas`
- Logs esperados: `✅ User authenticated: [id]`

### Perfil
- Click en "Perfil" en la navegación
- Deberías llegar a `/tienda/perfil`
- Logs esperados: `✅ User authenticated: [id]`

## ✅ Todo Funciona Si:
- [ ] El login no da errores
- [ ] Las cookies aparecen en los logs
- [ ] Puedo navegar a todas las páginas
- [ ] Cada página muestra `✅ User authenticated` en logs
- [ ] Los datos se cargan correctamente

## ❌ Si Algo Falla:

### Error: Redirect infinito a /auth/login
```bash
Solución:
1. Limpia cookies en DevTools (F12 → Application → Cookies)
2. Cierra la pestaña
3. Vuelve a login
4. Mira los logs para ver el error específico
```

### Error: Logs no aparecen
```bash
Solución:
1. Abre la terminal en primer plano
2. Revisa que no esté en otra ventana
3. Reinicia el servidor: npm run dev
```

### Error: Las cookies no se guardan
```bash
Solución:
1. Verifica que uses localhost (no 127.0.0.1)
2. Asegúrate de usar puerto 3000
3. Revisa que no haya errores en login (mira respuesta en Network tab)
```

## 📞 Información para Debugging

Si necesitas ayuda, proporciona:
1. **Logs de la consola del servidor** (copia completa)
2. **URL actual** donde ocurre el problema
3. **Qué esperas que pase vs qué pasa**

---

**Estimado:** 5-10 minutos  
**Dificultad:** ⭐ Muy Fácil
