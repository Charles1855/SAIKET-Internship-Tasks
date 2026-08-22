// TechStore - Saiket E-Commerce Page Script

// --- Initial State ---
const state = {
    product: {
        id: 'laptop-pro-15',
        name: 'Professional Laptop Pro 15',
        category: 'LAPTOPS & WORKSTATIONS',
        basePrice: 799.99,
        color: 'Space Gray',
        spec: '8GB RAM / 512GB SSD',
        specPriceOffset: 0,
        image: 'images/laptop-pro-15.jpg'
    },
    cart: [
        {
            id: 'laptop-pro-15-Space Gray-8GB RAM / 512GB SSD',
            name: 'Professional Laptop Pro 15',
            color: 'Space Gray',
            spec: '8GB RAM / 512GB SSD',
            price: 799.99,
            quantity: 1,
            image: 'images/laptop-pro-15.jpg'
        }
    ],
    reviews: [
        {
            id: 1,
            author: 'Alexander Wright',
            avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
            rating: 5,
            date: 'August 10, 2026',
            verified: true,
            title: 'Exceeded my expectations for coding & daily work!',
            content: 'The build quality is premium and the display is crystal clear. I use it for software development, video calls, and light photo editing. Battery easily lasts 10+ hours on a full charge. Highly recommended!',
            helpful: 18,
            userVotedHelpful: false,
            tags: ['Verified Purchase', 'Software Developer']
        },
        {
            id: 2,
            author: 'Sophia Chen',
            avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=120&q=80',
            rating: 5,
            date: 'August 02, 2026',
            verified: true,
            title: 'Sleek, fast, and silent performance',
            content: 'Upgraded from an older laptop and the performance difference is night and day. Boot speed takes under 5 seconds. The keyboard typing feel is super comfortable.',
            helpful: 12,
            userVotedHelpful: false,
            tags: ['Verified Purchase', 'UI Designer']
        },
        {
            id: 3,
            author: 'Marcus Vance',
            avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
            rating: 4,
            date: 'July 28, 2026',
            verified: true,
            title: 'Great overall value, minor audio tweak needed',
            content: 'Solid aluminum body and screen brightness is impressive even outdoors. Speakers are loud enough, though I recommend tweaking EQ settings for high bass.',
            helpful: 7,
            userVotedHelpful: false,
            tags: ['Verified Purchase']
        },
        {
            id: 4,
            author: 'Elena Rostova',
            avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80',
            rating: 5,
            date: 'July 15, 2026',
            verified: true,
            title: 'Perfect student workstation!',
            content: 'Lightweight enough to carry in my backpack all day. Handles multi-tab browsing, programming environments, and Zoom streams effortlessly without heating up.',
            helpful: 9,
            userVotedHelpful: false,
            tags: ['Verified Purchase', 'Student']
        }
    ],
    reviewFilterStar: 'all',
    reviewSortBy: 'newest',
    appliedPromoCode: null,
    discountPercentage: 0,
    wishlistCount: 2
};

// --- DOM Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    initGallery();
    initVariants();
    initQuantityControls();
    initTabSystem();
    initCartDrawer();
    initReviewsSystem();
    initCheckoutModal();
    initHubSpecsModal();
    initWishlist();
    updateCartUI();
    renderReviews();
});

// --- 1. Gallery System ---
function initGallery() {
    const mainImage = document.getElementById('main-product-img');
    const thumbnails = document.querySelectorAll('.thumb-btn');

    if (mainImage) {
        state.product.image = mainImage.getAttribute('src') || 'images/laptop-pro-15.jpg';
    }

    thumbnails.forEach(thumb => {
        thumb.addEventListener('click', () => {
            thumbnails.forEach(t => t.classList.remove('active'));
            thumb.classList.add('active');
            const newSrc = thumb.getAttribute('data-img');
            mainImage.style.opacity = '0.4';
            setTimeout(() => {
                mainImage.src = newSrc;
                mainImage.style.opacity = '1';
                state.product.image = newSrc;
            }, 120);
        });
    });
}

