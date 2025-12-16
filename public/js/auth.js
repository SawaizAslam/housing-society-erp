const API_URL = 'http://localhost:3000/api';

document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;
    
    const errorMessage = document.getElementById('errorMessage');
    errorMessage.style.display = 'none';
    
    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password, role })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Store token and user info
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            
            // Redirect based on role
            switch (data.user.role) {
                case 'admin':
                    window.location.href = 'admin.html';
                    break;
                case 'accountant':
                    window.location.href = 'accountant.html';
                    break;
                case 'resident':
                    window.location.href = 'resident.html';
                    break;
                default:
                    throw new Error('Invalid role');
            }
        } else {
            errorMessage.textContent = data.message || 'Login failed';
            errorMessage.style.display = 'block';
        }
    } catch (error) {
        console.error('Login error:', error);
        errorMessage.textContent = 'An error occurred. Please try again.';
        errorMessage.style.display = 'block';
    }
});

// Check if already logged in
if (localStorage.getItem('token')) {
    const user = JSON.parse(localStorage.getItem('user'));
    switch (user.role) {
        case 'admin':
            window.location.href = 'admin.html';
            break;
        case 'accountant':
            window.location.href = 'accountant.html';
            break;
        case 'resident':
            window.location.href = 'resident.html';
            break;
    }
}
