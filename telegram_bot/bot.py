import os
import requests
import re
from datetime import datetime
from dotenv import load_dotenv
from telegram import Update, InlineKeyboardButton, InlineKeyboardMarkup
from telegram.ext import (
    Application,
    CommandHandler,
    MessageHandler,
    CallbackQueryHandler,
    ContextTypes,
    filters,
)

load_dotenv()

# Configuración
TELEGRAM_BOT_TOKEN = os.getenv('TELEGRAM_BOT_TOKEN')
API_BASE_URL = os.getenv('API_BASE_URL', 'http://localhost:4321')

# Estados para guardar contexto del usuario
USER_STATES = {}

# ============================================================================
# INICIO Y AYUDA
# ============================================================================

async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Comando /start - Bienvenida conversacional"""
    user_id = update.effective_user.id
    USER_STATES[user_id] = {'state': 'main', 'cart': []}
    
    welcome_text = """
🥖 ¡Bienvenido a Panadería Milagro!

Soy tu asistente. Puedo ayudarte con:
• 🛒 Ver productos y hacer pedidos
• 📦 Rastrear tus pedidos
• ❓ Responder tus preguntas

Simplemente escribe lo que necesitas. Por ejemplo:
- "Busco pan integral"
- "¿Cuál es tu horario?"
- "Quiero hacer un pedido"

¿En qué puedo ayudarte? 😊
    """
    await update.message.reply_text(welcome_text)

async def help_command(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Comando /help"""
    help_text = """
📋 **Cosas que puedo hacer:**

1️⃣ **Buscar Productos**
   "Busco pan integral"
   "¿Tienes croissants?"
   "Dame un pan dulce"

2️⃣ **Información**
   "¿Cuál es tu horario?"
   "¿Dónde están?"
   "¿Hacen entregas?"
   "¿Qué pagan?"

3️⃣ **Hacer Pedidos**
   "Quiero hacer un pedido"
   "¿Cuánto cuesta el pan?"

4️⃣ **Rastrear Pedido**
   "Quiero rastrear mi pedido"
   "¿Dónde está mi orden?"

Solo escribe naturalmente y me encargaré del resto 😊
    """
    await update.message.reply_text(help_text, parse_mode='Markdown')

# ============================================================================
# BÚSQUEDA Y RESPUESTAS
# ============================================================================

async def search_products(update: Update, context: ContextTypes.DEFAULT_TYPE, search_term: str):
    """Buscar productos por término"""
    try:
        response = requests.get(f'{API_BASE_URL}/api/telegram/products')
        data = response.json()
        
        if not data.get('success'):
            await update.message.reply_text("❌ Error al buscar productos. Intenta más tarde.")
            return
        
        products = data.get('products', [])
        search_lower = search_term.lower()
        
        matching = [p for p in products if search_lower in p['name'].lower() or search_lower in p['description'].lower()]
        
        if not matching:
            # Si no hay coincidencias, mostrar TODOS los productos disponibles
            msg = f"😔 No encontré '{search_term}' específicamente.\n\n"
            msg += f"📦 Aquí están TODOS nuestros productos:\n\n"
            keyboard = []
            
            for product in products:
                msg += f"🥖 *{product['name']}*\n"
                msg += f"   ${product['price']} - {product['description']}\n\n"
                keyboard.append([InlineKeyboardButton(f"Agregar {product['name']}", callback_data=f"add_{product['id']}_{product['price']}")])
            
            keyboard.append([InlineKeyboardButton("❌ Cancelar", callback_data="cancel")])
            reply_markup = InlineKeyboardMarkup(keyboard)
            
            await update.message.reply_text(msg, reply_markup=reply_markup, parse_mode='Markdown')
            return
        
        # Mostrar productos con botones
        msg = f"🔍 Encontré {len(matching)} producto(s) con '{search_term}':\n\n"
        keyboard = []
        
        for product in matching:
            msg += f"🥖 *{product['name']}*\n"
            msg += f"   ${product['price']} - {product['description']}\n\n"
            keyboard.append([InlineKeyboardButton(f"Agregar al carrito", callback_data=f"add_{product['id']}_{product['price']}")])
        
        keyboard.append([InlineKeyboardButton("❌ Cancelar", callback_data="cancel")])
        reply_markup = InlineKeyboardMarkup(keyboard)
        
        await update.message.reply_text(msg, reply_markup=reply_markup, parse_mode='Markdown')
        
    except Exception as e:
        print(f"Error: {e}")
        await update.message.reply_text(
            "❌ No puedo conectar con los productos en este momento.\n\n"
            "Intenta más tarde o llama a +1 (555) 123-4567 📞"
        )