// --- Hub Specs Modal ---
function initHubSpecsModal() {
    const openBtn = document.getElementById('open-hub-specs-btn');
    const closeBtn = document.getElementById('close-hub-specs-btn');
    const modal = document.getElementById('hub-specs-modal');

    if (openBtn && modal) {
        openBtn.addEventListener('click', () => {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    }

    if (closeBtn && modal) {
        closeBtn.addEventListener('click', () => {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        });
    }

    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    }
}

// --- 2. Variant Selector ---
function initVariants() {
    const colorSwatches = document.querySelectorAll('.color-swatch');
    const specCards = document.querySelectorAll('.spec-card');
    const priceDisplay = document.getElementById('current-price');
    const colorLabel = document.getElementById('selected-color-name');

    colorSwatches.forEach(swatch => {
        swatch.addEventListener('click', () => {
            colorSwatches.forEach(s => s.classList.remove('active'));
            swatch.classList.add('active');
            const selectedColor = swatch.getAttribute('data-color');
            state.product.color = selectedColor;
            if (colorLabel) colorLabel.textContent = selectedColor;
            showToast(`Selected color: ${selectedColor}`, 'info');
        });
    });

    specCards.forEach(card => {
        card.addEventListener('click', () => {
            specCards.forEach(s => s.classList.remove('active'));
            card.classList.add('active');
            
            const offset = parseFloat(card.getAttribute('data-price-offset') || 0);
            const specText = card.getAttribute('data-spec');
            state.product.spec = specText;
            state.product.specPriceOffset = offset;

            const finalPrice = state.product.basePrice + offset;
            if (priceDisplay) {
                priceDisplay.textContent = `$${finalPrice.toFixed(2)}`;
            }

            showToast(`Configured: ${specText} (+$${offset})`, 'info');
        });
    });
}

// --- 3. Quantity Controls ---
function initQuantityControls() {
    const qtyInput = document.getElementById('product-qty');
    const btnMinus = document.getElementById('qty-minus');
    const btnPlus = document.getElementById('qty-plus');

    if (btnMinus && btnPlus && qtyInput) {
        btnMinus.addEventListener('click', () => {
            let val = parseInt(qtyInput.value) || 1;
            if (val > 1) qtyInput.value = val - 1;
        });

        btnPlus.addEventListener('click', () => {
            let val = parseInt(qtyInput.value) || 1;
            if (val < 10) qtyInput.value = val + 1;
        });
    }
}

// --- 4. Tab System ---
function initTabSystem() {
    const tabNavButtons = document.querySelectorAll('.tab-btn');
    const tabPanels = document.querySelectorAll('.tab-panel');

    tabNavButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');

            tabNavButtons.forEach(b => b.classList.remove('active'));
            tabPanels.forEach(p => p.classList.remove('active'));

            btn.classList.add('active');
            const activePanel = document.getElementById(`tab-${targetTab}`);
            if (activePanel) activePanel.classList.add('active');
        });
    });

    const ratingSummaryLink = document.getElementById('jump-to-reviews');
    if (ratingSummaryLink) {
        ratingSummaryLink.addEventListener('click', (e) => {
            e.preventDefault();
            const reviewsTabBtn = document.querySelector('[data-tab="reviews"]');
            if (reviewsTabBtn) reviewsTabBtn.click();
            const tabsSection = document.getElementById('product-tabs');
            if (tabsSection) tabsSection.scrollIntoView({ behavior: 'smooth' });
        });
    }
}

