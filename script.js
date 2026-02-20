// Modern Navbar JavaScript

document.addEventListener('DOMContentLoaded', function() {
    const accountLink = document.getElementById('nav-account-link');

    localStorage.removeItem('auth_logged_in');
    localStorage.removeItem('auth_user');

    const authUserRaw = sessionStorage.getItem('auth_user');
    const isLoggedIn = sessionStorage.getItem('auth_logged_in') === 'true';

    if (accountLink && authUserRaw && isLoggedIn) {
        try {
            const user = JSON.parse(authUserRaw);
            const accountName = String(user?.fullName || user?.name || user?.email || 'Account').trim();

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
        } catch (_error) {
            sessionStorage.removeItem('auth_logged_in');
            sessionStorage.removeItem('auth_user');
        }
    }

    // Search functionality
    const searchInput = document.querySelector('.nav-search input');
    const searchIcon = document.querySelector('.search-icon');
    
    searchIcon.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            performSearch();
        }
    });
    
    function performSearch() {
        const query = searchInput.value.trim();
        if (query) {
            console.log('Searching for:', query);
            // Add your search functionality here
        }
    }
    
    // Cart functionality
    const cartIcon = document.querySelector('.cart');
    let cartItems = 0;
    const cartCount = document.querySelector('.cart-count');
    
    cartIcon.addEventListener('click', () => {
        console.log('Cart clicked');
        // Add your cart functionality here
    });
    
    // Mobile menu toggle
    const menuIcon = document.querySelector('.menu-icon');
    const subNavLinks = document.querySelector('.sub-nav-links');
    
    if (menuIcon) {
        menuIcon.addEventListener('click', () => {
            if (subNavLinks.style.display === 'flex') {
                subNavLinks.style.display = 'none';
            } else {
                subNavLinks.style.display = 'flex';
                subNavLinks.style.flexDirection = 'column';
                subNavLinks.style.position = 'absolute';
                subNavLinks.style.top = '60px';
                subNavLinks.style.left = '0';
                subNavLinks.style.right = '0';
                subNavLinks.style.backgroundColor = '#232f3e';
                subNavLinks.style.padding = '1rem';
            }
        });
    }
    
    // Add hover effects via JavaScript for better control
    const navLinks = document.querySelectorAll('.nav-item, .logo, .location, .cart, .language-select');
    
    navLinks.forEach(link => {
        link.addEventListener('mouseenter', function() {
            this.style.borderColor = '#ffffff';
        });
        
        link.addEventListener('mouseleave', function() {
            this.style.borderColor = 'transparent';
        });
    });
    
    // Navbar scroll effect
    let lastScroll = 0;
    const header = document.querySelector('.site-header');
    
    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll <= 0) {
            if (header) {
                header.style.boxShadow = 'none';
            }
            return;
        }
        
        if (header) {
            if (currentScroll > lastScroll && currentScroll > 80) {
                header.style.transform = 'translateY(-100%)';
            } else {
                header.style.transform = 'translateY(0)';
                header.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.3)';
            }
        }
        
        lastScroll = currentScroll;
    });
    
    // Language selector dropdown
    const langSelect = document.querySelector('.language-select');
    let langDropdown = null;
    
    if (langSelect) {
        langSelect.addEventListener('click', () => {
            if (langDropdown) {
                langDropdown.remove();
                langDropdown = null;
                return;
            }
            
            langDropdown = document.createElement('div');
            langDropdown.className = 'lang-dropdown';
            langDropdown.innerHTML = `
                <div class="lang-option">
                    <input type="radio" name="lang" id="en" checked>
                    <label for="en">English - EN</label>
                </div>
                <div class="lang-option">
                    <input type="radio" name="lang" id="es">
                    <label for="es">Español - ES</label>
                </div>
                <div class="lang-option">
                    <input type="radio" name="lang" id="fr">
                    <label for="fr">Français - FR</label>
                </div>
            `;
            
            langSelect.style.position = 'relative';
            langSelect.appendChild(langDropdown);
            
            // Add dropdown styles
            langDropdown.style.cssText = `
                position: absolute;
                top: 100%;
                left: 0;
                background: #131921;
                border: 1px solid #ccc;
                border-radius: 4px;
                padding: 10px;
                z-index: 1001;
            `;
        });
    }
    
    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (langDropdown && !langSelect.contains(e.target)) {
            langDropdown.remove();
            langDropdown = null;
        }
    });

    // Hero background slider
    const heroSection = document.querySelector('.hero-section');
    const heroPrevBtn = document.querySelector('.hero-arrow-left');
    const heroNextBtn = document.querySelector('.hero-arrow-right');

    if (heroSection) {
        const heroImages = [
            'img/hero1.jpg',
            'img/hero2.jpg',
            'img/hero3.jpg',
            'img/hero4.jpg',
            'img/hero_image.jpg'
        ];

        let currentHeroIndex = 0;
        let heroInterval = null;
        const heroIntervalMs = 4000;
        const heroTransitionMs = 700;
        let heroTransitionTimeout = null;

        const setHeroBackground = (imagePath) => {
            heroSection.style.backgroundImage =
                `linear-gradient(to right, rgba(19, 25, 33, 0.88), rgba(19, 25, 33, 0.35)), url('${imagePath}')`;
        };

        const showHeroImageByIndex = (index) => {
            currentHeroIndex = index;
            const nextImage = heroImages[currentHeroIndex];
            const overlayBackground =
                `linear-gradient(to right, rgba(19, 25, 33, 0.88), rgba(19, 25, 33, 0.35)), url('${nextImage}')`;

            clearTimeout(heroTransitionTimeout);
            heroSection.classList.remove('is-transitioning');
            heroSection.style.setProperty('--hero-next-bg', overlayBackground);
            void heroSection.offsetWidth;
            heroSection.classList.add('is-transitioning');

            heroTransitionTimeout = setTimeout(() => {
                setHeroBackground(nextImage);
                heroSection.classList.remove('is-transitioning');
            }, heroTransitionMs);
        };

        const showPreviousHeroImage = () => {
            const previousIndex = (currentHeroIndex - 1 + heroImages.length) % heroImages.length;
            showHeroImageByIndex(previousIndex);
        };

        const showNextHeroImage = () => {
            const nextIndex = (currentHeroIndex + 1) % heroImages.length;
            showHeroImageByIndex(nextIndex);
        };

        const startHeroInterval = () => {
            heroInterval = setInterval(showNextHeroImage, heroIntervalMs);
        };

        const stopHeroInterval = () => {
            clearInterval(heroInterval);
        };

        const restartHeroInterval = () => {
            stopHeroInterval();
            startHeroInterval();
        };

        setHeroBackground(heroImages[currentHeroIndex]);
        startHeroInterval();

        if (heroPrevBtn) {
            heroPrevBtn.addEventListener('click', () => {
                showPreviousHeroImage();
                restartHeroInterval();
            });
        }

        if (heroNextBtn) {
            heroNextBtn.addEventListener('click', () => {
                showNextHeroImage();
                restartHeroInterval();
            });
        }
    }

    // Open product page with clicked item data from index page
    const productClickTargets = document.querySelectorAll(
        '.asin-item, .asin-link, .shop-section .box-content > a, .shop-section .box-content p a'
    );

    if (productClickTargets.length > 0) {
        const fallbackMeta = {
            price: 'Rs. 1,999',
            offer: '-10%',
            mrp: 'Rs. 2,299',
            desc: 'Great value product with reliable quality and fast delivery.'
        };

        const productMeta = [
            { match: ['laptop', 'laptops'], price: 'Rs. 49,999', offer: '-16%', mrp: 'Rs. 64,999', desc: 'High-performance laptops with fast SSD storage and strong multitasking support.' },
            { match: ['office chair', 'office chairs'], price: 'Rs. 7,999', offer: '-18%', mrp: 'Rs. 9,799', desc: 'Ergonomic office chairs designed for comfort during long work sessions.' },
            { match: ['kitchen', 'kitchen appliances'], price: 'Rs. 12,499', offer: '-20%', mrp: 'Rs. 15,699', desc: 'Smart kitchen appliances for faster and easier everyday cooking.' },
            { match: ['home appliances', 'appliances'], price: 'Rs. 18,999', offer: '-23%', mrp: 'Rs. 24,699', desc: 'Reliable home appliances with efficient performance and modern design.' },
            { match: ['electronics'], price: 'Rs. 9,999', offer: '-19%', mrp: 'Rs. 12,299', desc: 'Top electronics picks with latest features at great prices.' },
            { match: ['furniture'], price: 'Rs. 6,499', offer: '-17%', mrp: 'Rs. 7,799', desc: 'Stylish furniture options to upgrade your home and workspace.' },
            { match: ['pet care'], price: 'Rs. 1,299', offer: '-13%', mrp: 'Rs. 1,499', desc: 'Pet care essentials to keep your pets healthy, happy, and active.' },
            { match: ['clothes'], price: 'Rs. 1,499', offer: '-15%', mrp: 'Rs. 1,799', desc: 'Trendy clothing collection with comfortable fits for daily wear.' },
            { match: ['beauty picks', 'beauty'], price: 'Rs. 1,099', offer: '-12%', mrp: 'Rs. 1,249', desc: 'Popular beauty products selected for skincare and daily grooming.' },
            { match: ['storage'], price: 'Rs. 1,999', offer: '-14%', mrp: 'Rs. 2,349', desc: 'Home storage solutions to organize rooms neatly and efficiently.' },
            { match: ['lighting'], price: 'Rs. 2,799', offer: '-18%', mrp: 'Rs. 3,399', desc: 'Modern lighting options to brighten and style your interiors.' },
            { match: ['furnishings'], price: 'Rs. 4,299', offer: '-22%', mrp: 'Rs. 5,499', desc: 'Premium home furnishings for a cozy and elegant setup.' }
        ];

        const getImageFromBackground = (el) => {
            if (!el) return '';
            const bg = el.style.backgroundImage || '';
            const match = bg.match(/url\(["']?([^"')]+)["']?\)/);
            return match ? match[1] : '';
        };

        const getText = (el) => (el ? el.textContent.trim() : '');

        const findMetaByTitle = (title) => {
            const normalized = (title || '').toLowerCase();
            const found = productMeta.find((item) =>
                item.match.some((token) => normalized.includes(token))
            );
            return found || fallbackMeta;
        };

        const buildProductUrl = (title, img, price, offer, mrp, desc) => {
            const params = new URLSearchParams({
                title: title || 'Product',
                img: img || 'img/Laptops.jpg',
                price: price || fallbackMeta.price,
                offer: offer || fallbackMeta.offer,
                mrp: mrp || fallbackMeta.mrp,
                desc: desc || fallbackMeta.desc
            });
            return `product.html?${params.toString()}`;
        };

        productClickTargets.forEach((target) => {
            target.addEventListener('click', (event) => {
                event.preventDefault();

                let title = '';
                let img = '';

                if (target.classList.contains('asin-item')) {
                    title = getText(target.querySelector('span'));
                    img = target.querySelector('img')?.getAttribute('src') || '';
                } else if (target.classList.contains('asin-link')) {
                    const card = target.closest('.multi-asin-card');
                    title = getText(card?.querySelector('h2'));
                    img = card?.querySelector('.asin-item img')?.getAttribute('src') || '';
                } else {
                    const boxContent = target.closest('.box-content');
                    title = getText(boxContent?.querySelector('h2'));
                    img = getImageFromBackground(boxContent?.querySelector('.box-img'));
                }

                const meta = findMetaByTitle(title);
                const selectedProduct = {
                    title: title || 'Product',
                    img: img || 'img/Laptops.jpg',
                    price: meta.price || fallbackMeta.price,
                    offer: meta.offer || fallbackMeta.offer,
                    mrp: meta.mrp || fallbackMeta.mrp,
                    desc: meta.desc || fallbackMeta.desc
                };
                sessionStorage.setItem('selected_product', JSON.stringify(selectedProduct));

                window.location.href = buildProductUrl(
                    selectedProduct.title,
                    selectedProduct.img,
                    selectedProduct.price,
                    selectedProduct.offer,
                    selectedProduct.mrp,
                    selectedProduct.desc
                );
            });
        });
    }
});