async def faq_response(update: Update, context: ContextTypes.DEFAULT_TYPE, question: str):
    """Responder preguntas frecuentes"""
    q_lower = question.lower()
    
    # Base de FAQs mejorada
    faqs = {
        'horario': "🕐 *Nuestro Horario:*\n"
                  "📅 Lunes-Viernes: 7:00 AM - 7:00 PM\n"
                  "📅 Sábado: 8:00 AM - 6:00 PM\n"
                  "📅 Domingo: 8:00 AM - 2:00 PM",
        
        'ubicación': "📍 *Nos encuentras en:*\n"
                    "Calle Principal #123\n\n"
                    "📞 +1 (555) 123-4567\n"
                    "¡Ven a visitarnos!",
        
        'entrega': "🚚 *Tenemos servicio de entrega:*\n"
                  "✅ Entregas en zona\n"
                  "✅ Pedido mínimo: $15\n"
                  "✅ Tiempo: 30-45 minutos\n\n"
                  "¿Quieres hacer un pedido?",
        
        'pago': "💳 *Métodos de Pago:*\n"
               "✅ Efectivo en tienda\n"
               "✅ Transferencia bancaria\n"
               "✅ Tarjeta crédito/débito",
        
        'sin gluten': "🌾 *Productos sin Gluten:*\n"
                     "Sí, contamos con opciones sin gluten.\n\n"
                     "📞 Llama para confirmar disponibilidad:\n"
                     "+1 (555) 123-4567",
        
        'precio': "💵 Nuestros precios varían según el producto.\n"
                 "¿Quieres que busque algo específico? 😊",
    }
    
    for keyword, response in faqs.items():
        if keyword in q_lower:
            await update.message.reply_text(response, parse_mode='Markdown')
            return True
    
    return False

# ============================================================================
# PROCESAMIENTO DE MENSAJES
# ============================================================================

