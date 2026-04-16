import os
import requests
from datetime import datetime
from dotenv import load_dotenv
from telegram import Update, InlineKeyboardButton, InlineKeyboardMarkup, KeyboardButton, ReplyKeyboardMarkup
from telegram.ext import (
    Application,
    CommandHandler,
    MessageHandler,
    CallbackQueryHandler,
    ConversationHandler,
    ContextTypes,
    filters,
)

load_dotenv()

# Configuración
TELEGRAM_BOT_TOKEN = os.getenv('TELEGRAM_BOT_TOKEN')
API_BASE_URL = os.getenv('API_BASE_URL', 'http://localhost:4321')

# Estados del conversador
PHONE_INPUT, CATEGORY_SELECT, QUANTITY_INPUT, CONFIRM_ORDER = range(4)

# ============================================================================
# COMANDOS PRINCIPALES
# ============================================================================

async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Comando /start - Mostrar menú principal"""
    keyboard = [
        [KeyboardButton("🛒 Ver Productos")],
        [KeyboardButton("📦 Rastrear Pedido")],
        [KeyboardButton("ℹ️ Información")],
    ]
    reply_markup = ReplyKeyboardMarkup(keyboard, resize_keyboard=True)
    
    await update.message.reply_text(
        "¡Bienvenido a 🥖 **Panadería Milagro**!\n\n"
        "¿Qué deseas hacer hoy?",
        reply_markup=reply_markup,
        parse_mode='Markdown'
    )

async def info(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Mostrar información de la panadería"""
    info_text = """
🥖 **Panadería Milagro**

📍 **Ubicación:** Calle Principal #123
📞 **Teléfono:** +1 (555) 123-4567
🕐 **Horarios:**
   Lunes - Viernes: 7:00 AM - 7:00 PM
   Sábado: 8:00 AM - 6:00 PM
   Domingo: 8:00 AM - 2:00 PM

✨ Los mejores panes recién horneados todos los días.
    """
    await update.message.reply_text(info_text, parse_mode='Markdown')

# ============================================================================
# BÚSQUEDA Y DETECCIÓN DE INTENCIÓN
# ============================================================================

async def search_products_by_name(update: Update, context: ContextTypes.DEFAULT_TYPE, search_text: str):
    """Buscar productos por nombre"""
    try:
        response = requests.get(f'{API_BASE_URL}/api/telegram/products')
        data = response.json()
        
        if not data.get('success'):
            await update.message.reply_text("❌ Error al buscar productos")
            return
        
        products = data.get('products', [])
        search_lower = search_text.lower()
        
        # Filtrar productos que coincidan con la búsqueda
        matching_products = [
            p for p in products 
            if search_lower in p['name'].lower() or search_lower in p['description'].lower()
        ]
        
        if not matching_products:
            await update.message.reply_text(
                f"❌ No encontramos productos con '{search_text}'\n\n"
                "🛒 Prueba con: Ver Productos"
            )
            return
        
        # Mostrar productos encontrados
        product_text = f"🔍 **Resultados para '{search_text}':**\n\n"
        keyboard = []
        
        for i, product in enumerate(matching_products):
            product_text += f"{i+1}. **{product['name']}** - ${product['price']}\n"
            product_text += f"   {product['description']}\n\n"
            keyboard.append([InlineKeyboardButton(f"Añadir {product['name']}", callback_data=f"prod_{product['id']}")])
        
        keyboard.append([InlineKeyboardButton("❌ Cancelar", callback_data="cancel")])
        
        reply_markup = InlineKeyboardMarkup(keyboard)
        await update.message.reply_text(product_text, reply_markup=reply_markup, parse_mode='Markdown')
        
        # Guardar productos en contexto
        context.user_data['products'] = {p['id']: p for p in data['products']}
        
    except Exception as e:
        print(f"Error: {e}")
        await update.message.reply_text("❌ Error al buscar productos")

