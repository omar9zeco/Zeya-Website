document.addEventListener('DOMContentLoaded', () => {
    const menuIcon = document.querySelector('.menu-icon');
    if (!menuIcon) return;

    // Create Menu Overlay
    const menuOverlay = document.createElement('div');
    menuOverlay.className = 'menu-overlay';
    menuOverlay.innerHTML = `
        <div class="menu-backdrop"></div>
        <nav class="menu-drawer">
            <div class="menu-links">
                <a href="/" class="menu-link" data-text="HOME">HOME</a>
                <a href="/gallery.html" class="menu-link" data-text="GALLERY">GALLERY</a>
                <a href="/collection.html" class="menu-link" data-text="COLLECTIONS">COLLECTIONS</a>
                <a href="/cart.html" class="menu-link" data-text="CART">CART</a>
                <a href="/profile.html" class="menu-link" data-text="PROFILE">PROFILE</a>
                <a href="/login.html" class="menu-link" data-text="ACCESS">ACCESS</a>
            </div>
            <div class="menu-footer">
                <span>ZEYA &copy; 2026</span>
            </div>
        </nav>
    `;
    document.body.appendChild(menuOverlay);

    const backdrop = menuOverlay.querySelector('.menu-backdrop');

    function toggleMenu() {
        const isActive = menuIcon.classList.contains('active');
        
        if (isActive) {
            // Close
            menuIcon.classList.remove('active');
            menuOverlay.classList.remove('active');
            document.body.classList.remove('menu-open');
            document.body.classList.remove('no-scroll');
        } else {
            // Open
            menuIcon.classList.add('active');
            menuOverlay.classList.add('active');
            document.body.classList.add('menu-open');
            document.body.classList.add('no-scroll');
        }
    }

    // Toggle Menu
    menuIcon.addEventListener('click', toggleMenu);
    backdrop.addEventListener('click', toggleMenu);

    // Close menu when clicking a link
    menuOverlay.querySelectorAll('.menu-link').forEach(link => {
        link.addEventListener('click', () => {
            menuIcon.classList.remove('active');
            menuOverlay.classList.remove('active');
            document.body.classList.remove('menu-open');
            document.body.classList.remove('no-scroll');
        });
    });
});
