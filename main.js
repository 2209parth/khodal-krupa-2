const products = [
    {
        id: 1,
        name: "Banarasi Silk Saree",
        price: 4500,
        image: "assets/saree1.png",
        category: "Banarasi",
        fabric: "Pure Silk",
        work: "Hand-loomed Zari",
        description: "An exquisite Banarasi silk saree featuring heavy gold zari borders and traditional motifs. Perfect for weddings and grand festive occasions.",
        badge: "NEW"
    },
    {
        id: 2,
        name: "Designer Wedding Saree",
        price: 8500,
        image: "assets/saree2.png",
        category: "Wedding",
        fabric: "Premium Kanchipuram Silk",
        work: "Heavy Embroidery & Stone Work",
        description: "A luxury designer saree crafted for the modern bride. Features intricate hand embroidery and premium silk finish.",
        badge: "HOT"
    },
    {
        id: 3,
        name: "Classic Silk Saree",
        price: 3200,
        image: "assets/saree1.png",
        category: "Silk",
        fabric: "Soft Mysore Silk",
        work: "Elegant Butta Work",
        description: "Simple yet sophisticated, this Mysore silk saree is ideal for evening parties and corporate events.",
    },
    {
        id: 4,
        name: "Modern Cotton Saree",
        price: 1800,
        image: "assets/saree2.png",
        category: "Cotton",
        fabric: "Mulberry Cotton",
        work: "Block Printed",
        description: "Lightweight and breathable cotton saree with contemporary block prints. Comfortable for all-day wear.",
        badge: "SALE"
    }
];

const testimonials = [
    { text: "The quality of the Banarasi saree is beyond expectations. Truly royal feel!", author: "Priya Sharma" },
    { text: "Best collection in Bhavnagar. Their WhatsApp service is so fast and helpful.", author: "Anjali Patel" },
    { text: "I ordered for my wedding and I'm stunned by the heavy embroidery work. 10/10!", author: "Sneha G." }
];

let cart = JSON.parse(localStorage.getItem('khodal_krupa_cart')) || [];
let currentTestimonial = 0;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initCategoryFilter();
    renderProducts('All');
    updateCartCount();
    initScrollReveal();
    initCartDrawer();
    initTestimonials();
    initMenu();
    initTouchZoom();
    initScrollProgress();
    initMagneticButtons();
});

// Scroll Progress
function initScrollProgress() {
    window.addEventListener('scroll', () => {
        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        document.body.style.setProperty('--scroll-progress', scrolled + '%');
        
        // Header effect
        const header = document.querySelector('header');
        if (winScroll > 50) header.classList.add('scrolled');
        else header.classList.remove('scrolled');
    });
}

// Magnetic Buttons
function initMagneticButtons() {
    const btns = document.querySelectorAll('.premium-btn');
    btns.forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            btn.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
        });
        btn.addEventListener('mouseleave', () => {
            btn.style.transform = '';
        });
    });
}

// Full Screen Menu
function initMenu() {
    const menuBtn = document.getElementById('menu-btn');
    const closeMenu = document.getElementById('close-menu');
    const fullMenu = document.getElementById('full-menu');

    menuBtn?.addEventListener('click', () => {
        fullMenu.classList.add('active');
        hapticFeedback();
    });

    closeMenu?.addEventListener('click', () => {
        fullMenu.classList.remove('active');
    });
}

function toggleMenu() {
    document.getElementById('full-menu').classList.remove('active');
}

// Category Filter logic
function initCategoryFilter() {
    const items = document.querySelectorAll('.category-item');
    items.forEach(item => {
        item.addEventListener('click', () => {
            // Update UI
            items.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            
            // Filter products
            const category = item.innerText;
            renderProducts(category);
            
            // Interaction
            hapticFeedback();
        });
    });
}

// Render Products
function renderProducts(filter = 'All') {
    const grid = document.getElementById('trending-grid');
    if (!grid) return;

    const filteredProducts = filter === 'All' 
        ? products 
        : products.filter(p => p.category === filter || (filter === 'New Arrivals' && p.badge === 'NEW'));

    grid.innerHTML = filteredProducts.map(product => `
        <div class="product-card" data-reveal onclick="openQuickView(${product.id})">
            ${product.badge ? `<span class="badge ${product.badge.toLowerCase()}">${product.badge}</span>` : ''}
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}" loading="lazy">
                <button class="wishlist-btn" onclick="event.stopPropagation(); toggleWishlist(this)"><i class="fa-regular fa-heart"></i></button>
            </div>
            <div class="product-info">
                <h3>${product.name}</h3>
                <p class="product-price">₹${product.price.toLocaleString()}</p>
                <button class="add-cart-btn" onclick="event.stopPropagation(); addToCart(${product.id})">Add to Cart</button>
            </div>
        </div>
    `).join('');
    
    // Refresh scroll reveal for new items
    initScrollReveal();
}

// Cart Drawer
function initCartDrawer() {
    const drawer = document.getElementById('cart-drawer');
    const cartBtn = document.getElementById('cart-btn');

    drawer.innerHTML = `
        <div class="drawer-content">
            <div class="drawer-header">
                <h2>Your Cart</h2>
                <button class="close-drawer" onclick="closeCart()"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="cart-items" id="cart-items-list"></div>
            <div class="cart-footer">
                <div class="cart-total">Total: <span id="cart-total-price">₹0</span></div>
                <button class="premium-btn" style="width: 100%; margin-top: 1rem;" onclick="checkout()">Checkout on WhatsApp</button>
            </div>
        </div>
    `;

    cartBtn?.addEventListener('click', openCart);
}