async def handle_faq(update: Update, context: ContextTypes.DEFAULT_TYPE, question: str):
    """Responder preguntas frecuentes"""
    question_lower = question.lower()
    
    # FAQ Database
    faq_responses = {
        'horario': """
🕐 **Nuestros Horarios:**
   📅 Lunes - Viernes: 7:00 AM - 7:00 PM
   📅 Sábado: 8:00 AM - 6:00 PM
   📅 Domingo: 8:00 AM - 2:00 PM

¿Necesitas algo más?
        """,
        'ubicación': """
📍 **Nos encuentras en:**
Calle Principal #123

📞 Teléfono: +1 (555) 123-4567

🗺️ Abierto en horarios especificados
        """,
        'entrega': """
🚚 **Servicio de Entrega:**
   ✅ Entregas disponibles en zona
   ✅ Pedido mínimo: $15
   ✅ Tiempo: 30-45 minutos

📱 Realiza tu pedido en el menú
        """,
        'sin gluten': """
🌾 **Productos sin Gluten:**
   Contamos con opciones especiales
   
📞 Llama para confirmar disponibilidad:
   +1 (555) 123-4567

¿Quieres ver nuestros productos?
        """,
        'precio': """
💵 **¿Cuál es el precio?**

Nuestros precios varían según el producto.
Ver en: 🛒 Ver Productos

Todos nuestros panes son frescos y de calidad 🥖
        """,
        'pago': """
💳 **Métodos de Pago:**
   ✅ Efectivo en tienda
   ✅ Transferencia bancaria
   ✅ Tarjeta de crédito/débito

📞 Confirma detalles de pago en checkout
        """,
    }
    
    # Buscar coincidencias con keywords
    response_found = False
    for keyword, response in faq_responses.items():
        if keyword in question_lower:
            await update.message.reply_text(response, parse_mode='Markdown')
            response_found = True
            break
    
    return response_found

async def detect_intent(update: Update, context: ContextTypes.DEFAULT_TYPE, text: str):
    """Detectar intención del usuario y responder"""
    text_lower = text.lower()
    
    # Palabras clave para búsqueda de productos
    search_keywords = ['busco', 'quiero', 'tienes', 'tienen', 'busca', 'dame', 'trae', 'dame un']
    
    # Palabras clave para preguntas
    faq_keywords = ['horario', 'hora', 'ubica', 'ubicación', 'dónde', 'dirección', 
                    'entrega', 'sin gluten', 'precio', 'costo', 'pago', 'teléfono']
    
    # Verificar si es una pregunta FAQ
    for keyword in faq_keywords:
        if keyword in text_lower:
            if await handle_faq(update, context, text_lower):
                return True
    
    # Verificar si es una búsqueda de producto
    for keyword in search_keywords:
        if keyword in text_lower:
            # Extraer término de búsqueda
            search_term = text.replace(keyword, '').strip()
            if search_term and len(search_term) > 2:
                await search_products_by_name(update, context, search_term)
                return True
    
    return False

# ============================================================================
# FLUJO DE PRODUCTOS Y PEDIDOS
# ============================================================================

