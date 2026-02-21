import './style.css'

// Check if already logged in
const token = localStorage.getItem('token');
if (token) {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user.role === 'admin') {
        window.location.href = '/admin.html';
    } else {
        window.location.href = '/profile.html';
    }
}

// Tab Switching
const tabs = document.querySelectorAll('.auth-tab');
const forms = document.querySelectorAll('.auth-form');

tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        // Remove active class from all tabs and forms
        tabs.forEach(t => t.classList.remove('active'));
        forms.forEach(f => f.classList.remove('active'));

        // Add active class to clicked tab
        tab.classList.add('active');

        // Show corresponding form
        const targetId = tab.getAttribute('data-target');
        const targetForm = document.getElementById(`${targetId}-form`);
        if (targetForm) {
            targetForm.classList.add('active');
        }
    });
});

// Auth Logic
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');

async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const btn = e.target.querySelector('button');
    const originalText = btn.textContent;

    try {
        btn.textContent = 'AUTHENTICATING...';
        btn.disabled = true;

        const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();

        if (res.ok) {
            console.log('Login successful', data);
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            
            if (data.user.role === 'admin' || data.user.email === 'admin@gmail.com') {
                console.log('Redirecting to admin dashboard');
                window.location.href = '/admin.html';
            } else {
                console.log('Redirecting to profile');
                window.location.href = '/profile.html';
            }
        } else {
            showToast(data.msg || 'Login failed', 'error');
            btn.textContent = originalText;
            btn.disabled = false;
        }
    } catch (err) {
        console.error(err);
        showToast('Server connection failed', 'error');
        btn.textContent = originalText;
        btn.disabled = false;
    }
}

async function handleSignup(e) {
    e.preventDefault();
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    const btn = e.target.querySelector('button');
    const originalText = btn.textContent;

    try {
        btn.textContent = 'CREATING ACCOUNT...';
        btn.disabled = true;

        const res = await fetch('/api/auth/signup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });

        const data = await res.json();

        if (res.ok) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            window.location.href = '/profile.html';
        } else {
            showToast(data.msg || 'Signup failed', 'error');
            btn.textContent = originalText;
            btn.disabled = false;
        }
    } catch (err) {
        console.error(err);
        showToast('Server connection failed', 'error');
        btn.textContent = originalText;
        btn.disabled = false;
    }
}

if (loginForm) loginForm.addEventListener('submit', handleLogin);
if (signupForm) signupForm.addEventListener('submit', handleSignup);
