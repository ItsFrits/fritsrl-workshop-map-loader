// Update available toast
window.electronAPI.onUpdateAvailable((version) => {
  createToast('info', 'Update available', `Version ${version} is being downloaded...`, Infinity);
})

// Update downloaded toast
window.electronAPI.onUpdateDownloaded(() => {
  // Verwijder vorige toast
  document.querySelectorAll('.toast').forEach(t => t.remove());

  const toast = createToast('success', 'Update ready!', 'Restart the app to apply the update.', Infinity);

  // Voeg restart knop toe aan toast
  const restartBtn = document.createElement('button');
  restartBtn.className = 'toast-restart-btn';
  restartBtn.textContent = 'Restart now';
  restartBtn.addEventListener('click', () => {
    window.electronAPI.installUpdate();
  });

  toast.querySelector('.content').appendChild(restartBtn);
})