// --- 5. Shopping Cart System ---
function initCartDrawer() {
    const cartBtn = document.getElementById('nav-cart-btn');
    const cartDrawer = document.getElementById('cart-drawer');
    const cartOverlay = document.getElementById('cart-overlay');
    const closeCartBtn = document.getElementById('close-cart-btn');
    const addMainCartBtn = document.getElementById('add-main-cart-btn');
    const buyNowBtn = document.getElementById('buy-now-btn');
    const applyPromoBtn = document.getElementById('apply-promo-btn');

    function openCart() {
        if (cartDrawer && cartOverlay) {
            cartDrawer.classList.add('open');
            cartOverlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    function closeCart() {
        if (cartDrawer && cartOverlay) {
            cartDrawer.classList.remove('open');
            cartOverlay.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    if (cartBtn) cartBtn.addEventListener('click', openCart);
    if (closeCartBtn) closeCartBtn.addEventListener('click', closeCart);
    if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

    if (addMainCartBtn) {
        addMainCartBtn.addEventListener('click', () => {
            const qtyInput = document.getElementById('product-qty');
            const qty = parseInt(qtyInput ? qtyInput.value : 1) || 1;
            const currentPrice = state.product.basePrice + state.product.specPriceOffset;

            addToCart({
                id: `${state.product.id}-${state.product.color}-${state.product.spec}`,
                name: state.product.name,
                color: state.product.color,
                spec: state.product.spec,
                price: currentPrice,
                quantity: qty,
                image: state.product.image
            });

            showToast(`Added ${qty}x ${state.product.name} to cart!`, 'success');
            openCart();
        });
    }

    if (buyNowBtn) {
        buyNowBtn.addEventListener('click', () => {
            if (addMainCartBtn) addMainCartBtn.click();
            openCheckoutModal();
        });
    }

    document.querySelectorAll('.quick-add-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-id');
            const name = btn.getAttribute('data-name');
            const price = parseFloat(btn.getAttribute('data-price'));
            const image = btn.getAttribute('data-img');

            addToCart({
                id: id,
                name: name,
                color: 'Default',
                spec: 'Standard Accessory',
                price: price,
                quantity: 1,
                image: image
            });

            showToast(`Added ${name} to cart!`, 'success');
            openCart();
        });
    });

    if (applyPromoBtn) {
        applyPromoBtn.addEventListener('click', () => {
            const input = document.getElementById('promo-code-input');
            const val = input ? input.value.trim().toUpperCase() : '';

            if (val === 'SAVE10') {
                state.appliedPromoCode = 'SAVE10';
                state.discountPercentage = 0.10;
                showToast('Promo code SAVE10 applied! 10% OFF', 'success');
                updateCartUI();
            } else if (val === 'SAIKET20') {
                state.appliedPromoCode = 'SAIKET20';
                state.discountPercentage = 0.20;
                showToast('Promo code SAIKET20 applied! 20% OFF', 'success');
                updateCartUI();
            } else if (val === '') {
                showToast('Please enter a promo code (Try "SAVE10")', 'warning');
            } else {
                showToast('Invalid promo code. Use SAVE10 for 10% off!', 'error');
            }
        });
    }
}

function addToCart(newItem) {
    const existingIndex = state.cart.findIndex(item => item.id === newItem.id);
    if (existingIndex > -1) {
        state.cart[existingIndex].quantity += newItem.quantity;
    } else {
        state.cart.push(newItem);
    }
    updateCartUI();
}

