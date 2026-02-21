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
let currentCollection = null;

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

    // Get Collection ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const collectionId = urlParams.get('id');

    if (!collectionId) {
        window.location.href = '/gallery.html';
        return;
    }

    // Fetch Data
    try {
        const [prodRes, collRes] = await Promise.all([
            fetch('/api/products'),
            fetch('/api/collections')
        ]);

        if (!prodRes.ok || !collRes.ok) throw new Error('Failed to fetch data');
        
        products = await prodRes.json();
        collections = await collRes.json();
        
        // Find current collection (handling string/number type mismatch)
        currentCollection = collections.find(c => c.id == collectionId);

        if (!currentCollection) {
            document.getElementById('collectionTitle').innerText = 'NOT FOUND';
            renderEmptyState(document.getElementById('galleryHall'), 'COLLECTION NOT FOUND');
            return;
        }

        // Update Header Info
        document.getElementById('collectionTitle').innerText = currentCollection.name;
        document.getElementById('collectionSubtitle').innerText = currentCollection.description || 'EXPLORE THE ARTIFACTS';

        renderGallery();
    } catch (err) {
        console.error('Error loading collection:', err);
    }
});

function renderGallery() {
    const hall = document.getElementById('galleryHall');
    hall.innerHTML = ''; // Clear existing content

    // Filter products for this collection
    const items = products.filter(p => p.collection === currentCollection.name);

    if (items.length === 0) {
        renderEmptyState(hall, 'NO ARTIFACTS FOUND IN THIS COLLECTION');
        return;
    }

    // Reset styles for display - Override 3D Hallway styles
    hall.style.position = 'relative';
    hall.style.top = 'auto';
    hall.style.left = 'auto';
    hall.style.transform = 'none';
    hall.style.width = '100%';
    hall.style.height = 'auto';
    hall.style.display = 'grid';
    hall.style.gridTemplateColumns = 'repeat(auto-fill, minmax(max(300px, 30%), 1fr))';
    hall.style.gap = '4rem 2rem';
    hall.style.marginTop = '0';
    hall.style.padding = '180px 5% 100px'; // Top padding for header/title
    hall.style.boxSizing = 'border-box';
    hall.style.maxWidth = '1600px';
    hall.style.margin = '0 auto';

    // Allow scrolling on the page
    document.querySelector('.gallery-page').style.overflowY = 'auto';
    document.querySelector('.gallery-page').style.height = '100vh'; // Ensure full height
    document.querySelector('.gallery-page').style.perspective = 'none'; // Remove 3D perspective

    // Inject styles to fix layout and remove 3D hover effects in this view
    const style = document.createElement('style');
    style.innerHTML = `
        @keyframes fadeInUp {
            from {
                opacity: 0;
                transform: translateY(30px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        .gallery-shelf {
            transform-style: flat !important; /* Disable 3D */
            margin-bottom: 0; 
            height: 450px !important; 
            min-height: auto;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: flex-start;
            position: relative;
            transition: all 0.3s ease;
            border: 1px solid rgba(255, 255, 255, 0.05);
            background: rgba(255, 255, 255, 0.02);
            padding: 2rem;
            border-radius: 8px; /* Slightly more rounded */
            opacity: 0; /* Start hidden for animation */
            animation: fadeInUp 0.8s ease forwards;
        }
        .gallery-shelf:hover {
            border-color: rgba(197, 160, 89, 0.4);
            background: rgba(255, 255, 255, 0.05);
            transform: translateY(-5px);
            box-shadow: 0 10px 30px rgba(0,0,0,0.2); /* Subtle lift shadow */
        }
        .gallery-item {
            transform-style: flat !important;
            width: 100%;
            height: 260px; /* Fixed height for image area */
            display: flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 1.5rem;
        }
        .gallery-img {
            max-width: 100%;
            max-height: 100%;
            object-fit: contain;
            filter: drop-shadow(0 10px 20px rgba(0,0,0,0.3)) !important;
            transition: transform 0.3s ease;
        }
        .gallery-shelf:hover .gallery-img {
            transform: scale(1.05) !important; 
            filter: drop-shadow(0 15px 30px rgba(0,0,0,0.4)) !important; 
        }
        .gallery-info {
            opacity: 1 !important; 
            transform: none !important;
            position: relative !important;
            bottom: auto !important;
            width: 100%;
            text-align: center;
            display: flex;
            flex-direction: column;
            gap: 0.8rem;
            margin-top: auto; /* Push to bottom */
            padding-top: 1rem;
            border-top: 1px solid rgba(255, 255, 255, 0.05); /* Separator line */
        }
        .gallery-name {
            font-family: 'Syncopate', sans-serif;
            font-size: 1rem;
            letter-spacing: 0.15em;
            color: #fff;
            margin: 0;
            text-transform: uppercase;
            line-height: 1.4;
        }
        .gallery-price {
            font-family: 'Montserrat', sans-serif;
            font-size: 0.9rem;
            color: #C5A059;
            letter-spacing: 0.05em;
            font-weight: 600;
        }

        @media (max-width: 768px) {
            #galleryHall {
                padding: 150px 1rem 50px !important;
                grid-template-columns: repeat(auto-fill, minmax(100%, 1fr)) !important;
                gap: 2rem !important;
            }
            .gallery-shelf {
                height: auto !important;
                min-height: 400px;
            }
        }
    `;
    document.head.appendChild(style);

    items.forEach((item, index) => {
        const shelf = createShelf(item, index);
        hall.appendChild(shelf);
    });

    // Interactions removed for flat layout
}

function renderEmptyState(container, message) {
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
            EMPTY COLLECTION
        </h3>
        <p style="font-family: 'Montserrat', sans-serif; opacity: 0.6; letter-spacing: 0.1em; font-size: 0.9rem;">
            ${message}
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
    
    const imageSrc = item.image || ''; 
    const name = item.name;
    const subtitle = `$${item.price}`;

    // Create inner HTML for the shelf
    const isOutOfStock = !item.count || item.count <= 0;
    
    shelf.innerHTML = `
        <div class="gallery-item" ${isOutOfStock ? 'style="opacity: 0.6;"' : ''}>
            <img src="${imageSrc}" alt="${name}" class="gallery-img" loading="lazy">
            ${isOutOfStock ? `
                <div class="out-of-stock-overlay" style="
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: rgba(0, 0, 0, 0.5);
                    color: white;
                    font-family: 'Syncopate', sans-serif;
                    font-weight: 700;
                    letter-spacing: 0.1em;
                    font-size: 1.2rem;
                    border: 1px solid rgba(255, 255, 255, 0.2);
                ">OUT OF STOCK</div>
            ` : ''}
        </div>
        <div class="gallery-info">
            <div class="gallery-name">${name}</div>
            <div class="gallery-price">${subtitle}</div>
        </div>
    `;

    // Click to navigate to product details
    shelf.addEventListener('click', () => {
        window.location.href = `/product.html?id=${item.id}`;
    });

    // Removed 3D Tilt Effect for cleaner/flatter look

    return shelf;
}

// initInteractions removed to prevent layout interference