function openCart() {
    renderCartItems();
    document.getElementById('cart-drawer').classList.add('active');
}

function closeCart() {
    document.getElementById('cart-drawer').classList.remove('active');
}

function addToCart(id) {
    const product = products.find(p => p.id === id);
    const existing = cart.find(item => item.id === id);
    if (existing) existing.quantity++;
    else cart.push({ ...product, quantity: 1 });
    
    saveCart();
    updateCartCount();
    showToast(`${product.name} added!`);
}

function updateCartCount() {
    const badge = document.getElementById('cart-count');
    if (badge) badge.innerText = cart.reduce((t, i) => t + i.quantity, 0);
}

function saveCart() {
    localStorage.setItem('khodal_krupa_cart', JSON.stringify(cart));
}

function renderCartItems() {
    const list = document.getElementById('cart-items-list');
    const total = document.getElementById('cart-total-price');
    
    if (cart.length === 0) {
        list.innerHTML = `<p style="text-align: center; margin-top: 2rem;">Your cart is empty</p>`;
        total.innerText = "₹0";
        return;
    }

    list.innerHTML = cart.map(item => `
        <div class="cart-item" style="display:flex; gap:10px; margin-bottom:15px;">
            <img src="${item.image}" style="width:50px; height:70px; object-fit:cover;">
            <div>
                <h4>${item.name}</h4>
                <p>₹${item.price} x ${item.quantity}</p>
            </div>
        </div>
    `).join('');

    total.innerText = `₹${cart.reduce((s, i) => s + (i.price * i.quantity), 0).toLocaleString()}`;
}

// Testimonials
function initTestimonials() {
    const slider = document.getElementById('testimonial-slider');
    const dots = document.getElementById('slider-dots');

    slider.innerHTML = testimonials.map((t, i) => `
        <div class="testimonial-item ${i === 0 ? 'active' : ''}">
            <p>"${t.text}"</p>
            <h4>- ${t.author}</h4>
        </div>
    `).join('');

    dots.innerHTML = testimonials.map((_, i) => `
        <div class="dot ${i === 0 ? 'active' : ''}" onclick="setTestimonial(${i})"></div>
    `).join('');

    setInterval(() => setTestimonial((currentTestimonial + 1) % testimonials.length), 5000);
}

function setTestimonial(idx) {
    const items = document.querySelectorAll('.testimonial-item');
    const dots = document.querySelectorAll('.dot');
    items[currentTestimonial].classList.remove('active');
    dots[currentTestimonial].classList.remove('active');
    currentTestimonial = idx;
    items[currentTestimonial].classList.add('active');
    dots[currentTestimonial].classList.add('active');
}

// Touch Zoom
function initTouchZoom() {
    document.addEventListener('touchstart', (e) => {
        if (e.target.tagName === 'IMG' && e.target.closest('.product-card')) {
            e.target.style.transform = 'scale(1.1)';
        }
    }, { passive: true });

    document.addEventListener('touchend', (e) => {
        if (e.target.tagName === 'IMG' && e.target.closest('.product-card')) {
            e.target.style.transform = '';
        }
    }, { passive: true });
}

// Utils
function showToast(msg) {
    const t = document.createElement('div');
    t.className = 'toast show';
    t.innerText = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 3000);
}

function initScrollReveal() {
    const observer = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('active'); });
    }, { threshold: 0.1 });
    document.querySelectorAll('[data-reveal]').forEach(el => observer.observe(el));
}

function toggleWishlist(btn) {
    const icon = btn.querySelector('i');
    if (icon.classList.contains('fa-regular')) {
        icon.classList.remove('fa-regular');
        icon.classList.add('fa-solid');
        icon.style.color = '#E74C3C';
        showToast('Added to Wishlist');
    } else {
        icon.classList.remove('fa-solid');
        icon.classList.add('fa-regular');
        icon.style.color = '';
        showToast('Removed from Wishlist');
    }
    hapticFeedback();
}

function openQuickView(id) {
    const product = products.find(p => p.id === id);
    const modal = document.getElementById('product-modal');
    
    modal.innerHTML = `
        <div class="modal-content glass">
            <button class="close-modal" onclick="closeModal()"><i class="fa-solid fa-xmark"></i></button>
            <div class="modal-body">
                <div class="modal-image">
                    <img src="${itemImage(product.image)}" alt="${product.name}">
                </div>
                <div class="modal-info">
                    <div class="modal-tabs">
                        <div class="active">Details</div>
                        <div>Fabric</div>
                    </div>
                    <div class="modal-details">
                        <h2 class="royal-text">${product.name}</h2>
                        <p class="product-price">₹${product.price.toLocaleString()}</p>
                        <p class="product-desc">${product.description || 'Premium handcrafted saree.'}</p>
                        <div class="specs">
                            <span><strong>Fabric:</strong> ${product.fabric}</span>
                            <span><strong>Work:</strong> ${product.work}</span>
                        </div>
                    </div>
                    <div class="modal-actions">
                        <button class="premium-btn" onclick="addToCart(${product.id}); closeModal();">Add to Cart</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    modal.classList.add('active');
    hapticFeedback();
}

function closeModal() {
    document.getElementById('product-modal').classList.remove('active');
}

function itemImage(img) {
    return img || 'assets/saree1.png';
}

function hapticFeedback() {
    if (window.navigator && window.navigator.vibrate) {
        window.navigator.vibrate(20);
    }
}

function checkout() {
    const msg = encodeURIComponent(`Order Details:\n` + cart.map(i => `${i.name} x ${i.quantity}`).join('\n'));
    window.open(`https://wa.me/910000000000?text=${msg}`, '_blank');
}