async def handle_message(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Procesar mensaje del usuario"""
    user_id = update.effective_user.id
    message = update.message.text
    
    # Inicializar estado si no existe
    if user_id not in USER_STATES:
        USER_STATES[user_id] = {'state': 'main', 'cart': []}
    
    user_state = USER_STATES[user_id]
    message_lower = message.lower()
    
    # ===== ESTADO: Esperando cantidad de producto =====
    if user_state.get('state') == 'waiting_quantity':
        try:
            quantity = int(message)
            if quantity <= 0 or quantity > 50:
                await update.message.reply_text("❌ Cantidad debe ser entre 1-50. Intenta de nuevo:")
                return
            
            product = user_state.get('current_product', {})
            if 'cart' not in user_state:
                user_state['cart'] = []
            
            user_state['cart'].append({
                'id': product['id'],
                'name': product['name'],
                'price': product['price'],
                'quantity': quantity,
            })
            
            await update.message.reply_text(
                f"✅ Agregué {quantity}x {product['name']} a tu carrito.\n\n"
                f"💵 Subtotal: ${product['price'] * quantity}\n\n"
                "¿Deseas agregar algo más o continuar con el pedido?",
                parse_mode='Markdown'
            )
            user_state['state'] = 'main'
            
        except ValueError:
            await update.message.reply_text("❌ Por favor, envía un número válido (1-50):")
        return
    
    # ===== ESTADO: Esperando nombre para pedido =====
    if user_state.get('state') == 'waiting_name':
        user_state['customer_name'] = message
        await update.message.reply_text("📧 Ahora tu **email**:")
        user_state['state'] = 'waiting_email'
        return
    
    # ===== ESTADO: Esperando email =====
    if user_state.get('state') == 'waiting_email':
        user_state['customer_email'] = message
        await update.message.reply_text("📞 Y tu **teléfono**:")
        user_state['state'] = 'waiting_phone'
        return
    
    # ===== ESTADO: Esperando teléfono =====
    if user_state.get('state') == 'waiting_phone':
        await process_order(update, context, user_state, message)
        return
    
    # ===== ESTADO: Principal - Procesar intención del usuario =====
    
    # Saludo
    if any(word in message_lower for word in ['hola', 'hi', 'hey', 'buenos días', 'buenas noches']):
        await update.message.reply_text(
            f"👋 ¡Hola {update.effective_user.first_name}! ¿En qué puedo ayudarte? 😊"
        )
        return
    
    # Hacer pedido / Confirmar pedido (PRIMERO, antes de búsqueda)
    if any(word in message_lower for word in ['pedido', 'compra', 'confirmar', 'checkout', 'procesar', 'finalizar']):
        cart = user_state.get('cart', [])
        if not cart:
            await update.message.reply_text(
                "🛒 Tu carrito está vacío.\n\n"
                "¿Qué producto buscas? Prueba escribiendo:\n"
                "• 'Busco pan integral'\n"
                "• '¿Cuanto cuesta el pan?'\n"
                "• 'Quiero croissants'"
            )
            return
        
        # Mostrar carrito y pedir nombre
        await show_cart_message(update, user_state)
        await update.message.reply_text(
            "\n✅ Para procesar tu pedido, necesito tus datos.\n\n"
            "¿Cuál es tu **nombre completo**?"
        )
        user_state['state'] = 'waiting_name'
        return
    
    # Rastrear pedido (SEGUNDO, antes de búsqueda)
    if any(word in message_lower for word in ['rastrear', 'dónde está', 'mi pedido', 'seguimiento', 'estado del pedido']):
        await update.message.reply_text("📞 Por favor, comparte tu **teléfono** para rastrear tu pedido:")
        user_state['state'] = 'waiting_tracking_phone'
        return
    
    # Búsqueda de productos (TERCERO)
    search_keywords = ['busco', 'quiero', 'tienes', 'tienen', 'dame', 'trae', 'busca', 'cuanto cuesta', 'cuánto cuesta', 'precio de', 'costo de', 'costo', 'precio']
    if any(keyword in message_lower for keyword in search_keywords):
        search_term = message
        for keyword in search_keywords:
            if keyword in message_lower:
                search_term = message.replace(keyword, '').strip()
                break
        
        if len(search_term) > 2:
            await search_products(update, context, search_term)
            return
    
    # Preguntas frecuentes (CUARTO)
    faq_keywords = ['horario', 'hora', 'ubica', 'ubicación', 'dónde', 'dirección', 
                    'entrega', 'sin gluten', 'pago', 'teléfono']
    if any(keyword in message_lower for keyword in faq_keywords):
        if await faq_response(update, context, message_lower):
            return
    
    # Ver carrito (QUINTO)
    if 'carrito' in message_lower or 'mis items' in message_lower:
        await show_cart_message(update, user_state)
        return
    
    # Si está esperando teléfono para rastrear
    if user_state.get('state') == 'waiting_tracking_phone':
        await track_order(update, context, message)
        user_state['state'] = 'main'
        return
    
    # No entendió
    await update.message.reply_text(
        "😅 No entendí bien...\n\n"
        "Prueba escribiendo algo como:\n"
        "• 'Busco pan integral'\n"
        "• '¿Cuál es tu horario?'\n"
        "• 'Quiero hacer un pedido'\n\n"
        "O usa /help para más opciones"
    )

async def show_cart_message(update: Update, user_state: dict):
    """Mostrar carrito actual"""
    cart = user_state.get('cart', [])
    
    if not cart:
        await update.message.reply_text("🛒 Tu carrito está vacío.")
        return
    
    msg = "🛒 *Tu Carrito:*\n\n"
    total = 0
    
    for i, item in enumerate(cart):
        subtotal = item['price'] * item['quantity']
        msg += f"{i+1}. {item['name']}\n"
        msg += f"   {item['quantity']}x ${item['price']} = *${subtotal}*\n"
        total += subtotal
    
    msg += f"\n💰 *Total: ${total}*"
    await update.message.reply_text(msg, parse_mode='Markdown')

async def process_order(update: Update, context: ContextTypes.DEFAULT_TYPE, user_state: dict, phone: str):
    """Procesar pedido final"""
    try:
        cart = user_state.get('cart', [])
        full_name = user_state.get('customer_name')
        email = user_state.get('customer_email')
        
        items = [{'productId': item['id'], 'quantity': item['quantity']} for item in cart]
        
        response = requests.post(
            f'{API_BASE_URL}/api/telegram/create-order',
            json={
                'phone': phone,
                'email': email,
                'fullName': full_name,
                'items': items,
                'notes': 'Pedido desde Telegram Chat'
            }
        )
        
        data = response.json()
        
        if data.get('success'):
            order = data['order']
            msg = f"""
✅ *¡Pedido Confirmado!*

📋 Número: #{order['id'][:8]}
💰 Total: ${order['totalPrice']}
👤 Cliente: {full_name}
📞 Contacto: {phone}

Pronto nos pondremos en contacto para confirmar entrega.
¡Gracias por tu compra! 🥖
            """
            await update.message.reply_text(msg, parse_mode='Markdown')
            user_state['cart'] = []
            user_state['state'] = 'main'
        else:
            await update.message.reply_text(f"❌ Error: {data.get('error', 'Error desconocido')}")
    
    except Exception as e:
        print(f"Error: {e}")
        await update.message.reply_text("❌ Error al procesar el pedido.")
    
    user_state['state'] = 'main'

async def track_order(update: Update, context: ContextTypes.DEFAULT_TYPE, phone: str):
    """Rastrear pedido del usuario"""
    try:
        response = requests.post(
            f'{API_BASE_URL}/api/telegram/track-order',
            json={'phone': phone}
        )
        
        data = response.json()
        
        if not data.get('success'):
            await update.message.reply_text(f"❌ {data.get('error', 'No encontré pedidos con este teléfono')}")
            return
        
        customer = data['customer']
        orders = data['orders']
        
        msg = f"👤 *{customer['name']}*\n\n"
        
        if not orders:
            msg += "No hay pedidos registrados en tu cuenta."
        else:
            for order in orders:
                status_emoji = {
                    'pendiente': '⏳',
                    'preparando': '👨‍🍳',
                    'listo': '✅',
                    'entregado': '🚚',
                    'cancelado': '❌'
                }.get(order['status'], '❓')
                
                msg += f"{status_emoji} *#{order['id'][:8]}*\n"
                msg += f"Estado: {order['status']}\n"
                msg += f"Total: ${order['total_price']}\n"
                msg += f"Fecha: {order['created_at'][:10]}\n\n"
        
        await update.message.reply_text(msg, parse_mode='Markdown')
        
    except Exception as e:
        print(f"Error: {e}")
        await update.message.reply_text("❌ Error al rastrear pedido.")

# ============================================================================
# BOTONES INLINE
# ============================================================================

async def button_callback(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Manejar clics en botones"""
    query = update.callback_query
    await query.answer()
    
    user_id = query.from_user.id
    if user_id not in USER_STATES:
        USER_STATES[user_id] = {'state': 'main', 'cart': []}
    
    user_state = USER_STATES[user_id]
    
    if query.data == "cancel":
        await query.edit_message_text("❌ Cancelado")
    
    elif query.data.startswith("add_"):
        parts = query.data.replace("add_", "").split("_")
        product_id = parts[0]
        price = float(parts[1])
        
        # Buscar producto
        try:
            response = requests.get(f'{API_BASE_URL}/api/telegram/products')
            products = response.json().get('products', [])
            product = next((p for p in products if p['id'] == product_id), None)
            
            if product:
                user_state['current_product'] = product
                await query.edit_message_text(f"¿Cuántas unidades de *{product['name']}* deseas? (1-50)")
                user_state['state'] = 'waiting_quantity'
        except:
            pass

# ============================================================================
# ERROR HANDLER
# ============================================================================

async def error_handler(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Manejar errores"""
    print(f"Error: {context.error}")

# ============================================================================
# MAIN
# ============================================================================
def main():
    """Iniciar el bot conversacional"""
    if not TELEGRAM_BOT_TOKEN:
        print("❌ Error: TELEGRAM_BOT_TOKEN no configurado")
        return
    
    app = Application.builder().token(TELEGRAM_BOT_TOKEN).build()
    
    # Handlers
    app.add_handler(CommandHandler("start", start))
    app.add_handler(CommandHandler("help", help_command))
    app.add_handler(MessageHandler(filters.TEXT & ~filters.COMMAND, handle_message))
    app.add_handler(CallbackQueryHandler(button_callback))
    app.add_error_handler(error_handler)
    
    print("🤖 Bot iniciado en modo conversacional...")
    print(f"📱 Busca @panaderiaMilagroBot en Telegram")
    app.run_polling()

if __name__ == '__main__':
    main()
