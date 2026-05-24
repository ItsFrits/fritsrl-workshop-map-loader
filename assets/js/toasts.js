const notifContainer = document.getElementById('notifications');
const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary-color').trim();

function createToast(type, title, message, duration = 2000) {
  const colors = {
    warning: '#c47a20',
    error: '#c42020',
    success: '#49DD7F',
    info: primaryColor,
  };

  const icons = {
    warning: 'bi bi-exclamation-triangle',
    error: 'bi bi-x-circle',
    success: 'bi bi-check-circle',
    info: 'bi bi-info-circle',
  };

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.style.setProperty('--color', colors[type]);
  toast.innerHTML = `
    <i class="${icons[type]}"></i>
    <div class="content">
      <div class="toast-title">${title}</div>
      <span class="toast-message">${message}</span>
    </div>
    <i class="bi bi-x toast-close"></i>
  `

  notifContainer.appendChild(toast);
  toast.querySelector('.toast-close').addEventListener('click', () => toast.remove());

  if (duration !== Infinity) {
    setTimeout(() => toast.remove(), duration);
  } else {
    toast.classList.add('no-timeout');
  }

  return toast;
}
