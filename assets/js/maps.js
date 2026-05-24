let currentMaps = []
let mapsFolder = localStorage.getItem('mapsFolder') || null
let currentSort = 'az'

function getFavourites() {
  return JSON.parse(localStorage.getItem('favourites') || '[]')
}

function toggleFavourite(map) {
  let favourites = getFavourites()
  const isFav = favourites.some(f => f.upkFile === map.upkFile)

  if (isFav) {
    favourites = favourites.filter(f => f.upkFile !== map.upkFile)
  } else {
    favourites.push({
      name: map.name,
      author: map.author,
      upkFile: map.upkFile,
      image: map.image,
      previewUrl: map.previewUrl
    })
  }

  localStorage.setItem('favourites', JSON.stringify(favourites))
  return !isFav
}

function createMapCard(map) {
  const card = document.createElement('div');
  card.className = 'map-card';
  card.draggable = true
  card.addEventListener('dragstart', (e) => {
    e.dataTransfer.setData('map-data', JSON.stringify({
      name: map.name,
      author: map.author,
      upkFile: map.upkFile,
      image: map.image,
      previewUrl: map.previewUrl
    }))
    e.dataTransfer.effectAllowed = 'copy'
    card.classList.add('dragging')
  })
  card.addEventListener('dragend', () => card.classList.remove('dragging'))
  card.dataset.mapPath = map.upkFile;
  card.dataset.mapName = map.name;

  const imageSrc = map.image
    ? `file://${map.image}`
    : map.previewUrl
      ? map.previewUrl
      : 'assets/images/placeholder.png'

  const isFav = getFavourites().some(f => f.upkFile === map.upkFile)

  card.innerHTML = `
    <div class="map-image-wrapper">
      <img src="${imageSrc}" class="map-image" draggable="false">
      <div class="map-overlay">
        <div class="load-map">
          <i class="bi bi-rocket-takeoff"></i>
          Load Map
        </div>
      </div>
      <button class="edit-button">
        <i class="bi bi-pencil"></i>
      </button>
      <button class="favourite-button">
        <i class="bi bi-star${isFav ? '-fill' : ''}"></i>
      </button>
    </div>
    <div class="card-content">
      <h3 class="map-name">${map.name}</h3>
      <div class="author">
        <i class="bi bi-person"></i>
        ${map.author}
      </div>
    </div>
  `

  card.addEventListener('click', (e) => {
    if (!e.target.closest('.favourite-button') && !e.target.closest('.edit-button')) {
      loadMap(map)
    }
  })

  card.querySelector('.favourite-button').addEventListener('click', (e) => {
    e.stopPropagation()
    const isFavNow = toggleFavourite(map)
    const icon = card.querySelector('.favourite-button i')
    icon.className = `bi bi-star${isFavNow ? '-fill' : ''}`
    renderAllMaps(currentMaps)
    const recents = JSON.parse(localStorage.getItem('recentlyPlayed') || '[]')
    renderRecentlyPlayed(recents)
  })

  return card
}

function renderAllMaps(maps) {
  const container = document.querySelector('#all-maps .map-cards')
  const countEl = document.querySelector('#all-maps .map-count')
  container.innerHTML = ''

  const favourites = getFavourites()
  const favPaths = favourites.map(f => f.upkFile)

  const sorted = [...maps].sort((a, b) => {
    if (currentSort === 'az') return a.name.localeCompare(b.name)
    return b.name.localeCompare(a.name)
  })

  const final = [
    ...sorted.filter(m => favPaths.includes(m.upkFile)),
    ...sorted.filter(m => !favPaths.includes(m.upkFile))
  ]

  final.forEach(map => container.appendChild(createMapCard(map)))
  if (countEl) countEl.textContent = `(${maps.length})`
}

async function loadMaps() {
  if (!mapsFolder) return

  const result = await window.electronAPI.getMaps(mapsFolder)
  if (!result.success) return console.error(result.error)

  currentMaps = result.maps
  renderAllMaps(currentMaps)
  loadRecentlyPlayed()

  // Start folder watcher
  await window.electronAPI.watchMapsFolder(mapsFolder)
}

// Automatisch herladen wanneer folder verandert
window.electronAPI.onMapsFolderChanged(() => {
  loadMaps()
})

async function loadMap(map) {
  if (!rlPath) {
    createToast('error', 'Rocket League not found', 'Set your installation path in Settings.')
    return
  }

  const result = await window.electronAPI.loadMap(map.upkFile, rlPath)

  if (result.success) {
    createToast('success', 'Map loaded!', `${map.name} is ready to play.`)
    addToRecentlyPlayed(map)
  } else {
    createToast('error', 'Failed to load map', result.error)
  }
}