function updateCartUI() {
    const cartContainer = document.getElementById('cart-items-list');
    const badgeCount = document.getElementById('cart-badge');
    const subtotalEl = document.getElementById('cart-subtotal');
    const discountEl = document.getElementById('cart-discount');
    const shippingEl = document.getElementById('cart-shipping');
    const totalEl = document.getElementById('cart-total');
    const freeShippingProgress = document.getElementById('free-shipping-progress');
    const freeShippingText = document.getElementById('free-shipping-text');

    const totalQty = state.cart.reduce((sum, item) => sum + item.quantity, 0);
    if (badgeCount) badgeCount.textContent = totalQty;

    if (!cartContainer) return;

    if (state.cart.length === 0) {
        cartContainer.innerHTML = `
            <div class="empty-cart-view">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                    <line x1="3" y1="6" x2="21" y2="6"></line>
                    <path d="M16 10a4 4 0 0 1-8 0"></path>
                </svg>
                <p style="margin-top: 12px; font-weight: 700; color: var(--text-primary);">Your cart is empty</p>
                <span style="font-size: 12px;">Browse our catalog and select an item to continue.</span>
            </div>
        `;
        if (subtotalEl) subtotalEl.textContent = '$0.00';
        if (discountEl) discountEl.textContent = '-$0.00';
        if (totalEl) totalEl.textContent = '$0.00';
        if (shippingEl) shippingEl.textContent = '$0.00';
        if (freeShippingProgress) freeShippingProgress.style.width = '0%';
        if (freeShippingText) freeShippingText.textContent = 'Add $100.00 more for FREE Express Shipping!';
        return;
    }

    let subtotal = 0;
    cartContainer.innerHTML = '';

    state.cart.forEach((item, index) => {
        const itemSubtotal = item.price * item.quantity;
        subtotal += itemSubtotal;

        const cartItemEl = document.createElement('div');
        cartItemEl.className = 'cart-item-card';
        cartItemEl.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="cart-item-img">
            <div class="cart-item-details">
                <h4>${item.name}</h4>
                <p class="cart-item-meta">${item.color} • ${item.spec}</p>
                <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                <div class="cart-item-qty-row">
                    <div class="cart-qty-btn-group">
                        <button class="cart-qty-btn decrease-qty" data-index="${index}">-</button>
                        <span class="cart-qty-num">${item.quantity}</span>
                        <button class="cart-qty-btn increase-qty" data-index="${index}">+</button>
                    </div>
                    <button class="remove-cart-item-btn" data-index="${index}">Remove</button>
                </div>
            </div>
        `;
        cartContainer.appendChild(cartItemEl);
    });

    document.querySelectorAll('.decrease-qty').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const idx = parseInt(e.target.getAttribute('data-index'));
            if (state.cart[idx].quantity > 1) {
                state.cart[idx].quantity -= 1;
            } else {
                state.cart.splice(idx, 1);
            }
            updateCartUI();
        });
    });

    document.querySelectorAll('.increase-qty').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const idx = parseInt(e.target.getAttribute('data-index'));
            state.cart[idx].quantity += 1;
            updateCartUI();
        });
    });

    document.querySelectorAll('.remove-cart-item-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const idx = parseInt(e.target.getAttribute('data-index'));
            const removedName = state.cart[idx].name;
            state.cart.splice(idx, 1);
            showToast(`Removed ${removedName} from cart`, 'info');
            updateCartUI();
        });
    });

    const shippingThreshold = 100;
    const shippingCost = subtotal >= shippingThreshold ? 0 : 15.00;
    const discountAmount = subtotal * state.discountPercentage;
    const grandTotal = subtotal - discountAmount + shippingCost;

    if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
    if (discountEl) discountEl.textContent = `-$${discountAmount.toFixed(2)}`;
    if (shippingEl) shippingEl.textContent = shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`;
    if (totalEl) totalEl.textContent = `$${grandTotal.toFixed(2)}`;

    if (freeShippingProgress && freeShippingText) {
        if (subtotal >= shippingThreshold) {
            freeShippingProgress.style.width = '100%';
            freeShippingText.textContent = 'You unlocked FREE Express Shipping!';
        } else {
            const diff = shippingThreshold - subtotal;
            const pct = Math.min((subtotal / shippingThreshold) * 100, 100);
            freeShippingProgress.style.width = `${pct}%`;
            freeShippingText.textContent = `Add $${diff.toFixed(2)} more for FREE Express Shipping!`;
        }
    }
}

// --- 6. Reviews & Rating System ---
function initReviewsSystem() {
    const openReviewModalBtn = document.getElementById('open-write-review-btn');
    const reviewModal = document.getElementById('review-modal');
    const closeReviewModalBtn = document.getElementById('close-review-modal');
    const reviewForm = document.getElementById('write-review-form');
    const starRatingInputGroup = document.getElementById('form-star-rating');
    const starFilterSelect = document.getElementById('review-filter-star');
    const sortSelect = document.getElementById('review-sort-by');

    if (starFilterSelect) {
        starFilterSelect.addEventListener('change', (e) => {
            state.reviewFilterStar = e.target.value;
            renderReviews();
        });
    }

    if (sortSelect) {
        sortSelect.addEventListener('change', (e) => {
            state.reviewSortBy = e.target.value;
            renderReviews();
        });
    }

    if (openReviewModalBtn && reviewModal) {
        openReviewModalBtn.addEventListener('click', () => {
            reviewModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    }

    if (closeReviewModalBtn && reviewModal) {
        closeReviewModalBtn.addEventListener('click', () => {
            reviewModal.classList.remove('active');
            document.body.style.overflow = '';
        });
    }

    let selectedFormRating = 5;
    if (starRatingInputGroup) {
        const stars = starRatingInputGroup.querySelectorAll('.star-selectable');
        stars.forEach(star => {
            star.addEventListener('click', () => {
                selectedFormRating = parseInt(star.getAttribute('data-rating'));
                stars.forEach(s => {
                    const r = parseInt(s.getAttribute('data-rating'));
                    if (r <= selectedFormRating) {
                        s.classList.add('filled');
                    } else {
                        s.classList.remove('filled');
                    }
                });
            });
        });
    }

    if (reviewForm) {
        reviewForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('review-author-name').value.trim();
            const title = document.getElementById('review-title-input').value.trim();
            const content = document.getElementById('review-content-input').value.trim();

            if (!name || !title || !content) {
                showToast('Please fill out all required fields.', 'warning');
                return;
            }

            const newReview = {
                id: Date.now(),
                author: name,
                avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
                rating: selectedFormRating,
                date: 'Just now',
                verified: true,
                title: title,
                content: content,
                helpful: 0,
                userVotedHelpful: false,
                tags: ['Verified Buyer', 'Customer Review']
            };

            state.reviews.unshift(newReview);
            renderReviews();

            reviewForm.reset();
            if (reviewModal) reviewModal.classList.remove('active');
            document.body.style.overflow = '';

            showToast('Thank you! Your review has been published.', 'success');
        });
    }
}

function renderReviews() {
    const listContainer = document.getElementById('reviews-list-container');
    const avgScoreEl = document.getElementById('avg-rating-score');
    const avgStarsEl = document.getElementById('avg-rating-stars');
    const totalCountEl = document.getElementById('total-review-count');
    const headerCountEl = document.getElementById('header-review-count');
    const headerScoreEl = document.getElementById('header-rating-score');
    const breakdownContainer = document.getElementById('rating-breakdown-bars');

    if (!listContainer) return;

    const totalReviews = state.reviews.length;
    const sumRatings = state.reviews.reduce((acc, r) => acc + r.rating, 0);
    const avgRating = totalReviews > 0 ? (sumRatings / totalReviews).toFixed(1) : '5.0';

    if (avgScoreEl) avgScoreEl.textContent = avgRating;
    if (totalCountEl) totalCountEl.textContent = `Based on ${totalReviews} customer reviews`;
    if (headerCountEl) headerCountEl.textContent = `(${totalReviews} Reviews)`;
    if (headerScoreEl) headerScoreEl.textContent = avgRating;

    if (avgStarsEl) {
        avgStarsEl.innerHTML = renderStarIcons(Math.round(parseFloat(avgRating)));
    }

    if (breakdownContainer) {
        breakdownContainer.innerHTML = '';
        for (let star = 5; star >= 1; star--) {
            const count = state.reviews.filter(r => r.rating === star).length;
            const percentage = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;

            const barRow = document.createElement('div');
            barRow.className = 'rating-bar-row';
            barRow.innerHTML = `
                <span class="bar-star-label">${star} ★</span>
                <div class="bar-track">
                    <div class="bar-fill" style="width: ${percentage}%"></div>
                </div>
                <span class="bar-pct-label">${percentage}% (${count})</span>
            `;
            breakdownContainer.appendChild(barRow);
        }
    }

    let filtered = [...state.reviews];

    if (state.reviewFilterStar !== 'all') {
        const starVal = parseInt(state.reviewFilterStar);
        filtered = filtered.filter(r => r.rating === starVal);
    }

    if (state.reviewSortBy === 'highest') {
        filtered.sort((a, b) => b.rating - a.rating);
    } else if (state.reviewSortBy === 'lowest') {
        filtered.sort((a, b) => a.rating - b.rating);
    } else if (state.reviewSortBy === 'helpful') {
        filtered.sort((a, b) => b.helpful - a.helpful);
    }

    if (filtered.length === 0) {
        listContainer.innerHTML = `
            <div class="no-reviews-box" style="padding: 24px; text-align: center; color: var(--text-muted);">
                <p>No reviews match the selected rating filter.</p>
            </div>
        `;
        return;
    }

    listContainer.innerHTML = '';
    filtered.forEach(rev => {
        const card = document.createElement('div');
        card.className = 'review-card';
        card.innerHTML = `
            <div class="review-header">
                <div class="reviewer-info">
                    <img src="${rev.avatar}" alt="${rev.author}" class="reviewer-avatar">
                    <div>
                        <h4 class="reviewer-name">${rev.author}</h4>
                        <div class="reviewer-meta">
                            ${rev.verified ? '<span class="verified-badge">Verified Buyer</span>' : ''}
                            <span class="review-date">${rev.date}</span>
                        </div>
                    </div>
                </div>
                <div class="review-rating-stars">
                    ${renderStarIcons(rev.rating)}
                </div>
            </div>
            <h3 class="review-card-title">${rev.title}</h3>
            <p class="review-card-body">${rev.content}</p>
            ${rev.tags ? `
                <div class="review-tags">
                    ${rev.tags.map(t => `<span class="review-tag">${t}</span>`).join('')}
                </div>
            ` : ''}
            <div class="review-footer">
                <button class="helpful-btn ${rev.userVotedHelpful ? 'voted' : ''}" data-id="${rev.id}">
                    Helpful (${rev.helpful})
                </button>
            </div>
        `;
        listContainer.appendChild(card);
    });

    document.querySelectorAll('.helpful-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(btn.getAttribute('data-id'));
            const targetReview = state.reviews.find(r => r.id === id);
            if (targetReview) {
                if (targetReview.userVotedHelpful) {
                    targetReview.helpful -= 1;
                    targetReview.userVotedHelpful = false;
                } else {
                    targetReview.helpful += 1;
                    targetReview.userVotedHelpful = true;
                    showToast('Marked review as helpful', 'info');
                }
                renderReviews();
            }
        });
    });
}

