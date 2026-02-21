import './style.css'

const track = document.getElementById('carouselTrack');
const nameEl = document.querySelector('.product-name');
const countEl = document.querySelector('.product-count');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const carouselContainer = document.querySelector('.carousel-container');

let selectedIndex = 0;
let bags = []; // State for fetched products

// Fetch products on load
window.addEventListener('load', async () => {
    try {
        const res = await fetch('/api/products');
        if (!res.ok) throw new Error('Failed to fetch products');
        bags = await res.json();
        
        if (bags.length > 0) {
            renderCards();
            updateInfo();
        } else {
            track.innerHTML = '<div style="color: white; font-family: Montserrat;">No products available.</div>';
            nameEl.textContent = 'COMING SOON';
            countEl.textContent = '';
        }
    } catch (err) {
        console.error('Error loading products:', err);
    }
});

function renderCards() {
    track.innerHTML = '';
    bags.forEach((bag, index) => {
        const card = document.createElement('div');
        card.classList.add('card');
        card.dataset.index = index;

        const img = document.createElement('img');
        img.classList.add('bag-image');
        img.src = bag.image;
        img.alt = bag.name;
        img.loading = 'lazy';

        card.appendChild(img);

        // Click to select or navigate
        card.addEventListener('click', () => {
            if (index !== selectedIndex) {
                selectBag(index);
            } else {
                // If clicking the active card, navigate to product page
                const bag = bags[selectedIndex];
                if (bag) {
                    window.location.href = `product.html?id=${bag.id}`;
                }
            }
        });

        track.appendChild(card);
    });
    updateClasses();
}

function selectBag(index) {
    if (index < 0) index = bags.length - 1;
    if (index >= bags.length) index = 0;
    
    selectedIndex = index;
    updateClasses();
    updateInfo();
}

function updateClasses() {
    const cards = document.querySelectorAll('.card');
    cards.forEach((card) => {
        // Clear all except base class
        card.className = 'card';
        
        const i = parseInt(card.dataset.index);
        
        if (i === selectedIndex) {
            card.classList.add('active');
        } else if (i === (selectedIndex - 1 + bags.length) % bags.length) {
            card.classList.add('prev');
        } else if (i === (selectedIndex + 1) % bags.length) {
            card.classList.add('next');
        }
    });
}

function updateInfo() {
    // Update product info
    const data = bags[selectedIndex];
    nameEl.textContent = data.name;
    
    if (data.count && data.count > 0) {
        countEl.textContent = `${data.count} / ${data.total} REMAINING`;
        countEl.style.color = ''; // Reset color
    } else {
        countEl.textContent = 'OUT OF STOCK';
        countEl.style.color = '#ff5555';
    }

    nameEl.style.animation = 'none';
    nameEl.offsetHeight;
    nameEl.style.animation = 'fadeIn 0.5s forwards';
}

// Event Listeners
prevBtn.addEventListener('click', () => {
    selectBag(selectedIndex - 1);
});

nextBtn.addEventListener('click', () => {
    selectBag(selectedIndex + 1);
});

// Wheel Support
let isScrolling = false;
carouselContainer.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (isScrolling) return;

    if (e.deltaY > 0) {
        selectBag(selectedIndex + 1);
    } else {
        selectBag(selectedIndex - 1);
    }

    isScrolling = true;
    setTimeout(() => {
        isScrolling = false;
    }, 800); // Debounce
}, { passive: false });

// Initial render
renderCards();
updateInfo();
