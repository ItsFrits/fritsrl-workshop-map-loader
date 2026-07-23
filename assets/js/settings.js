let rlPath = localStorage.getItem('rlPath') || null
let rlNotFoundToast = null

async function initRLPath() {
  if (rlPath) return

  const result = await window.electronAPI.detectRLPath()
  if (result.success) {
    rlPath = result.path;
    localStorage.setItem('rlPath', rlPath);

    // Automatisch maps folder detecteren als die nog niet ingesteld is
    if (!mapsFolder) {
      const mapsResult = await window.electronAPI.detectMapsFolder(rlPath);

      if (mapsResult.success) {
        mapsFolder = mapsResult.path;
        localStorage.setItem('mapsFolder', mapsFolder);
        createToast('success', 'Maps folder found!', `BakkesMod mods folder detected at: ${mapsFolder}`);
        loadMaps();
      }
    }
  } else {
    showRLNotFoundToast();
  }
}

function showRLNotFoundToast() {
  if (rlNotFoundToast) return
  rlNotFoundToast = createToast(
    'warning',
    'Rocket League not found',
    'Set the installation path manually via Settings.',
    Infinity
  )
}

const settingsModal = document.getElementById('settings-modal')
const mapsFolderValue = document.getElementById('maps-folder-value')
const rlPathValue = document.getElementById('rl-path-value')

function openSettingsModal() {
  mapsFolderValue.textContent = mapsFolder || 'Not set'
  rlPathValue.textContent = rlPath || 'Not set'
  settingsModal.classList.add('open')
}

function closeSettingsModal() {
  settingsModal.classList.remove('open')
}

document.querySelector('.settings-button').addEventListener('click', openSettingsModal)
document.querySelector('.modal-close').addEventListener('click', closeSettingsModal)
settingsModal.addEventListener('click', (e) => {
  if (e.target === settingsModal) closeSettingsModal()
})

document.getElementById('btn-select-maps-folder').addEventListener('click', async () => {
  const folder = await window.electronAPI.selectFolder()
  if (folder) {
    const oldFolder = mapsFolder

    mapsFolder = folder
    localStorage.setItem('mapsFolder', folder)
    mapsFolderValue.textContent = folder

    // Wis recents en favourites als de folder verandert
    if (oldFolder && oldFolder !== folder) {
      localStorage.removeItem('recentlyPlayed')
      localStorage.removeItem('favourites')
      localStorage.removeItem('cycleQueue')
      renderRecentlyPlayed([])
      createToast('info', 'Library cleared', 'Recently played, favourites and queue have been reset because the maps folder changed.')
    }

    loadMaps()
    createToast('success', 'Maps folder set!', folder)
  }
})

document.getElementById('btn-select-rl-path').addEventListener('click', async () => {
  const result = await window.electronAPI.selectRLPath()
  if (result?.success) {
    rlPath = result.path
    localStorage.setItem('rlPath', rlPath)
    rlPathValue.textContent = rlPath

    if (rlNotFoundToast) {
      rlNotFoundToast.remove()
      rlNotFoundToast = null
    }

    createToast('success', 'Rocket League found!', result.path)
  } else if (result?.error) {
    createToast('error', 'Invalid path', result.error)
  }
})

//* Auto-cycle shuffle mode
document.querySelectorAll('#shuffle-mode .toggle-option').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#shuffle-mode .toggle-option').forEach(b => b.classList.remove('active'))
    btn.classList.add('active')
    localStorage.setItem('shuffleMode', btn.dataset.value)
  })
})

const savedShuffleMode = localStorage.getItem('shuffleMode') || 'all'
document.querySelector(`#shuffle-mode [data-value="${savedShuffleMode}"]`)?.classList.add('active')

//* Show tutorial button
document.getElementById('btn-show-tutorial').addEventListener('click', () => {
  closeSettingsModal()
  showTutorial()
})
