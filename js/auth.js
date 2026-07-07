// Authentication Helpers
function isLoggedIn() {
    return !!localStorage.getItem('token');
}

function getUserRole() {
    return localStorage.getItem('role');
}

function getUserName() {
    return localStorage.getItem('fullName') || 'User';
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.clear();
        window.location.href = getBasePath() + 'login.html';
    }
}


function requireAuth(requiredRole) {
    console.log("Current Page:", window.location.pathname);
    console.log("Required Role:", requiredRole);
    console.log("Stored Role:", getUserRole());
    console.log("Token:", localStorage.getItem("token"));

    if (!isLoggedIn()) {
        console.log("❌ No token");
        window.location.href = getBasePath() + 'login.html';
        return false;
    }

    if (requiredRole && getUserRole() !== requiredRole) {
        console.log("❌ Role mismatch");
        window.location.href = getBasePath() + 'login.html';
        return false;
    }

    console.log("✅ Authentication successful");
    return true;
}
/* function requireAuth(requiredRole) {
    if (!isLoggedIn()) {
        window.location.href = getBasePath() + 'login.html';
        return false;
    }
    if (requiredRole && getUserRole() !== requiredRole) {
        window.location.href = getBasePath() + 'login.html';
        return false;
    }
    return true;
}
 */
function getBasePath() {
    const path = window.location.pathname;
    if (path.includes('/instructor/') || path.includes('/student/')) {
        return '../';
    }
    return '';
} 
