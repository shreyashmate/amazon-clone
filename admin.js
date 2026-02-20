document.addEventListener('DOMContentLoaded', () => {
    const adminOrders = document.getElementById('admin-orders');
    const adminReports = document.getElementById('admin-reports');
    const searchInput = document.getElementById('order-search');
    const clearOrdersBtn = document.getElementById('clear-orders');
    const adminTitle = document.getElementById('admin-title');
    const sidebarButtons = document.querySelectorAll('.sidebar-btn');
    let allOrders = [];
    let currentFilter = 'all';

    const fetchOrders = async () => {
        try {
            const res = await fetch('/api/orders');
            const data = await res.json();
            allOrders = Array.isArray(data) ? data : [];
        } catch (error) {
            allOrders = [];
        }
    };

    const formatDate = (iso) => {
        const date = new Date(iso);
        if (Number.isNaN(date.getTime())) return '-';
        return date.toLocaleString();
    };

    const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

    const parsePrice = (priceText) =>
        Number(String(priceText || '0').replace(/[^\d]/g, '')) || 0;

    const applyTimeFilter = (orders, filter) => {
        const now = new Date();
        const todayStart = startOfDay(now);
        const tomorrowStart = new Date(todayStart);
        tomorrowStart.setDate(tomorrowStart.getDate() + 1);

        const yesterdayStart = new Date(todayStart);
        yesterdayStart.setDate(yesterdayStart.getDate() - 1);

        const weekStart = new Date(todayStart);
        weekStart.setDate(weekStart.getDate() - 7);

        const monthStart = new Date(todayStart);
        monthStart.setDate(monthStart.getDate() - 30);

        if (filter === 'today') {
            return orders.filter((o) => {
                const d = new Date(o.created_at);
                return d >= todayStart && d < tomorrowStart;
            });
        }

        if (filter === 'yesterday') {
            return orders.filter((o) => {
                const d = new Date(o.created_at);
                return d >= yesterdayStart && d < todayStart;
            });
        }

        if (filter === 'week') {
            return orders.filter((o) => new Date(o.created_at) >= weekStart);
        }

        if (filter === 'month') {
            return orders.filter((o) => new Date(o.created_at) >= monthStart);
        }

        if (filter === 'history') {
            return orders.filter((o) => new Date(o.created_at) < monthStart);
        }

        return orders;
    };

    const renderReports = () => {
        if (!adminReports) return;
        const total = allOrders.length;
        const today = applyTimeFilter(allOrders, 'today').length;
        const week = applyTimeFilter(allOrders, 'week').length;
        const month = applyTimeFilter(allOrders, 'month').length;
        const delivered = allOrders.filter((o) => o.status === 'Delivered').length;
        const cancelled = allOrders.filter((o) => o.status === 'Cancelled').length;
        const revenue = allOrders
            .filter((o) => o.status !== 'Cancelled')
            .reduce((sum, o) => sum + parsePrice(o.product_price) * Number(o.product_qty || 1), 0);

        adminReports.innerHTML = `
            <div class="report-grid">
                <article class="report-card"><h3>Total Orders</h3><p>${total}</p></article>
                <article class="report-card"><h3>Today</h3><p>${today}</p></article>
                <article class="report-card"><h3>Last 7 Days</h3><p>${week}</p></article>
                <article class="report-card"><h3>Last 30 Days</h3><p>${month}</p></article>
                <article class="report-card"><h3>Delivered</h3><p>${delivered}</p></article>
                <article class="report-card"><h3>Cancelled</h3><p>${cancelled}</p></article>
                <article class="report-card full"><h3>Revenue</h3><p>Rs. ${revenue.toLocaleString('en-IN')}</p></article>
            </div>
        `;
    };

    const setFilterTitle = (filter) => {
        if (!adminTitle) return;
        const label = {
            today: 'Today Orders',
            yesterday: 'Yesterdays Orders',
            week: 'Week Orders',
            month: 'Month Orders',
            all: 'All Orders',
            history: 'Order History',
            reports: 'Reports'
        };
        adminTitle.textContent = label[filter] || 'Manage All Orders';
    };

    const render = () => {
        if (!adminOrders) return;

        const query = (searchInput?.value || '').trim().toLowerCase();
        const orders = applyTimeFilter(allOrders, currentFilter);
        const filtered = query
            ? orders.filter((order) =>
                String(order.order_id || '').toLowerCase().includes(query) ||
                String(order.customer_name || '').toLowerCase().includes(query)
            )
            : orders;

        if (adminReports) {
            adminReports.style.display = currentFilter === 'reports' ? 'block' : 'none';
            if (currentFilter === 'reports') {
                renderReports();
            } else {
                adminReports.innerHTML = '';
            }
        }

        if (adminOrders) {
            adminOrders.style.display = currentFilter === 'reports' ? 'none' : 'grid';
        }

        if (filtered.length === 0) {
            adminOrders.innerHTML = '<p class="admin-empty">No orders found.</p>';
            return;
        }

        adminOrders.innerHTML = filtered.map((order) => `
            <article class="admin-order-card" data-order-id="${order.order_id}">
                <div class="admin-order-top">
                    <div>
                        <p class="admin-order-id">${order.order_id}</p>
                        <p class="admin-order-time">${formatDate(order.created_at)}</p>
                    </div>
                    <select class="admin-status" data-order-id="${order.order_id}">
                        <option ${order.status === 'Placed' ? 'selected' : ''}>Placed</option>
                        <option ${order.status === 'Packed' ? 'selected' : ''}>Packed</option>
                        <option ${order.status === 'Shipped' ? 'selected' : ''}>Shipped</option>
                        <option ${order.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
                        <option ${order.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
                    </select>
                </div>

                <div class="admin-order-body">
                    <img src="${order.product_img || 'img/Laptops.jpg'}" alt="${order.product_title || 'Product'}">
                    <div class="admin-order-info">
                        <p><strong>Product:</strong> ${order.product_title || '-'}</p>
                        <p><strong>Price:</strong> ${order.product_price || '-'}</p>
                        <p><strong>Qty:</strong> ${order.product_qty || '1'}</p>
                        <p><strong>Customer:</strong> ${order.customer_name || '-'}</p>
                        <p><strong>Phone:</strong> ${order.customer_phone || '-'}</p>
                        <p><strong>Address:</strong> ${order.customer_address || '-'}, ${order.customer_city || '-'}, ${order.customer_state || '-'} - ${order.customer_pincode || '-'}</p>
                        <p><strong>Payment:</strong> ${order.payment_method || '-'}</p>
                    </div>
                </div>

                <div class="admin-order-actions">
                    <button class="admin-delete" data-order-id="${order.order_id}" type="button">Delete</button>
                </div>
            </article>
        `).join('');
    };

    const updateOrderStatus = async (id, status) => {
        await fetch(`/api/orders/${encodeURIComponent(id)}/status`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });
        await fetchOrders();
        render();
    };

    const deleteOrder = async (id) => {
        await fetch(`/api/orders/${encodeURIComponent(id)}`, { method: 'DELETE' });
        await fetchOrders();
        render();
    };

    if (adminOrders) {
        adminOrders.addEventListener('change', (event) => {
            const target = event.target;
            if (target instanceof HTMLSelectElement && target.classList.contains('admin-status')) {
                updateOrderStatus(target.dataset.orderId || '', target.value);
            }
        });

        adminOrders.addEventListener('click', (event) => {
            const target = event.target;
            if (target instanceof HTMLButtonElement && target.classList.contains('admin-delete')) {
                deleteOrder(target.dataset.orderId || '');
            }
        });
    }

    if (searchInput) {
        searchInput.addEventListener('input', render);
    }

    if (clearOrdersBtn) {
        clearOrdersBtn.addEventListener('click', async () => {
            const ids = applyTimeFilter(allOrders, currentFilter === 'reports' ? 'all' : currentFilter).map((o) => o.order_id);
            for (const id of ids) {
                await fetch(`/api/orders/${encodeURIComponent(id)}`, { method: 'DELETE' });
            }
            await fetchOrders();
            render();
        });
    }

    sidebarButtons.forEach((button) => {
        button.addEventListener('click', async () => {
            const filter = button.dataset.filter || 'all';
            if (filter === 'refresh') {
                await fetchOrders();
                render();
                return;
            }

            currentFilter = filter;
            setFilterTitle(currentFilter);
            sidebarButtons.forEach((btn) => btn.classList.toggle('active', btn === button));
            render();
        });
    });

    fetchOrders().then(() => {
        setFilterTitle(currentFilter);
        render();
    });
});
