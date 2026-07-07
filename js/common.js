// Common utilities
function showSpinner() {
    const s = document.getElementById('loadingSpinner');
    if (s) s.classList.remove('d-none');
}

function hideSpinner() {
    const s = document.getElementById('loadingSpinner');
    if (s) s.classList.add('d-none');
}

function showAlert(message, type) {
    type = type || 'danger';
    let container = document.querySelector('.alert-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'alert-container';
        document.body.appendChild(container);
    }
    const alert = document.createElement('div');
    alert.className = 'alert alert-' + type + ' alert-dismissible fade show';
    alert.setAttribute('role', 'alert');
    alert.innerHTML = message + '<button type="button" class="btn-close" data-bs-dismiss="alert"></button>';
    container.appendChild(alert);
    setTimeout(function () { if (alert.parentNode) alert.remove(); }, 4000);
}

function renderNoData(containerId, message) {
    message = message || 'No data found.';
    var el = document.getElementById(containerId);
    if (el) {
        el.innerHTML = '<div class="no-data"><i class="bi bi-inbox"></i><p>' + message + '</p></div>';
    }
}

function formatDate(dateStr) {
    if (!dateStr) return '-';
    var d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
        + ' ' + d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

function setActiveNav(linkId) {
    document.querySelectorAll('.sidebar .nav-link').forEach(function (link) {
        link.classList.remove('active');
    });
    var active = document.getElementById(linkId);
    if (active) active.classList.add('active');
}

function initLayout() {
    var nameEl = document.getElementById('navUserName');
    if (nameEl) nameEl.textContent = getUserName();
    var toggle = document.getElementById('sidebarToggle');
    var sidebar = document.getElementById('sidebar');
    var overlay = document.getElementById('sidebarOverlay');
    if (toggle && sidebar) {
        toggle.addEventListener('click', function () {
            sidebar.classList.toggle('show');
            if (overlay) overlay.classList.toggle('show');
        });
    }
    if (overlay && sidebar) {
        overlay.addEventListener('click', function () {
            sidebar.classList.remove('show');
            overlay.classList.remove('show');
        });
    }
}
function confirmLogout() {  
    localStorage.clear();
    window.location.href = getBasePath() + "login.html";
}