async def handle_menu_selection(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Maneja las selecciones del menú principal o detecta intención del usuario"""
    text = update.message.text
    
    # Primero verificar si es una opción del menú
    if text == "🛒 Ver Productos":
        await show_categories(update, context)
    elif text == "📦 Rastrear Pedido":
        await start_tracking(update, context)
    elif text == "ℹ️ Información":
        await info(update, context)
    else:
        # Si no es opción del menú, intentar detectar intención
        intent_found = await detect_intent(update, context, text)
        
        if not intent_found:
            # Si no se detectó intención, mostrar ayuda
            await update.message.reply_text(
                "👋 No entiendo muy bien...\n\n"
                "Puedo ayudarte con:\n"
                "• 🛒 Ver Productos\n"
                "• 📦 Rastrear Pedido\n"
                "• ℹ️ Información\n\n"
                "O simplemente escriba lo que busca:\n"
                "Ej: 'Busco pan integral' o '¿Cuál es tu horario?'",
                parse_mode='Markdown'
            )

async def show_categories(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Mostrar categorías de productos"""
    try:
        response = requests.get(f'{API_BASE_URL}/api/telegram/products')
        data = response.json()
        
        if not data.get('success'):
            await update.message.reply_text("❌ Error al obtener categorías")
            return
        
        categories = data.get('categories', [])
        
        if not categories:
            await update.message.reply_text("No hay categorías disponibles")
            return
        
        keyboard = [
            [InlineKeyboardButton(cat['name'], callback_data=f"cat_{cat['id']}")]
            for cat in categories
        ]
        keyboard.append([InlineKeyboardButton("❌ Cancelar", callback_data="cancel")])
        
        reply_markup = InlineKeyboardMarkup(keyboard)
        await update.message.reply_text(
            "📂 Selecciona una categoría:",
            reply_markup=reply_markup
        )
    except Exception as e:
        print(f"Error: {e}")
        await update.message.reply_text("❌ Error al cargar categorías")

async def category_selected(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Mostrar productos de una categoría"""
    query = update.callback_query
    await query.answer()
    
    category_id = query.data.replace('cat_', '')
    
    try:
        response = requests.get(f'{API_BASE_URL}/api/telegram/products')
        data = response.json()
        
        if not data.get('success'):
            await query.edit_message_text("❌ Error al obtener productos")
            return
        
        products = [p for p in data['products'] if p['categoryId'] == category_id]
        
        if not products:
            await query.edit_message_text("❌ No hay productos en esta categoría")
            return
        
        # Mostrar productos
        product_text = "🥖 **Productos disponibles:**\n\n"
        keyboard = []
        
        for i, product in enumerate(products):
            product_text += f"{i+1}. **{product['name']}** - ${product['price']}\n"
            product_text += f"   {product['description']}\n\n"
            keyboard.append([InlineKeyboardButton(f"Añadir {product['name']}", callback_data=f"prod_{product['id']}")])
        
        keyboard.append([InlineKeyboardButton("❌ Cancelar", callback_data="cancel")])
        
        reply_markup = InlineKeyboardMarkup(keyboard)
        await query.edit_message_text(product_text, reply_markup=reply_markup, parse_mode='Markdown')
        
        # Guardar productos en contexto
        context.user_data['products'] = {p['id']: p for p in data['products']}
        
    except Exception as e:
        print(f"Error: {e}")
        await query.edit_message_text("❌ Error al cargar productos")

async def product_selected(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Producto seleccionado - pedir cantidad"""
    query = update.callback_query
    await query.answer()
    
    product_id = query.data.replace('prod_', '')
    context.user_data['current_product_id'] = product_id
    
    # Obtener nombre del producto
    products = context.user_data.get('products', {})
    product = products.get(product_id, {})
    
    await query.edit_message_text(
        f"🛒 **{product.get('name', 'Producto')}**\n\n"
        f"💵 Precio: ${product.get('price', 'N/A')}\n\n"
        "¿Cuántas unidades deseas? (escribe un número)"
    )
    
    return QUANTITY_INPUT

async def quantity_input(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Recibir cantidad de producto"""
    try:
        quantity = int(update.message.text)
        
        if quantity <= 0:
            await update.message.reply_text("❌ La cantidad debe ser mayor a 0")
            return QUANTITY_INPUT
        
        if quantity > 50:
            await update.message.reply_text("❌ Cantidad máxima: 50 unidades")
            return QUANTITY_INPUT
        
        product_id = context.user_data.get('current_product_id')
        products = context.user_data.get('products', {})
        product = products.get(product_id, {})
        
        # Agregar al carrito
        if 'cart' not in context.user_data:
            context.user_data['cart'] = []
        
        context.user_data['cart'].append({
            'id': product_id,
            'name': product.get('name'),
            'price': product.get('price'),
            'quantity': quantity,
            'subtotal': product.get('price', 0) * quantity
        })
        
        # Mostrar carrito actualizado
        await show_cart(update, context)
        
        return ConversationHandler.END
        
    except ValueError:
        await update.message.reply_text("❌ Por favor, ingresa un número válido")
        return QUANTITY_INPUT

async def show_cart(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Mostrar carrito actual"""
    cart = context.user_data.get('cart', [])
    
    if not cart:
        await update.message.reply_text("🛒 Tu carrito está vacío")
        return
    
    cart_text = "🛒 **Tu Carrito:**\n\n"
    total = 0
    
    for i, item in enumerate(cart):
        cart_text += f"{i+1}. {item['name']}\n"
        cart_text += f"   Cantidad: {item['quantity']} x ${item['price']} = ${item['subtotal']}\n\n"
        total += item['subtotal']
    
    cart_text += f"**Total: ${total:.2f}**\n\n"
    
    keyboard = [
        [InlineKeyboardButton("✅ Confirmar Pedido", callback_data="confirm_order")],
        [InlineKeyboardButton("➕ Agregar Más", callback_data="add_more")],
        [InlineKeyboardButton("🗑️ Vaciar Carrito", callback_data="clear_cart")],
    ]
    reply_markup = InlineKeyboardMarkup(keyboard)
    
    await update.message.reply_text(cart_text, reply_markup=reply_markup, parse_mode='Markdown')

async def confirm_order_start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Iniciar proceso de confirmación"""
    query = update.callback_query
    await query.answer()
    
    cart = context.user_data.get('cart', [])
    if not cart:
        await query.edit_message_text("❌ Tu carrito está vacío")
        return ConversationHandler.END
    
    await query.edit_message_text(
        "📞 Para confirmar tu pedido, por favor proporciona tu:\n\n"
        "**Nombre completo:**"
    )
    
    return 'NAME_INPUT'

async def name_input(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Recibir nombre del cliente"""
    full_name = update.message.text
    context.user_data['full_name'] = full_name
    
    await update.message.reply_text("📧 Ahora tu **email**:")
    return 'EMAIL_INPUT'

async def email_input(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Recibir email del cliente"""
    email = update.message.text
    context.user_data['email'] = email
    
    await update.message.reply_text("📞 Tu **teléfono**:")
    return 'FINAL_CONFIRM'

async def final_confirm(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Recibir teléfono y confirmar pedido"""
    phone = update.message.text
    context.user_data['phone'] = phone
    
    cart = context.user_data.get('cart', [])
    full_name = context.user_data.get('full_name')
    email = context.user_data.get('email')
    
    # Preparar datos para la API
    items = [
        {
            'productId': item['id'],
            'quantity': item['quantity']
        }
        for item in cart
    ]
    
    try:
        response = requests.post(
            f'{API_BASE_URL}/api/telegram/create-order',
            json={
                'phone': phone,
                'email': email,
                'fullName': full_name,
                'items': items,
                'notes': f'Pedido realizado desde Telegram Bot'
            }
        )
        
        data = response.json()
        
        if data.get('success'):
            order_id = data['order']['id']
            total = data['order']['totalPrice']
            
            success_text = f"""
✅ **¡Pedido confirmado!**

📋 **Número de pedido:** {order_id}
💵 **Total:** ${total:.2f}
📍 **Cliente:** {full_name}
📞 **Contacto:** {phone}

Pronto nos pondremos en contacto para confirmar los detalles de entrega.

¡Gracias por tu compra! 🥖
            """
            await update.message.reply_text(success_text, parse_mode='Markdown')
            
            # Limpiar carrito
            context.user_data['cart'] = []
        else:
            await update.message.reply_text(f"❌ Error: {data.get('error', 'Error desconocido')}")
    
    except Exception as e:
        print(f"Error: {e}")
        await update.message.reply_text("❌ Error al procesar el pedido")
    
    return ConversationHandler.END

# ============================================================================
# RASTREO DE PEDIDOS
# ============================================================================

async def start_tracking(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Iniciar rastreo de pedido"""
    await update.message.reply_text(
        "📞 Para rastrear tu pedido, ingresa tu **número de teléfono**:"
    )
    return 'TRACKING_PHONE_INPUT'

async def tracking_phone_input(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Recibir teléfono para rastreo"""
    phone = update.message.text
    
    try:
        response = requests.post(
            f'{API_BASE_URL}/api/telegram/track-order',
            json={'phone': phone}
        )
        
        data = response.json()
        
        if not data.get('success'):
            await update.message.reply_text(f"❌ {data.get('error', 'No se encontró la cuenta')}")
            return ConversationHandler.END
        
        customer = data['customer']
        orders = data['orders']
        
        tracking_text = f"👤 **{customer['name']}**\n\n"
        
        if not orders:
            tracking_text += "No hay pedidos registrados"
        else:
            for order in orders:
                status_emoji = {
                    'pendiente': '⏳',
                    'preparando': '👨‍🍳',
                    'listo': '✅',
                    'entregado': '🚚',
                    'cancelado': '❌'
                }.get(order['status'], '❓')
                
                tracking_text += f"{status_emoji} **Pedido #{order['id'][:8]}**\n"
                tracking_text += f"Estado: {order['status']}\n"
                tracking_text += f"Total: ${order['total_price']}\n"
                tracking_text += f"Fecha: {order['created_at'][:10]}\n\n"
        
        await update.message.reply_text(tracking_text, parse_mode='Markdown')
        
    except Exception as e:
        print(f"Error: {e}")
        await update.message.reply_text("❌ Error al rastrear pedido")
    
    return ConversationHandler.END

# ============================================================================
# CALLBACKS
# ============================================================================

async def button_callback(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Manejar clics en botones"""
    query = update.callback_query
    await query.answer()
    
    data = query.data
    
    if data == "cancel":
        await query.edit_message_text("❌ Cancelado")
    elif data == "cat_":
        await show_categories(update, context)
    elif data.startswith("cat_"):
        await category_selected(update, context)
    elif data.startswith("prod_"):
        return await product_selected(update, context)
    elif data == "add_more":
        await show_categories(update, context)
    elif data == "clear_cart":
        context.user_data['cart'] = []
        await query.edit_message_text("🗑️ Carrito vaciado")
    elif data == "confirm_order":
        return await confirm_order_start(update, context)

async def error_handler(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Manejar errores"""
    print(f"Error: {context.error}")

# ============================================================================
# CONFIGURACIÓN DEL BOT
# ============================================================================

def main():
    """Iniciar el bot"""
    if not TELEGRAM_BOT_TOKEN:
        print("❌ Error: TELEGRAM_BOT_TOKEN no está configurado")
        return
    
    # Crear aplicación
    app = Application.builder().token(TELEGRAM_BOT_TOKEN).build()
    
    # Conversador para hacer pedidos
    order_conv_handler = ConversationHandler(
        entry_points=[
            MessageHandler(filters.Regex("^🛒"), show_categories),
            CallbackQueryHandler(category_selected, pattern=r'^cat_'),
            CallbackQueryHandler(product_selected, pattern=r'^prod_'),
        ],
        states={
            QUANTITY_INPUT: [MessageHandler(filters.TEXT & ~filters.COMMAND, quantity_input)],
            'NAME_INPUT': [MessageHandler(filters.TEXT & ~filters.COMMAND, name_input)],
            'EMAIL_INPUT': [MessageHandler(filters.TEXT & ~filters.COMMAND, email_input)],
            'FINAL_CONFIRM': [MessageHandler(filters.TEXT & ~filters.COMMAND, final_confirm)],
        },
        fallbacks=[CommandHandler('start', start)],
    )
    
    # Conversador para rastrear pedidos
    tracking_conv_handler = ConversationHandler(
        entry_points=[
            MessageHandler(filters.Regex("^📦"), start_tracking),
        ],
        states={
            'TRACKING_PHONE_INPUT': [MessageHandler(filters.TEXT & ~filters.COMMAND, tracking_phone_input)],
        },
        fallbacks=[CommandHandler('start', start)],
    )
    
    # Agregar handlers
    app.add_handler(CommandHandler("start", start))
    app.add_handler(MessageHandler(filters.Regex("^ℹ️"), info))
    app.add_handler(MessageHandler(filters.TEXT & ~filters.COMMAND, handle_menu_selection))
    app.add_handler(order_conv_handler)
    app.add_handler(tracking_conv_handler)
    app.add_handler(CallbackQueryHandler(button_callback))
    app.add_error_handler(error_handler)
    
    print("🤖 Bot iniciado...")
    app.run_polling()

if __name__ == '__main__':
    main()