function renderStarIcons(rating) {
    let starsHtml = '';
    for (let i = 1; i <= 5; i++) {
        if (i <= rating) {
            starsHtml += '<span class="star-icon filled">★</span>';
        } else {
            starsHtml += '<span class="star-icon">☆</span>';
        }
    }
    return starsHtml;
}

// --- 7. Checkout Modal System ---
function initCheckoutModal() {
    const checkoutModal = document.getElementById('checkout-modal');
    const openCheckoutBtn = document.getElementById('proceed-checkout-btn');
    const closeCheckoutBtn = document.getElementById('close-checkout-modal');
    const checkoutForm = document.getElementById('checkout-form');
    const successModal = document.getElementById('order-success-modal');
    const closeSuccessBtn = document.getElementById('close-success-btn');

    function openCheckoutModal() {
        if (state.cart.length === 0) {
            showToast('Your cart is empty!', 'warning');
            return;
        }
        renderCheckoutSummary();
        if (checkoutModal) {
            checkoutModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    if (openCheckoutBtn) openCheckoutBtn.addEventListener('click', openCheckoutModal);

    if (closeCheckoutBtn && checkoutModal) {
        closeCheckoutBtn.addEventListener('click', () => {
            checkoutModal.classList.remove('active');
            document.body.style.overflow = '';
        });
    }

    if (checkoutForm) {
        checkoutForm.addEventListener('submit', (e) => {
            e.preventDefault();

            if (checkoutModal) checkoutModal.classList.remove('active');
            
            state.cart = [];
            updateCartUI();

            if (successModal) {
                successModal.classList.add('active');
            }
        });
    }

    if (closeSuccessBtn && successModal) {
        closeSuccessBtn.addEventListener('click', () => {
            successModal.classList.remove('active');
            document.body.style.overflow = '';
            const cartDrawer = document.getElementById('cart-drawer');
            const cartOverlay = document.getElementById('cart-overlay');
            if (cartDrawer) cartDrawer.classList.remove('open');
            if (cartOverlay) cartOverlay.classList.remove('active');
        });
    }
}

function renderCheckoutSummary() {
    const summaryContainer = document.getElementById('checkout-order-summary');
    const subtotalEl = document.getElementById('checkout-subtotal');
    const totalEl = document.getElementById('checkout-grand-total');

    if (!summaryContainer) return;

    let subtotal = 0;
    summaryContainer.innerHTML = '';

    state.cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;

        const row = document.createElement('div');
        row.className = 'checkout-summary-row';
        row.innerHTML = `
            <span>${item.quantity}x ${item.name} (${item.color})</span>
            <strong>$${itemTotal.toFixed(2)}</strong>
        `;
        summaryContainer.appendChild(row);
    });

    const discountAmount = subtotal * state.discountPercentage;
    const shipping = subtotal >= 100 ? 0 : 15.00;
    const grandTotal = subtotal - discountAmount + shipping;

    if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
    if (totalEl) totalEl.textContent = `$${grandTotal.toFixed(2)}`;
}

// --- 8. Wishlist Toggle ---
function initWishlist() {
    const wishlistBtn = document.getElementById('wishlist-toggle-btn');
    const navWishlistBadge = document.getElementById('wishlist-badge');

    if (wishlistBtn) {
        wishlistBtn.addEventListener('click', () => {
            const isSaved = wishlistBtn.classList.toggle('saved');
            if (isSaved) {
                state.wishlistCount += 1;
                showToast('Added Professional Laptop Pro 15 to Wishlist', 'success');
            } else {
                state.wishlistCount -= 1;
                showToast('Removed from Wishlist', 'info');
            }
            if (navWishlistBadge) navWishlistBadge.textContent = state.wishlistCount;
        });
    }
}

// --- 9. Toast Manager ---
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    toast.innerHTML = `<span class="toast-msg">${message}</span>`;

    container.appendChild(toast);

    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 250);
    }, 3200);
}
