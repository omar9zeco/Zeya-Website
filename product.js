import './style.css'

const productImage = document.getElementById('productImage');
const productName = document.getElementById('productName');
const productPrice = document.getElementById('productPrice');
const productDesc = document.getElementById('productDesc');
const productCount = document.getElementById('productCount');
const productCollection = document.getElementById('productCollection');
const bgWatermark = document.getElementById('bgWatermark');
const gallerySidebar = document.getElementById('gallerySidebar');
const galleryThumbnailsWrapper = document.getElementById('galleryThumbnailsWrapper');
const galleryPrevBtn = document.getElementById('galleryPrevBtn');
const galleryNextBtn = document.getElementById('galleryNextBtn');

// Get ID from URL
const urlParams = new URLSearchParams(window.location.search);
const id = parseInt(urlParams.get('id'));
let currentProduct = null;

async function loadProduct() {
    if (!id) {
        showError();
        return;
    }

    try {
        const res = await fetch(`/api/products/${id}`);
        if (!res.ok) {
            showError();
            return;
        }
        const product = await res.json();
        currentProduct = product;
        renderProduct(product);
    } catch (err) {
        console.error('Error loading product:', err);
        showError();
    }
}

function renderProduct(product) {
    // Update image
    productImage.src = product.image;
    
    // Update details
    productName.textContent = product.name;
    bgWatermark.textContent = product.name.split(' ')[0]; // Use first word for watermark
    productPrice.textContent = product.price || '$4,500'; // Default price if missing
    productDesc.textContent = product.description;
    
    // Update meta
    if (product.count && product.count > 0) {
        productCount.textContent = `${product.count} / ${product.total}`;
        
        // Enable buy button
        const buyBtn = document.querySelector('.buy-btn');
        if (buyBtn) {
            buyBtn.disabled = false;
            buyBtn.querySelector('.btn-text').textContent = 'ACQUIRE NOW';
        }
    } else {
        productCount.textContent = 'SOLD OUT';
        productCount.style.color = '#ff5555';
        
        // Disable buy button
        const buyBtn = document.querySelector('.buy-btn');
        if (buyBtn) {
            buyBtn.disabled = true;
            buyBtn.querySelector('.btn-text').textContent = 'OUT OF STOCK';
        }
    }
    
    productCollection.textContent = product.collection || 'Zeya Collection';
    
    // Gallery Setup
    if (product.gallery && product.gallery.length > 0) {
        gallerySidebar.style.display = 'flex';
        galleryThumbnailsWrapper.innerHTML = ''; // Clear existing

        // Combine main image and gallery images
        // Ensure main image is first
        const allImages = [product.image, ...product.gallery];
        
        // Remove duplicates if main image is also in gallery
        const uniqueImages = [...new Set(allImages)];

        uniqueImages.forEach((imgSrc, index) => {
            const thumb = document.createElement('img');
            thumb.src = imgSrc;
            thumb.classList.add('gallery-thumbnail');
            if (index === 0) thumb.classList.add('active');
            
            thumb.addEventListener('click', () => {
                // Update main image with fade effect
                productImage.style.opacity = '0';
                
                // Remove active class from all
                document.querySelectorAll('.gallery-thumbnail').forEach(t => t.classList.remove('active'));
                thumb.classList.add('active');

                setTimeout(() => {
                    productImage.onload = () => {
                        productImage.style.opacity = '1';
                    };
                    productImage.src = imgSrc;
                }, 200);
            });
            galleryThumbnailsWrapper.appendChild(thumb);
        });

        // Scroll Buttons Logic (Remove existing listeners to avoid duplicates if re-rendered)
        const newPrevBtn = galleryPrevBtn.cloneNode(true);
        const newNextBtn = galleryNextBtn.cloneNode(true);
        galleryPrevBtn.parentNode.replaceChild(newPrevBtn, galleryPrevBtn);
        galleryNextBtn.parentNode.replaceChild(newNextBtn, galleryNextBtn);

        // Re-select buttons after replacement
        const currentPrevBtn = document.getElementById('galleryPrevBtn');
        const currentNextBtn = document.getElementById('galleryNextBtn');

        // Navigation Logic
        const updateActiveImage = (index) => {
            const thumbs = document.querySelectorAll('.gallery-thumbnail');
            if (index < 0) index = thumbs.length - 1;
            if (index >= thumbs.length) index = 0;

            const targetThumb = thumbs[index];
            targetThumb.click(); // Trigger the click event to update main image
            targetThumb.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        };

        currentPrevBtn.addEventListener('click', () => {
            const thumbs = document.querySelectorAll('.gallery-thumbnail');
            let activeIndex = -1;
            thumbs.forEach((t, i) => {
                if (t.classList.contains('active')) activeIndex = i;
            });
            updateActiveImage(activeIndex - 1);
        });

        currentNextBtn.addEventListener('click', () => {
            const thumbs = document.querySelectorAll('.gallery-thumbnail');
            let activeIndex = -1;
            thumbs.forEach((t, i) => {
                if (t.classList.contains('active')) activeIndex = i;
            });
            updateActiveImage(activeIndex + 1);
        });
    } else {
        gallerySidebar.style.display = 'none';
    }
}

function showError() {
    productName.textContent = 'Product Not Found';
    productPrice.textContent = '';
    productDesc.textContent = 'The product you are looking for does not exist.';
    const buyBtn = document.querySelector('.buy-btn');
    if (buyBtn) buyBtn.disabled = true;
}

loadProduct();

// Add to Cart Logic
document.querySelector('.buy-btn').addEventListener('click', () => {
    if (!currentProduct) return;
    
    // Check if button is disabled (out of stock)
    const buyBtn = document.querySelector('.buy-btn');
    if (buyBtn && buyBtn.disabled) return;
    const btnText = buyBtn.querySelector('.btn-text').textContent;
    if (btnText === 'OUT OF STOCK') return;

    const cartItem = {
        id: currentProduct.id,
        name: currentProduct.name,
        price: currentProduct.price || '$4,500',
        image: currentProduct.image,
        collection: currentProduct.collection
    };

    let cartKey = window.getCartKey ? window.getCartKey() : 'cart';
    let cart = JSON.parse(localStorage.getItem(cartKey)) || [];
    cart.push(cartItem);
    localStorage.setItem(cartKey, JSON.stringify(cart));
    
    if (typeof showNotification === 'function') {
        showNotification('Product added to cart');
    } else {
        alert('Product added to cart');
    }
    
    // Update badge
    if (window.updateCartBadge) window.updateCartBadge();
});
