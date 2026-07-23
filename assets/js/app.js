// Venster controls
document.querySelector('.btn-minimize').addEventListener('click', () => window.electronAPI.windowMinimize())
document.querySelector('.btn-maximize').addEventListener('click', () => window.electronAPI.windowMaximize())
document.querySelector('.btn-close').addEventListener('click', () => window.electronAPI.windowClose())

// Versie nummer
async function loadVersion() {
  const version = await window.electronAPI.getVersion()
  document.querySelector('.version').textContent = `v${version}`
}

// Scroll shadows
function initScrollShadow(wrapperId, scrollerId) {
  const wrap = document.getElementById(wrapperId)
  const scroller = document.getElementById(scrollerId)
  if (!wrap || !scroller) return

  function updateShadows() {
    const { scrollLeft, scrollWidth, clientWidth } = scroller
    wrap.classList.toggle('can-scroll-left', scrollLeft > 2)
    wrap.classList.toggle('can-scroll-right', scrollLeft < scrollWidth - clientWidth - 2)
  }

  scroller.addEventListener('scroll', updateShadows, { passive: true })
  new ResizeObserver(updateShadows).observe(scroller)
  updateShadows()
}

// Folder knop in header (open maps folder)
document.querySelector('.btn-select-folder')?.addEventListener('click', async () => {
  if (mapsFolder) {
    await window.electronAPI.openMapsFolder(mapsFolder)
  } else {
    createToast('warning', 'No maps folder set', 'Set your maps folder in Settings first.')
  }
})

// Resfresh knop in header
document.querySelector('.refresh-button').addEventListener('click', () => {
  loadMaps()
  createToast('info', 'Maps refreshed', 'Your map library has been reloaded.')
});

// Opstarten
document.addEventListener('DOMContentLoaded', () => {
  loadVersion()
  initScrollShadow('recently-played-wrap', 'recently-played-scroller')
  initRLPath()
  loadRecentlyPlayed()
  loadMaps()
  initTutorial()
})
