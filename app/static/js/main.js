/**
 * HomeServe Main JavaScript
 * Client-side logic for form validation, notifications, animations,
 * toast messages, and the notification polling system.
 */

document.addEventListener('DOMContentLoaded', () => {
    initFormValidation();
    initScrollAnimations();
    initFlashToastAutoDismiss();
    initNotificationPolling();
    initActiveNavLinks();
});


// =====================================================
// FORM VALIDATION (Bootstrap validated forms)
// =====================================================
function initFormValidation() {
    const forms = document.querySelectorAll('.needs-validation');
    forms.forEach(form => {
        form.addEventListener('submit', event => {
            if (!form.checkValidity()) {
                event.preventDefault();
                event.stopPropagation();
            }
            form.classList.add('was-validated');
        });
    });
}


// =====================================================
// SCROLL ANIMATIONS (IntersectionObserver)
// =====================================================
function initScrollAnimations() {
    const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.card, .section-padding, .stat-card').forEach(el => {
        el.classList.add('animate-on-scroll');
        observer.observe(el);
    });
}


// =====================================================
// FLASH TOAST AUTO-DISMISS
// =====================================================
function initFlashToastAutoDismiss() {
    const toasts = document.querySelectorAll('.flash-toast');
    toasts.forEach(toast => {
        setTimeout(() => {
            const alert = bootstrap.Alert.getOrCreateInstance(toast);
            if (alert) alert.close();
        }, 5000);
    });
}


// =====================================================
// NOTIFICATION POLLING (checks every 30s)
// =====================================================
function initNotificationPolling() {
    const badge = document.getElementById('notifCount');
    if (!badge) return;

    function fetchCount() {
        fetch('/api/notifications/count')
            .then(res => res.ok ? res.json() : null)
            .then(data => {
                if (data && data.count > 0) {
                    badge.textContent = data.count;
                    badge.style.display = 'flex';
                } else {
                    badge.style.display = 'none';
                }
            })
            .catch(() => { });
    }

    // Initial check + poll every 30 seconds
    fetchCount();
    setInterval(fetchCount, 30000);
}


// =====================================================
// ACTIVE NAV LINK HIGHLIGHTING
// =====================================================
function initActiveNavLinks() {
    const current = window.location.pathname;
    document.querySelectorAll('.navbar-nav .nav-link').forEach(link => {
        if (link.getAttribute('href') === current) {
            link.classList.add('active');
        }
    });
}


// =====================================================
// TOAST NOTIFICATION SYSTEM (programmatic)
// =====================================================
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const icons = {
        success: 'fa-check-circle',
        danger: 'fa-times-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };

    const toast = document.createElement('div');
    toast.className = `alert alert-${type} alert-dismissible fade show flash-toast`;
    toast.innerHTML = `
        <i class="fas ${icons[type] || icons.info} me-2"></i>
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        const alert = bootstrap.Alert.getOrCreateInstance(toast);
        if (alert) alert.close();
    }, 5000);
}


// =====================================================
// LOADING STATE HELPERS
// =====================================================
function showLoading() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) overlay.style.display = 'flex';
}

function hideLoading() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) overlay.style.display = 'none';
}


// =====================================================
// UTILITY: FORMAT PHONE NUMBER
// =====================================================
function formatPhoneNumber(input) {
    let cleaned = input.value.replace(/\D/g, '');
    if (cleaned.length >= 10) {
        cleaned = cleaned.substring(0, 10);
        input.value = `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
    }
}


// =====================================================
// UTILITY: CSV EXPORT
// =====================================================
function exportTableToCSV(tableId, filename) {
    const table = document.getElementById(tableId);
    if (!table) return;

    let csv = [];
    const rows = table.querySelectorAll('tr');
    rows.forEach(row => {
        const cols = row.querySelectorAll('th, td');
        const rowData = [];
        cols.forEach(col => rowData.push('"' + col.innerText.replace(/"/g, '""') + '"'));
        csv.push(rowData.join(','));
    });

    const blob = new Blob([csv.join('\n')], { type: 'text/csv' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename || 'export.csv';
    link.click();
}
