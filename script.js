
const products = [
    { id: 1, name: "Wireless Headphones", price: 1499, emoji: "🎧" },
    { id: 2, name: "Classic Watch", price: 999, emoji: "⌚" },
    { id: 3, name: "Travel Backpack", price: 1199, emoji: "🎒" },
    { id: 4, name: "Mechanical Keyboard", price: 2499, emoji: "⌨️" },
    { id: 5, name: "Desk Lamp", price: 599, emoji: "💡" },
    { id: 6, name: "Water Bottle", price: 399, emoji: "🥤" }
];

let cart = [];

function addToCart(id) {
    const product = products.find(item => item.id === id);
    const existing = cart.find(item => item.id === id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    updateCart();
}

function updateCart() {
    const cartItems = document.getElementById("cart-items");
    const cartCount = document.getElementById("cart-count");
    const cartTotal = document.getElementById("cart-total");

    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    cartCount.textContent = count;
    cartTotal.textContent = "₹" + total.toLocaleString("en-IN");

    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is empty.</p>';
        return;
    }

    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div>
                <p>${item.emoji} ${item.name}</p>
                <small>₹${item.price.toLocaleString("en-IN")} × ${item.quantity}</small>
            </div>
            <div>
                <button onclick="changeQuantity(${item.id}, -1)">−</button>
                <span>${item.quantity}</span>
                <button onclick="changeQuantity(${item.id}, 1)">+</button>
                <button onclick="removeFromCart(${item.id})">✕</button>
            </div>
        </div>
    `).join("");
}

function changeQuantity(id, change) {
    const item = cart.find(product => product.id === id);

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        removeFromCart(id);
    } else {
        updateCart();
    }
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCart();
}

function toggleCart() {
    document.getElementById("cart-panel").classList.toggle("active");
    document.getElementById("cart-overlay").classList.toggle("active");
}

function showCheckout() {
    if (cart.length === 0) {
        alert("Your cart is empty. Please add a product first.");
        return;
    }

    document.getElementById("checkout-modal").classList.add("active");
}

function closeCheckout() {
    document.getElementById("checkout-modal").classList.remove("active");
}

document.getElementById("checkout-form").addEventListener("submit", async function(event) {
    event.preventDefault();

    if (cart.length === 0) {
        alert("Your cart is empty.");
        return;
    }

    const name = document.getElementById("customer-name").value.trim();
    const email = document.getElementById("customer-email").value.trim();
    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    const orderMessage = document.getElementById("order-message");
    const submitButton = this.querySelector('button[type="submit"]');

    submitButton.disabled = true;
    submitButton.textContent = "Placing Order...";

    try {
        const response = await fetch("/place-order", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: name,
                email: email,
                items: cart.map(item => ({
                    id: item.id,
                    name: item.name,
                    price: item.price,
                    quantity: item.quantity
                })),
                total: total
            })
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Unable to place order.");
        }

        orderMessage.textContent = result.message;
        orderMessage.style.color = "green";

        cart = [];
        updateCart();
        this.reset();

        setTimeout(() => {
            closeCheckout();
            document.getElementById("cart-panel").classList.remove("active");
            document.getElementById("cart-overlay").classList.remove("active");
            orderMessage.textContent = "";
        }, 1800);

    } catch (error) {
        orderMessage.textContent = error.message;
        orderMessage.style.color = "red";
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Place Order";
    }
});

updateCart();
