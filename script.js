// script.js

/**
 * Executes code after the DOM is fully loaded.
 * Ensures all HTML elements are available before running scripts.
 */
document.addEventListener('DOMContentLoaded', function() {
    'use strict'; // Enforce strict mode for cleaner code

    // All major functions are called from this initializer
    initApp();

    /**
     * Main application initializer.
     * Groups all major functionalities for better readability and maintenance.
     */
    function initApp() {
        // Core UI/UX functionalities
        initLoader();
        initNavigation();
        initProgressBar();
        initSmoothScrolling();

        // Data-driven functionalities
        loadDataAndInitSections();
    }

    /**
     * Handles the pre-loader animation, hiding it after a delay.
     */
    function initLoader() {
        const loader = document.querySelector('.loader');
        setTimeout(() => {
            document.body.classList.add('loaded');
            loader.classList.add('hidden');
        }, 1500); // Shorter, more professional loading time
    }

    /**
     * Manages navigation bar behavior on scroll and mobile menu toggle.
     */
    function initNavigation() {
        const navbar = document.querySelector('.navbar');
        const hamburger = document.querySelector('.hamburger');
        const navMenu = document.querySelector('.nav-menu');

        // Toggle mobile menu
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Close menu on link click
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });

        // Add 'scrolled' class to navbar after scrolling 100px
        window.addEventListener('scroll', () => {
            if (window.scrollY > 100) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }

    /**
     * Updates the progress bar based on the user's scroll position.
     */
    function initProgressBar() {
        const progressLine = document.querySelector('.progress-line');
        window.addEventListener('scroll', () => {
            const windowHeight = window.innerHeight;
            const docHeight = document.documentElement.scrollHeight;
            const scrolled = window.scrollY;

            // Calculate scroll progress percentage
            const progress = (scrolled / (docHeight - windowHeight)) * 100;
            progressLine.style.width = `${progress}%`;
        });
    }

    /**
     * Enables smooth scrolling for all anchor links.
     */
    function initSmoothScrolling() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                e.preventDefault();

                const targetId = this.getAttribute('href');
                if (targetId === '#') return;

                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    const navbarHeight = document.querySelector('.navbar').offsetHeight;
                    const offset = targetElement.offsetTop - navbarHeight;
                    window.scrollTo({
                        top: offset,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }

    /**
     * Fetches data from JSON files and dynamically loads content.
     */
    async function loadDataAndInitSections() {
        try {
            // Load categories and products for products.html
            if (document.getElementById('products-container')) {
                const categoriesResponse = await fetch('categories.json');
                const productsResponse = await fetch('products.json');
                const categories = await categoriesResponse.json();
                const products = await productsResponse.json();
                renderProductFilters(categories);
                renderProducts(products);
                initProductFilters(products);
                initProductSearch(products);
            }

            // Load catalog categories and styles for catalog.html
            if (document.getElementById('catalog-container')) {
                const catalogCategoriesResponse = await fetch('catalog-categories.json');
                const catalogResponse = await fetch('catalog.json');
                const catalogCategories = await catalogCategoriesResponse.json();
                const styles = await catalogResponse.json();
                renderCatalogFilters(catalogCategories);
                renderCatalog(styles);
                initCatalogFilters(styles);
            }

            // For product-details.html
            if (document.getElementById('product-details')) {
                const productsResponse = await fetch('products.json');
                const products = await productsResponse.json();
                const urlParams = new URLSearchParams(window.location.search);
                const productId = parseInt(urlParams.get('id'));
                const product = products.find(p => p.id === productId);
                if (product) {
                    renderProductDetails(product);
                }
            }

            // For catalog-details.html
            if (document.getElementById('catalog-details')) {
                const catalogResponse = await fetch('catalog.json');
                const styles = await catalogResponse.json();
                const urlParams = new URLSearchParams(window.location.search);
                const styleId = parseInt(urlParams.get('id'));
                const style = styles.find(s => s.id === styleId);
                if (style) {
                    renderCatalogDetails(style);
                }
            }

            // For index.html - load models (original)
            if (document.getElementById('models-container')) {
                const dataResponse = await fetch('data.json'); // Assume original data.json still exists for models
                const data = await dataResponse.json();
                renderModels(data.models);
                initFilters();
            }

            // Common functionalities
            initCart();
            initForms();

        } catch (error) {
            console.error('Error loading data:', error);
        }
    }

    /**
     * Renders model cards from the fetched data (original for index).
     * @param {Array} models - Array of model objects.
     */
    function renderModels(models) {
        const modelsContainer = document.getElementById('models-container');
        if (!modelsContainer) return;
        modelsContainer.innerHTML = ''; // Clear existing content
        const fragment = document.createDocumentFragment();

        models.forEach(model => {
            const modelCard = document.createElement('div');
            modelCard.className = `model-card ${model.category}`;
            modelCard.innerHTML = `
                <img src="${model.image}" alt="${model.name}" class="model-image" loading="lazy">
                <div class="model-overlay">
                    <h3 class="model-name">${model.name}</h3>
                    <button class="model-details btn btn-primary">تفاصيل</button>
                </div>
            `;
            fragment.appendChild(modelCard);
        });
        modelsContainer.appendChild(fragment);
    }

    /**
     * Renders product filters.
     * @param {Array} categories - Array of category strings.
     */
    function renderProductFilters(categories) {
        const filtersContainer = document.getElementById('product-filters');
        if (!filtersContainer) return;
        filtersContainer.innerHTML = '<button class="filter-btn active" data-filter="all">الكل</button>';
        categories.forEach(cat => {
            const btn = document.createElement('button');
            btn.className = 'filter-btn';
            btn.dataset.filter = cat;
            btn.textContent = cat;
            filtersContainer.appendChild(btn);
        });
    }

    /**
     * Renders product cards with content always visible.
     * @param {Array} products - Array of product objects.
     */
    function renderProducts(products) {
        const productsContainer = document.getElementById('products-container');
        if (!productsContainer) return;
        productsContainer.innerHTML = '';
        const fragment = document.createDocumentFragment();

        products.forEach(product => {
            const productCard = document.createElement('div');
            productCard.className = `model-card ${product.category}`;
            productCard.innerHTML = `
                <img src="${product.mainImage}" alt="${product.name}" class="model-image" loading="lazy">
                <div class="model-content">
                    <h3 class="model-name">${product.name}</h3>
                    <p>${product.price} ريال</p>
                    <div class="cta-buttons">
                        <a href="product-details.html?id=${product.id}" class="btn btn-primary">عرض التفاصيل</a>
                        <a href="product-details.html?id=${product.id}" class="btn btn-outline">أضف للسلة</a>
                    </div>
                </div>
            `;
            fragment.appendChild(productCard);
        });
        productsContainer.appendChild(fragment);
    }

    /**
     * Renders catalog filters.
     * @param {Array} categories - Array of category strings.
     */
    function renderCatalogFilters(categories) {
        const filtersContainer = document.getElementById('catalog-filters');
        if (!filtersContainer) return;
        filtersContainer.innerHTML = '<button class="filter-btn active" data-filter="all">الكل</button>';
        categories.forEach(cat => {
            const btn = document.createElement('button');
            btn.className = 'filter-btn';
            btn.dataset.filter = cat;
            btn.textContent = cat;
            filtersContainer.appendChild(btn);
        });
    }

    /**
     * Renders catalog cards with auto-swap carousel.
     * @param {Array} styles - Array of style objects.
     */
    function renderCatalog(styles) {
        const catalogContainer = document.getElementById('catalog-container');
        if (!catalogContainer) return;
        catalogContainer.innerHTML = '';
        const fragment = document.createDocumentFragment();

        styles.forEach(style => {
            const catalogCard = document.createElement('div');
            catalogCard.className = `catalog-card ${style.category}`;
            catalogCard.innerHTML = `
                <div class="catalog-carousel">
                    ${style.images.map((img, index) => `<img src="${img}" alt="${style.name}" class="${index === 0 ? 'active' : ''}">`).join('')}
                </div>
                <div class="catalog-content">
                    <h3 class="catalog-name">${style.name}</h3>
                    <div class="cta-buttons">
                        <a href="catalog-details.html?id=${style.id}" class="btn btn-primary">تفاصيل</a>
                    </div>
                </div>
            `;
            fragment.appendChild(catalogCard);

            // Auto-swap carousel for this card
            const images = catalogCard.querySelectorAll('.catalog-carousel img');
            let currentIndex = 0;
            setInterval(() => {
                images[currentIndex].classList.remove('active');
                currentIndex = (currentIndex + 1) % images.length;
                images[currentIndex].classList.add('active');
            }, 3000); // Swap every 3 seconds
        });
        catalogContainer.appendChild(fragment);
    }

    /**
     * Initializes product filters.
     * @param {Array} items - Array of items to filter.
     */
    function initProductFilters(items) {
        const filterButtons = document.querySelectorAll('#product-filters .filter-btn');
        const itemCards = document.querySelectorAll('#products-container .model-card');

        filterButtons.forEach(button => {
            button.addEventListener('click', function() {
                filterButtons.forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');

                const filterValue = this.getAttribute('data-filter');

                itemCards.forEach(card => {
                    const isVisible = filterValue === 'all' || card.classList.contains(filterValue);
                    card.style.display = isVisible ? 'block' : 'none';
                    card.style.opacity = isVisible ? '1' : '0';
                    card.style.transform = isVisible ? 'scale(1)' : 'scale(0.8)';
                });
            });
        });
    }

    /**
     * Initializes catalog filters.
     * @param {Array} items - Array of items to filter.
     */
    function initCatalogFilters(items) {
        const filterButtons = document.querySelectorAll('#catalog-filters .filter-btn');
        const itemCards = document.querySelectorAll('#catalog-container .catalog-card');

        filterButtons.forEach(button => {
            button.addEventListener('click', function() {
                filterButtons.forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');

                const filterValue = this.getAttribute('data-filter');

                itemCards.forEach(card => {
                    const isVisible = filterValue === 'all' || card.classList.contains(filterValue);
                    card.style.display = isVisible ? 'block' : 'none';
                    card.style.opacity = isVisible ? '1' : '0';
                    card.style.transform = isVisible ? 'scale(1)' : 'scale(0.8)';
                });
            });
        });
    }

    /**
     * Initializes search for products.
     * @param {Array} items - Array of items to search.
     */
    function initProductSearch(items) {
        const searchInput = document.getElementById('product-search');
        if (!searchInput) return;

        searchInput.addEventListener('input', function() {
            const query = this.value.toLowerCase();
            const itemCards = document.querySelectorAll('#products-container .model-card');

            itemCards.forEach(card => {
                const name = card.querySelector('.model-name').textContent.toLowerCase();
                const isVisible = name.includes(query);
                card.style.display = isVisible ? 'block' : 'none';
            });
        });
    }

    /**
     * Renders product details.
     * @param {Object} product - The product object.
     */
    function renderProductDetails(product) {
        document.getElementById('product-name').textContent = product.name;
        document.getElementById('product-price').textContent = `${product.price} ريال`;
        document.getElementById('product-description').textContent = product.description;

        // Main image
        const mainImage = document.getElementById('main-image');
        mainImage.src = product.mainImage;
        mainImage.alt = product.name;

        // Thumbnails
        const thumbnailsContainer = document.getElementById('thumbnails');
        product.images.forEach(img => {
            const thumb = document.createElement('img');
            thumb.src = img;
            thumb.alt = product.name;
            thumb.addEventListener('click', () => {
                mainImage.src = thumb.src;
            });
            thumbnailsContainer.appendChild(thumb);
        });

        // Colors as text buttons
        const colorsContainer = document.getElementById('product-colors');
        product.colors.forEach(color => {
            const btn = document.createElement('button');
            btn.textContent = color;
            btn.dataset.color = color;
            btn.addEventListener('click', function() {
                colorsContainer.querySelectorAll('button').forEach(b => b.classList.remove('selected'));
                this.classList.add('selected');
            });
            colorsContainer.appendChild(btn);
        });

        // Quantity controls
        const quantityInput = document.getElementById('quantity');
        document.getElementById('increase').addEventListener('click', () => quantityInput.value++);
        document.getElementById('decrease').addEventListener('click', () => {
            if (quantityInput.value > 1) quantityInput.value--;
        });

        // Add to cart
        document.getElementById('add-to-cart').addEventListener('click', () => {
            const selectedColorBtn = colorsContainer.querySelector('button.selected');
            if (!selectedColorBtn) {
                alert('يرجى اختيار لون!');
                return;
            }
            const selectedColor = selectedColorBtn.dataset.color;
            const quantity = quantityInput.value;
            const notes = document.getElementById('notes').value;

            let cart = JSON.parse(localStorage.getItem('cart') || '[]');
            cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                color: selectedColor,
                quantity: parseInt(quantity),
                notes: notes
            });
            localStorage.setItem('cart', JSON.stringify(cart));

            document.querySelector('.cart-count').textContent = cart.length;
            showNotification('تمت إضافة المنتج إلى السلة بنجاح!');
        });
    }

    /**
     * Renders catalog details.
     * @param {Object} style - The style object.
     */
    function renderCatalogDetails(style) {
        document.getElementById('style-name').textContent = style.name;
        document.getElementById('style-description').textContent = style.description;

        // Main image
        const mainImage = document.getElementById('main-image');
        mainImage.src = style.mainImage;
        mainImage.alt = style.name;

        // Thumbnails
        const thumbnailsContainer = document.getElementById('thumbnails');
        style.images.forEach(img => {
            const thumb = document.createElement('img');
            thumb.src = img;
            thumb.alt = style.name;
            thumb.addEventListener('click', () => {
                mainImage.src = thumb.src;
            });
            thumbnailsContainer.appendChild(thumb);
        });

        // Add to cart (no colors, just notes)
        document.getElementById('add-to-cart').addEventListener('click', () => {
            const notes = document.getElementById('notes').value;

            let cart = JSON.parse(localStorage.getItem('cart') || '[]');
            cart.push({
                id: style.id,
                name: style.name,
                description: style.description,
                notes: notes
            });
            localStorage.setItem('cart', JSON.stringify(cart));

            document.querySelector('.cart-count').textContent = cart.length;
            showNotification('تمت إضافة الاستايل إلى السلة بنجاح!');
        });
    }

    /**
     * Initializes the filter buttons for the models section (original).
     */
    function initFilters() {
        const filterButtons = document.querySelectorAll('.filter-btn');
        const modelCards = document.querySelectorAll('.model-card');

        filterButtons.forEach(button => {
            button.addEventListener('click', function() {
                // Update active button
                filterButtons.forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');

                const filterValue = this.getAttribute('data-filter');

                // Filter cards with smooth transition
                modelCards.forEach(card => {
                    const isVisible = filterValue === 'all' || card.classList.contains(filterValue);
                    card.style.display = isVisible ? 'block' : 'none';
                    card.style.opacity = isVisible ? '1' : '0';
                    card.style.transform = isVisible ? 'scale(1)' : 'scale(0.8)';
                });
            });
        });
    }

    /**
     * Manages the cart functionality and notification.
     */
    function initCart() {
        const cartCount = document.querySelector('.cart-count');
        const cartNotification = document.querySelector('.cart-notification');
        let cart = JSON.parse(localStorage.getItem('cart') || '[]');
        cartCount.textContent = cart.length;

        // For original model details buttons (if needed)
        document.querySelectorAll('.model-details').forEach(button => {
            button.addEventListener('click', () => {
                // Simple add for original
                cart.push({ /* details */ });
                localStorage.setItem('cart', JSON.stringify(cart));
                cartCount.textContent = cart.length;
                showNotification('تمت إضافة المنتج إلى السلة بنجاح!');
            });
        });

        /**
         * Shows a temporary notification to the user.
         * @param {string} message - The message to display.
         */
        function showNotification(message) {
            cartNotification.textContent = message;
            cartNotification.classList.add('show');
            setTimeout(() => {
                cartNotification.classList.remove('show');
            }, 3000);
        }
    }
    
    /**
     * Handles form submissions for the newsletter and contact forms.
     */
    function initForms() {
        const newsletterForm = document.querySelector('.newsletter-form');
        const contactForm = document.getElementById('contactForm');

        if (newsletterForm) {
            newsletterForm.addEventListener('submit', function(e) {
                e.preventDefault();
                alert('شكراً لك على الاشتراك في النشرة البريدية! سيتم إرسال أحدث عروضنا إليك.');
                this.reset();
            });
        }

        if (contactForm) {
            contactForm.addEventListener('submit', function(e) {
                e.preventDefault();
                alert('شكراً لك على رسالتك! سنتواصل معك في أقرب وقت ممكن.');
                this.reset();
            });
        }
    }
});