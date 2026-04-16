# GUÍA DE CONFIGURACIÓN: Bot de Telegram para Panadería Milagro

## 📋 TABLA DE CONTENIDOS
1. Crear bot en Telegram
2. Configurar variables de entorno
3. Instalar dependencias
4. Ejecutar el bot
5. Publicar en Vercel

---

## 1️⃣ CREAR BOT EN TELEGRAM

### Paso 1: Abrir Telegram
- Abre la app o ve a https://web.telegram.org/

### Paso 2: Buscar BotFather
- En la barra de búsqueda, escribe: `@BotFather`
- Haz clic en el resultado oficial

### Paso 3: Crear nuevo bot
- Escribe: `/newbot`
- Sigue las instrucciones:
  - Nombre del bot: `Panadería Milagro Bot` (o similar)
  - Nombre de usuario: `panaderia_milagro_bot` (solo minúsculas, sin espacios, puede tener números)
  
### Paso 4: Copiar token
- BotFather te enviará un mensaje con un **TOKEN** como este:
  ```
  1234567890:ABCDEfghIjklmnopQRstuvWXYZabcDeFGH
  ```
- **Copia este token**, lo necesitarás en el siguiente paso

---

## 2️⃣ CONFIGURAR VARIABLES DE ENTORNO

### Crear archivo `.env` en `telegram_bot/`

```bash
# En tu terminal, navega a la carpeta del proyecto
cd telegram_bot

# Crea un archivo .env (en Windows con PowerShell)
echo 'TELEGRAM_BOT_TOKEN=AQUI_PEGA_TU_TOKEN' > .env
echo 'API_BASE_URL=http://localhost:4321' >> .env

# Para producción (después de publicar en Vercel)
# API_BASE_URL=https://tu-dominio-vercel.vercel.app
```

### Estructura del archivo `.env`
```
TELEGRAM_BOT_TOKEN=1234567890:ABCDEfghIjklmnopQRstuvWXYZabcDeFGH
API_BASE_URL=http://localhost:4321
```

---

## 3️⃣ INSTALAR DEPENDENCIAS

```bash
# Desde la carpeta telegram_bot/
pip install -r requirements.txt
```

**Esto instalará:**
- `python-telegram-bot` - Librería oficial de Telegram
- `requests` - Para hacer peticiones HTTP
- `python-dotenv` - Para leer archivo .env

---

## 4️⃣ EJECUTAR EL BOT LOCALMENTE

### Requisitos:
1. Asegúrate que Astro está ejecutándose:
   ```bash
   # En otra terminal (desde la raíz del proyecto)
   npm run dev
   ```
   Verifica que esté en `http://localhost:4321`

2. Ejecuta el bot:
   ```bash
   # Desde telegram_bot/
   python bot.py
   ```

3. Busca tu bot en Telegram:
   - En Telegram, busca el nombre de usuario que creaste
   - Escribe `/start` para iniciar

### Funcionalidades disponibles:
- 🛒 **Ver Productos** - Navega por categorías y agrega al carrito
- 📦 **Rastrear Pedido** - Ingresa tu teléfono para ver tus pedidos
- ℹ️ **Información** - Horarios y datos de la panadería

---

## 5️⃣ PUBLICAR EN VERCEL

### Paso 1: Preparar proyecto para Vercel

El archivo `vercel.json` ya está configurado. Solo necesitas:

```bash
git add .
git commit -m "Agregando chatbot de Telegram"
git push origin main
```

### Paso 2: Conectar repositorio a Vercel

1. Ve a https://vercel.com/
2. Haz clic en "New Project"
3. Selecciona tu repositorio de GitHub
4. Vercel detectará automáticamente tu proyecto Astro
5. Haz clic en "Deploy"

### Paso 3: Configurar variables de entorno en Vercel

1. En el dashboard de Vercel, ve a tu proyecto
2. Haz clic en "Settings" → "Environment Variables"
3. Agrega:
   - **Nombre:** `PUBLIC_SUPABASE_URL`
   - **Valor:** Tu URL de Supabase
   - **Ambientes:** Production, Preview, Development

4. Repite para:
   - `PUBLIC_SUPABASE_ANON_KEY` → Tu key anónima de Supabase

### Paso 4: Actualizar bot para usar Vercel

Después de publicar en Vercel:

1. Abre archivo `telegram_bot/.env`
2. Cambia:
   ```
   API_BASE_URL=http://localhost:4321
   ```
   Por:
   ```
   API_BASE_URL=https://tu-proyecto.vercel.app
   ```

3. Ahora el bot usará tu API publicada

---

## 🚀 FLUJO COMPLETO

```
Usuario en Telegram
        ↓
Bot (Python en tu PC)
        ↓
API Astro (Vercel)
        ↓
Supabase (Datos)
```

---

## ⚠️ NOTAS IMPORTANTES

### El bot se ejecuta desde tu PC
- El bot Python se ejecuta en tu máquina local
- Se comunica con tu API (Vercel)
- Mientras tu PC esté encendido, el bot funcionará

### Alternativa: Ejecutar bot en producción
Si quieres que el bot funcione 24/7 sin tu PC:
- Opciones: Heroku, Railway, PythonAnywhere, DigitalOcean
- (Más avanzado, puedo ayudarte después)

### Webhooks vs Polling
- Actualmente usa **Polling** (más simple, pregunta cada cierto tiempo)
- Si necesitas Webhooks, avísame

---

## 🆘 SOLUCIONAR PROBLEMAS

### Error: "TELEGRAM_BOT_TOKEN no está configurado"
- Verifica que `.env` existe en `telegram_bot/`
- Revisa que el token sea correcto

### Error: "Error al cargar categorías"
- ¿Está corriendo `npm run dev`?
- ¿La URL en `.env` es correcta?

### Bot no responde
- Verifica que `python bot.py` está ejecutándose
- Mira la consola de Python para errores

---

## ✅ CHECKLIST DE IMPLEMENTACIÓN

- [ ] Token del bot obtenido de BotFather
- [ ] Archivo `.env` creado en `telegram_bot/`
- [ ] Dependencias instaladas (`pip install -r requirements.txt`)
- [ ] Astro ejecutándose (`npm run dev`)
- [ ] Bot ejecutándose (`python bot.py`)
- [ ] Bot responde en Telegram
- [ ] Proyecto publicado en Vercel
- [ ] Variables de entorno configuradas en Vercel
- [ ] Bot apunta a URL de Vercel

---

¡Listo! Tu chatbot está funcionando. 🎉
