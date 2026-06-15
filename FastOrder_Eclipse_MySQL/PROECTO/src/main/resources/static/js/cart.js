// Inicialización del carrito desde LocalStorage
let cart = JSON.parse(localStorage.getItem('fastorder_cart')) || [];

// Se ejecuta al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    updateCartBadge();
    renderCartItems();
});

// Añadir producto al carrito
function addToCart(id, nombre, precio) {
    const existingItem = cart.find(item => item.id === id);
    
    if (existingItem) {
        existingItem.cantidad += 1;
    } else {
        cart.push({
            id: id,
            nombre: nombre,
            precio: parseFloat(precio),
            cantidad: 1
        });
    }
    
    saveCart();
    
    // Efecto visual en el botón del carrito
    const cartLink = document.querySelector('.cart-link');
    cartLink.classList.add('pulse-anim');
    setTimeout(() => cartLink.classList.remove('pulse-anim'), 300);
}

// Guardar en LocalStorage y actualizar UI
function saveCart() {
    localStorage.setItem('fastorder_cart', JSON.stringify(cart));
    updateCartBadge();
    renderCartItems();
}

// Actualizar el número del badge en el Header
function updateCartBadge() {
    const badge = document.querySelector('.cart-badge');
    if (badge) {
        const totalItems = cart.reduce((sum, item) => sum + item.cantidad, 0);
        badge.textContent = totalItems;
    }
}

// Controlar apertura/cierre del panel lateral (Sidebar)
function toggleCart() {
    const sidebar = document.getElementById('cart-sidebar');
    const overlay = document.getElementById('cart-overlay');
    
    sidebar.classList.toggle('open');
    overlay.classList.toggle('open');
}

// Renderizar los productos dentro del panel lateral
function renderCartItems() {
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalElement = document.getElementById('cart-total');
    
    if (!cartItemsContainer || !cartTotalElement) return;
    
    cartItemsContainer.innerHTML = ''; // Limpiar lista
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart">Tu carrito está vacío.</p>';
        cartTotalElement.textContent = '$0.00';
        return;
    }
    
    let total = 0;
    
    cart.forEach((item, index) => {
        const itemTotal = item.precio * item.cantidad;
        total += itemTotal;
        
        const itemElement = document.createElement('div');
        itemElement.className = 'cart-item';
        itemElement.innerHTML = `
            <div class="cart-item-info">
                <h4>${item.nombre}</h4>
                <p>$${item.precio.toFixed(2)} x ${item.cantidad}</p>
            </div>
            <div class="cart-item-actions">
                <span class="item-total">$${itemTotal.toFixed(2)}</span>
                <button class="btn-remove" onclick="removeFromCart(${index})">❌</button>
            </div>
        `;
        cartItemsContainer.appendChild(itemElement);
    });
    
    cartTotalElement.textContent = '$' + total.toFixed(2);
}

// Eliminar del carrito
function removeFromCart(index) {
    cart.splice(index, 1);
    saveCart();
}

// ==========================================
// LÓGICA DEL CHECKOUT Y GEOLOCALIZACIÓN
// ==========================================

// Abrir modal de checkout
function checkout() {
    if (cart.length === 0) {
        alert("El carrito está vacío.");
        return;
    }
    
    // Cerrar el panel lateral
    toggleCart();
    
    // Abrir el modal de checkout
    document.getElementById('checkout-modal').style.display = 'flex';
}

// Cerrar modal de checkout
function closeCheckout() {
    document.getElementById('checkout-modal').style.display = 'none';
}

// Obtener ubicación GPS usando HTML5 Geolocation API
function getLocation() {
    const statusDiv = document.getElementById('geo-status');
    const latInput = document.getElementById('cli-lat');
    const lngInput = document.getElementById('cli-lng');
    
    if (!navigator.geolocation) {
        statusDiv.textContent = "Tu navegador no soporta geolocalización.";
        statusDiv.style.color = "red";
        return;
    }
    
    statusDiv.textContent = "Obteniendo ubicación... 📡";
    statusDiv.style.color = "var(--color-text)";
    
    navigator.geolocation.getCurrentPosition(
        (position) => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;
            
            latInput.value = lat;
            lngInput.value = lng;
            
            statusDiv.textContent = `¡Ubicación capturada! (${lat.toFixed(4)}, ${lng.toFixed(4)}) ✅`;
            statusDiv.style.color = "#4CAF50";
        },
        (error) => {
            console.error("Error obteniendo ubicación:", error);
            statusDiv.textContent = "No se pudo obtener la ubicación. Por favor, asegúrate de dar permisos.";
            statusDiv.style.color = "red";
        }
    );
}

