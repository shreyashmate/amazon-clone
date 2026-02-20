document.addEventListener('DOMContentLoaded', () => {
    localStorage.removeItem('auth_logged_in');
    localStorage.removeItem('auth_user');

    const isLoggedIn = sessionStorage.getItem('auth_logged_in') === 'true';
    let authUser = null;
    try {
        authUser = JSON.parse(sessionStorage.getItem('auth_user') || 'null');
    } catch (_error) {
        authUser = null;
    }

    const accountLink = document.getElementById('nav-account-link');
    if (accountLink && isLoggedIn && authUser) {
        const accountName = String(authUser.fullName || authUser.name || authUser.email || 'Account').trim();
        accountLink.href = 'order.html';
        accountLink.classList.add('nav-user');
        accountLink.textContent = '';

        const userIcon = document.createElement('i');
        userIcon.className = 'fa-regular fa-user user-icon';
        userIcon.setAttribute('aria-hidden', 'true');

        const userName = document.createElement('span');
        userName.className = 'user-name';
        userName.textContent = accountName;

        accountLink.appendChild(userIcon);
        accountLink.appendChild(userName);
    }

    const hasUserIdentity = !!(authUser?.id || authUser?.email || authUser?.fullName || authUser?.name);
    if (!isLoggedIn || !hasUserIdentity) {
        const nextUrl = window.location.pathname + window.location.search;
        const loginParams = new URLSearchParams({ next: nextUrl });
        window.location.href = 'login.html?' + loginParams.toString();
        return;
    }

    const params = new URLSearchParams(window.location.search);

    const title = params.get('title') || 'Selected Product';
    const img = params.get('img') || 'img/Laptops.jpg';
    const priceText = params.get('price') || 'Rs. 0';
    const qtyText = params.get('qty') || '1';
    const desc = params.get('desc') || 'Product description will appear here.';

    const summaryImg = document.getElementById('summary-img');
    const summaryTitle = document.getElementById('summary-title');
    const summaryDesc = document.getElementById('summary-desc');
    const summaryPrice = document.getElementById('summary-price');
    const summaryQty = document.getElementById('summary-qty');
    const summaryTotal = document.getElementById('summary-total');

    if (summaryImg) summaryImg.src = img;
    if (summaryTitle) summaryTitle.textContent = title;
    if (summaryDesc) summaryDesc.textContent = desc;
    if (summaryPrice) summaryPrice.textContent = priceText;
    if (summaryQty) summaryQty.textContent = qtyText;

    const priceNumber = Number((priceText.match(/\d[\d,]*/) || ['0'])[0].replace(/,/g, ''));
    const qtyNumber = Number(qtyText) || 1;
    const total = priceNumber * qtyNumber;
    if (summaryTotal) summaryTotal.textContent = `Rs. ${total.toLocaleString('en-IN')}`;

    const orderForm = document.getElementById('order-form');
    const orderMessage = document.getElementById('order-message');

    if (orderForm) {
        orderForm.addEventListener('submit', async (event) => {
            event.preventDefault();

            const formData = new FormData(orderForm);
            const order = {
                orderId: 'ORD-' + Date.now(),
                userId: authUser?.id || null,
                status: 'Placed',
                product: {
                    title,
                    img,
                    price: priceText,
                    qty: qtyText,
                    desc
                },
                customer: {
                    fullName: String(formData.get('full_name') || ''),
                    phone: String(formData.get('phone') || ''),
                    address: String(formData.get('address') || ''),
                    city: String(formData.get('city') || ''),
                    state: String(formData.get('state') || ''),
                    pincode: String(formData.get('pincode') || ''),
                    payment: String(formData.get('payment') || 'cod')
                }
            };

            try {
                const res = await fetch('/api/orders', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(order)
                });
                const data = await res.json();

                if (!res.ok) {
                    if (orderMessage) orderMessage.textContent = data.message || 'Order failed.';
                    return;
                }

                if (orderMessage) {
                    orderMessage.innerHTML =
                        `Order placed successfully (<strong>${order.orderId}</strong>). ` +
                        `Check it in <a href="returns.html">Returns & Orders</a>.`;
                }
                orderForm.reset();
            } catch (_error) {
                if (orderMessage) orderMessage.textContent = 'Server error. Please try again.';
            }
        });
    }
});
