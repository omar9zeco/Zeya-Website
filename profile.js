import './style.css'

// Check for Auth
const token = localStorage.getItem('token');
if (!token) {
    window.location.href = '/login.html';
}

// Fetch User Data
async function fetchUserProfile() {
    try {
        const res = await fetch('/api/auth/user', {
            headers: {
                'x-auth-token': token
            }
        });

        if (!res.ok) {
            throw new Error('Failed to fetch user');
        }

        const user = await res.json();
        
        // Redirect Admin to Dashboard
        if (user.role === 'admin') {
            window.location.href = '/admin.html';
            return;
        }

        updateUI(user);
    } catch (err) {
        console.error(err);
        // If token invalid, logout
        logout();
    }
}

function updateUI(user) {
    // Update Name
    const nameEl = document.querySelector('.profile-name');
    if (nameEl) nameEl.textContent = user.name;

    // Update Initials
    const initialsEl = document.querySelector('.avatar-initials');
    if (initialsEl) {
        const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
        initialsEl.textContent = initials;
    }

    // Update Tier
    const tierEl = document.querySelector('.profile-tier');
    if (tierEl) tierEl.textContent = user.tier === 'ADMIN' ? 'ADMINISTRATOR' : `${user.tier || 'MEMBER'} MEMBER`;

    // Update ID
    const idEl = document.querySelector('.profile-id');
    if (idEl) idEl.textContent = `ID: #${user.id.toString().padStart(4, '0')}-XQ`;
}

// Logout Function
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login.html';
}

// Event Listeners
const logoutBtn = document.querySelector('.logout');
if (logoutBtn) {
    logoutBtn.addEventListener('click', logout);
}

// Simple interaction for nav buttons (visual only for now)
const navBtns = document.querySelectorAll('.profile-nav-btn:not(.logout)');
navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        navBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    });
});

// Init
fetchUserProfile();
