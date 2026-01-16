// API Base URL
const API_BASE = '../api/';

// Handle login form submission
async function handleLogin(event) {
    event.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('errorMessage');
    const btnText = document.getElementById('loginBtnText');
    const spinner = document.getElementById('loginSpinner');

    // Show loading state
    btnText.style.display = 'none';
    spinner.style.display = 'inline-block';
    errorDiv.textContent = '';

    try {
        const response = await fetch(`${API_BASE}auth.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });

        const result = await response.json();

        if (result.success) {
            // Store user info
            localStorage.setItem('admin_user', JSON.stringify(result.data));
            // Redirect to dashboard
            window.location.href = 'dashboard.html';
        } else {
            errorDiv.textContent = result.error || 'Login failed';
        }
    } catch (error) {
        errorDiv.textContent = 'Connection error. Please try again.';
        console.error('Login error:', error);
    } finally {
        // Reset button state
        btnText.style.display = 'inline';
        spinner.style.display = 'none';
    }
}
