document.addEventListener('DOMContentLoaded', async () => {
    localStorage.removeItem('auth_logged_in');
    localStorage.removeItem('auth_user');

    const isLoggedIn = sessionStorage.getItem('auth_logged_in') === 'true';
    let authUser = null;
    try {
        authUser = JSON.parse(sessionStorage.getItem('auth_user') || 'null');
    } catch (_error) {
        authUser = null;
    }

    if (!isLoggedIn) {
        const nextUrl = window.location.pathname + window.location.search;
        const loginParams = new URLSearchParams({ next: nextUrl });
        window.location.href = 'login.html?' + loginParams.toString();
        return;
    }

    const container = document.getElementById('user-orders');
    const searchInput = document.getElementById('order-search');
    let orders = [];

    const formatDate = (iso) => {
        const date = new Date(iso);
        if (Number.isNaN(date.getTime())) return '-';
        return date.toLocaleString();
    };

    const render = () => {
        if (!container) return;
        const q = (searchInput?.value || '').trim().toLowerCase();
        const filtered = q
            ? orders.filter((o) =>
                String(o.order_id || '').toLowerCase().includes(q) ||
                String(o.product_title || '').toLowerCase().includes(q)
            )
            : orders;

        if (filtered.length === 0) {
            container.innerHTML = '<p class="admin-empty">No orders found for your account.</p>';
            return;
        }

        container.innerHTML = filtered.map((order) => `
            <article class="admin-order-card">
                <div class="admin-order-top">
                    <div>
                        <p class="admin-order-id">${order.order_id}</p>
                        <p class="admin-order-time">${formatDate(order.created_at)}</p>
                    </div>
                    <strong>${order.status}</strong>
                </div>
                <div class="admin-order-body">
                    <img src="${order.product_img || 'img/Laptops.jpg'}" alt="${order.product_title || 'Product'}">
                    <div class="admin-order-info">
                        <p><strong>Product:</strong> ${order.product_title || '-'}</p>
                        <p><strong>Price:</strong> ${order.product_price || '-'}</p>
                        <p><strong>Qty:</strong> ${order.product_qty || '1'}</p>
                        <p><strong>Description:</strong> ${order.product_desc || '-'}</p>
                    </div>
                </div>
            </article>
        `).join('');
    };

    if (authUser?.id) {
        try {
            const res = await fetch(`/api/orders?userId=${encodeURIComponent(authUser.id)}`);
            const data = await res.json();
            orders = Array.isArray(data) ? data : [];
        } catch (_error) {
            orders = [];
        }
    } else {
        orders = [];
    }

    if (searchInput) searchInput.addEventListener('input', render);
    render();
});