// Procesar la orden (Consumir API REST y simular pago)
async function processOrder(event) {
    event.preventDefault(); // Evitar recarga de la página
    
    const submitBtn = document.getElementById('btn-submit-order');
    submitBtn.disabled = true;
    
    try {
        // --- SIMULACIÓN DE PASARELA DE PAGO ---
        submitBtn.textContent = "Validando Tarjeta... 💳";
        
        // Simular un retraso de red de 1.5 segundos para el banco
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        submitBtn.textContent = "Procesando Pago... 🔄";
        
        // Simular otro retraso de 1 segundo
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Validación básica simulada (si la tarjeta empieza con 4 es Visa, etc. Aquí aprobamos todo)
        console.log("Pago aprobado simulado con éxito.");
        // --------------------------------------

        submitBtn.textContent = "Enviando Pedido al Restaurante... 👨‍🍳";

        // 1. Armar el objeto Cliente
        const clienteData = {
            nombre: document.getElementById('cli-nombre').value,
            correo: document.getElementById('cli-correo').value,
            telefono: document.getElementById('cli-telefono').value,
            direccion: document.getElementById('cli-direccion').value,
            latitud: document.getElementById('cli-lat').value ? parseFloat(document.getElementById('cli-lat').value) : null,
            longitud: document.getElementById('cli-lng').value ? parseFloat(document.getElementById('cli-lng').value) : null
        };
        
        // 2. Consumir API para guardar el Cliente
        const clienteResponse = await fetch('http://localhost:8082/api/clientes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(clienteData)
        });
        
        if (!clienteResponse.ok) throw new Error("Error al registrar cliente");
        
        const clienteGuardado = await clienteResponse.json();
        
        // 3. Armar el objeto Pedido
        const detalles = cart.map(item => ({
            producto: { idProducto: item.id },
            cantidad: item.cantidad
            // El backend calcula el subtotal y precio unitario basado en el producto
        }));
        
        const pedidoData = {
            cliente: { idCliente: clienteGuardado.idCliente },
            detalles: detalles
        };
        
        // 4. Consumir API para guardar el Pedido
        const pedidoResponse = await fetch('http://localhost:8082/api/pedidos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(pedidoData)
        });
        
        if (!pedidoResponse.ok) throw new Error("Error al registrar el pedido");
        
        // 5. Éxito
        alert("🎉 ¡Pago Aprobado y Pedido Realizado! En breve comenzaremos a prepararlo.");
        
        // Limpiar todo
        cart = [];
        saveCart();
        closeCheckout();
        document.getElementById('checkout-form').reset();
        document.getElementById('geo-status').textContent = "";
        
    } catch (error) {
        console.error(error);
        alert("Ocurrió un error al procesar el pedido o el pago: " + error.message);
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Pagar y Confirmar Pedido 🚀";
    }
}

// ==========================================
// CARGA DE IMÁGENES LOCALES POR PRODUCTO
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    // Diccionario de imágenes locales con sus diferentes extensiones
    const localImages = {
        1: 'prod-1.jpg',
        2: 'prod-2.avif',
        3: 'prod-3.webp',
        4: 'prod-4.webp',
        5: 'prod-5.jpg',
        6: 'prod-6.jpg',
        7: 'prod-7.jpeg',
        8: 'prod-8.jpg',
        9: 'prod-9.jpg',
        10: 'prod-10.jpg',
        11: 'prod-11.jpg',
        12: 'prod-12.webp',
        13: 'prod-13.jpg',
        14: 'prod-14.avif',
        15: 'prod-15.webp'
    };

    document.querySelectorAll('.product-image').forEach(imgContainer => {
        const pid = parseInt(imgContainer.getAttribute('data-pid') || '1', 10);
        
        // Buscar la imagen en el diccionario, si no existe usar un fallback
        const imageName = localImages[pid] || 'prod-1.jpg'; // prod-1 por defecto si no se encuentra
        const imageUrl = `/img/${imageName}`;
        
        imgContainer.style.backgroundImage = `url('${imageUrl}')`;
    });
});
