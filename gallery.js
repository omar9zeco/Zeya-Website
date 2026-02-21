import './style.css'

// --- Configuration ---
const CONFIG = {
    perspective: 1000,
    shelfWidth: 300,
    gap: 150,
    tiltStrength: 15
};

// --- State ---
let products = [];
let collections = [];
let currentView = 'collections'; // 'collections' | 'products'
let selectedCollection = null;

// --- Init ---
window.addEventListener('load', async () => {
    // Curtain Animation
    const loader = document.getElementById('curtainLoader');
    setTimeout(() => {
        if (loader) loader.classList.add('open');
        setTimeout(() => {
            if (loader) loader.style.display = 'none';
        }, 1500);
    }, 100);

    // Fetch Data
    try {
        const [prodRes, collRes] = await Promise.all([
            fetch('/api/products'),
            fetch('/api/collections')
        ]);

        if (!prodRes.ok || !collRes.ok) throw new Error('Failed to fetch data');
        
        products = await prodRes.json();
        collections = await collRes.json();
        
        renderGallery();
    } catch (err) {
        console.error('Error loading gallery:', err);
    }
});

function renderGallery() {
    const hall = document.getElementById('galleryHall');
    hall.innerHTML = ''; // Clear existing content

    // Add Back Button if in Products View
    if (currentView === 'products') {
        const backBtn = document.createElement('button');
        backBtn.className = 'btn-gold';
        backBtn.style.position = 'absolute';
        backBtn.style.top = '2rem';
        backBtn.style.left = '2rem';
        backBtn.style.zIndex = '100';
        backBtn.innerHTML = '← BACK TO COLLECTIONS';
        backBtn.onclick = () => {
            currentView = 'collections';
            selectedCollection = null;
            renderGallery();
        };
        hall.appendChild(backBtn);
        
        // Add Title for current collection
        const title = document.createElement('h2');
        title.style.position = 'absolute';
        title.style.top = '2rem';
        title.style.width = '100%';
        title.style.textAlign = 'center';
        title.style.fontFamily = "'Syncopate', sans-serif";
        title.style.color = 'var(--accent-gold)';
        title.style.pointerEvents = 'none';
        title.style.zIndex = '90';
        title.innerText = selectedCollection ? selectedCollection.name : 'COLLECTION';
        hall.appendChild(title);
    }

    // Determine items to show
    let items = [];
    if (currentView === 'collections') {
        items = collections;
    } else {
        items = products.filter(p => p.collection === selectedCollection.name);
    }

    if (items.length === 0) {
        renderEmptyState(hall);
        return;
    }

    // Reset styles for display
    hall.style.flexDirection = 'row';
    hall.style.justifyContent = 'center';
    hall.style.alignItems = 'center';
    hall.style.flexWrap = 'wrap';
    hall.style.gap = '5rem';

    items.forEach((item, index) => {
        const shelf = createShelf(item, index);
        hall.appendChild(shelf);
    });

    // Initialize Interactions
    initInteractions();
}

function renderEmptyState(container) {
    const emptyDiv = document.createElement('div');
    emptyDiv.className = 'empty-state';
    emptyDiv.innerHTML = `
        <div class="empty-icon">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" style="opacity: 0.5;">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                <line x1="12" y1="22.08" x2="12" y2="12"></line>
            </svg>
        </div>
        <h3 style="font-family: 'Syncopate', sans-serif; letter-spacing: 0.2em; margin: 1rem 0; font-size: 1.5rem;">
            ${currentView === 'collections' ? 'NO COLLECTIONS' : 'EMPTY COLLECTION'}
        </h3>
        <p style="font-family: 'Montserrat', sans-serif; opacity: 0.6; letter-spacing: 0.1em; font-size: 0.9rem;">
            ${currentView === 'collections' ? 'ARCHIVES ARE BEING PREPARED.' : 'NO ARTIFACTS FOUND IN THIS COLLECTION.'}
        </p>
    `;
    
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.justifyContent = 'center';
    container.style.alignItems = 'center';
    container.appendChild(emptyDiv);
}

function createShelf(item, index) {
    const shelf = document.createElement('div');
    shelf.className = 'gallery-shelf';
    shelf.style.animationDelay = `${index * 0.2}s`;
    
    // Determine content based on view
    const imageSrc = item.image || ''; // Fallback image could be added
    const name = item.name;
    const subtitle = currentView === 'collections' 
        ? `${products.filter(p => p.collection === item.name).length} ARTIFACTS` 
        : `$${item.price}`;

    // Create inner HTML for the shelf
    shelf.innerHTML = `
        <div class="gallery-item">
            <img src="${imageSrc}" alt="${name}" class="gallery-img">
        </div>
        <div class="gallery-info">
            <div class="gallery-name">${name}</div>
            <div class="gallery-price">${subtitle}</div>
        </div>
    `;

    // Click to navigate
    shelf.addEventListener('click', () => {
        if (currentView === 'collections') {
            // Navigate to dedicated collection page
            window.location.href = `/collection.html?id=${item.id}`;
        } else {
            window.location.href = `/product.html?id=${item.id}`;
        }
    });

    // 3D Tilt Effect on Mouse Move
    shelf.addEventListener('mousemove', (e) => {
        const rect = shelf.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Calculate percentage from center (-1 to 1)
        const xPct = (x / rect.width - 0.5) * 2;
        const yPct = (y / rect.height - 0.5) * 2;
        
        // Limit rotation to 15deg
        const rotateY = xPct * 15;
        const rotateX = -yPct * 15;
        
        shelf.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.05)`;
    });
    
    // Reset on leave
    shelf.addEventListener('mouseleave', () => {
        shelf.style.transform = `perspective(1000px) rotateX(0) rotateY(0) scale(1)`;
    });

    return shelf;
}

function initInteractions() {
    // Global Mouse Movement for Parallax (Hall effect)
    document.addEventListener('mousemove', (e) => {
        const x = (e.clientX / window.innerWidth - 0.5) * 20; // -10 to 10px
        const y = (e.clientY / window.innerHeight - 0.5) * 10; // -5 to 5px
        
        const hall = document.getElementById('galleryHall');
        // Preserve the centering transform while adding parallax
        if(hall) hall.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`;
    });
}