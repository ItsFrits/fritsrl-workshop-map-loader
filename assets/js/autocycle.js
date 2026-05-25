let cycleQueue = [];
let cycleActive = false;
let cycleCurrentIndex = 0;
let draggedQueueIndex = null;

// Queue opslaan en laden
function saveCycleQueue() {
  localStorage.setItem('cycleQueue', JSON.stringify(cycleQueue));
}

function loadCycleQueue() {
  cycleQueue = JSON.parse(localStorage.getItem('cycleQueue') || '[]');
  renderQueue();
}

// Queue renderen
function renderQueue() {
  const container = document.querySelector('.map-queue')
  const activeIndicator = document.querySelector('.active-indicator')
  const startBtn = document.querySelector('.next-map-button')

  container.innerHTML = ''

  if (cycleQueue.length === 0) {
    container.innerHTML = '<p class="queue-empty">Drag maps here to add them to the queue.</p>'
  } else {
    cycleQueue.forEach((map, index) => {
      const item = document.createElement('div')
      item.className = 'map' + (cycleActive && index === cycleCurrentIndex ? ' active' : '')
      item.draggable = true
      item.dataset.index = index

      let status = 'In queue'
      if (cycleActive) {
        if (index === cycleCurrentIndex) status = 'Playing now'
        else if (index === cycleCurrentIndex + 1) status = 'Up next'
        else if (index < cycleCurrentIndex) status = 'Played'
      }

      const imageSrc = map.image
        ? `file://${map.image}`
        : map.previewUrl
          ? map.previewUrl
          : 'assets/images/placeholder.png'

      item.innerHTML = `
        <div class="map-image">
          <img src="${imageSrc}" draggable="false">
        </div>
        <div class="text">
          <div class="queue-status">${status}</div>
          <div class="map-name">${map.name}</div>
        </div>
        <i class="bi bi-grip-vertical drag-handle"></i>
        <button class="remove-from-queue" title="Remove from queue">
          <i class="bi bi-x"></i>
        </button>
      `

      // Verwijderen uit queue
      item.querySelector('.remove-from-queue').addEventListener('click', (e) => {
        e.stopPropagation()
        cycleQueue.splice(index, 1)
        if (cycleCurrentIndex >= cycleQueue.length) cycleCurrentIndex = 0
        saveCycleQueue()
        renderQueue()
      })

      // Drag start voor reorderen
      item.addEventListener('dragstart', (e) => {
        draggedQueueIndex = index
        e.dataTransfer.setData('queue-index', index)
        e.dataTransfer.effectAllowed = 'move'
        setTimeout(() => item.classList.add('dragging'), 0)
      })

      item.addEventListener('dragend', () => {
        draggedQueueIndex = null
        document.querySelectorAll('.map.drag-over').forEach(el => el.classList.remove('drag-over'))
        item.classList.remove('dragging')
      })

      // Drag over op item voor visuele feedback
      item.addEventListener('dragover', (e) => {
        e.preventDefault()
        e.stopPropagation()

        // Alleen feedback tonen bij reorderen, niet bij droppen vanuit grid
        if (draggedQueueIndex === null) return

        document.querySelectorAll('.map.drag-over').forEach(el => el.classList.remove('drag-over'))
        if (draggedQueueIndex !== index) {
          item.classList.add('drag-over')
        }
      })

      item.addEventListener('dragleave', (e) => {
        // Alleen verwijderen als we echt het item verlaten
        if (!item.contains(e.relatedTarget)) {
          item.classList.remove('drag-over')
        }
      })

      // Drop op item voor reorderen
      item.addEventListener('drop', (e) => {
        e.preventDefault()
        e.stopPropagation()
        item.classList.remove('drag-over')

        const fromIndex = draggedQueueIndex
        if (fromIndex === null || fromIndex === index) return

        const moved = cycleQueue.splice(fromIndex, 1)[0]
        cycleQueue.splice(index, 0, moved)

        // Huidige index bijhouden
        if (cycleActive) {
          if (fromIndex === cycleCurrentIndex) {
            cycleCurrentIndex = index
          } else if (fromIndex < cycleCurrentIndex && index >= cycleCurrentIndex) {
            cycleCurrentIndex--
          } else if (fromIndex > cycleCurrentIndex && index <= cycleCurrentIndex) {
            cycleCurrentIndex++
          }
        }

        saveCycleQueue()
        renderQueue()
      })

      container.appendChild(item)
    })
  }

  // Active indicator
  activeIndicator.style.display = cycleActive ? 'block' : 'none'
  if (cycleActive) {
    activeIndicator.style.animation = 'pulse 2s ease-in-out infinite'
  }

  // Start/Next map knop
  startBtn.innerHTML = cycleActive
    ? '<i class="bi bi-skip-end"></i> Next Map'
    : '<i class="bi bi-play-fill"></i> Start'
}

// Drop zone op de container — alleen voor maps vanuit het grid
const mapQueue = document.querySelector('.map-queue')
let activeDragToast = null

mapQueue.addEventListener('dragenter', (e) => {
  e.preventDefault()

  if (cycleActive && e.dataTransfer.types.includes('map-data') && !activeDragToast) {
    activeDragToast = createToast('warning', 'Auto-Cycle is active', 'Stop Auto-Cycle before adding maps to the queue.')
    setTimeout(() => activeDragToast = null, 2000)
  }
})

mapQueue.addEventListener('dragover', (e) => {
  e.preventDefault()

  if (cycleActive) {
    e.dataTransfer.dropEffect = 'none'
    return
  }

  if (draggedQueueIndex === null) {
    mapQueue.classList.add('drag-over')
  }
})

mapQueue.addEventListener('dragleave', (e) => {
  if (!mapQueue.contains(e.relatedTarget)) {
    mapQueue.classList.remove('drag-over')
  }
})

mapQueue.addEventListener('drop', (e) => {
  e.preventDefault()
  mapQueue.classList.remove('drag-over')

  if (cycleActive) return // Wordt al geblokkeerd door dragover

  const mapData = e.dataTransfer.getData('map-data')
  if (!mapData) return

  const map = JSON.parse(mapData)

  if (cycleQueue.length >= 5) {
    createToast('warning', 'Queue is full', 'You can add a maximum of 5 maps to the queue.')
    return
  }

  if (cycleQueue.some(m => m.upkFile === map.upkFile)) {
    createToast('info', 'Already in queue', `${map.name} is already in the queue.`)
    return
  }

  cycleQueue.push(map)
  saveCycleQueue()
  renderQueue()
  createToast('success', 'Added to queue', `${map.name} added to Auto-Cycle queue.`)
})

// Start / Next map knop
document.querySelector('.next-map-button').addEventListener('click', async () => {
  if (cycleQueue.length === 0) {
    createToast('warning', 'Queue is empty', 'Drag maps into the queue to start Auto-Cycle.')
    return
  }

  if (!cycleActive) {
    cycleActive = true
    cycleCurrentIndex = 0
  } else {
    cycleCurrentIndex++
    if (cycleCurrentIndex >= cycleQueue.length) {
      cycleCurrentIndex = 0
    }
  }

  const map = cycleQueue[cycleCurrentIndex]
  await loadMap(map)
  renderQueue()
})

// Stop knop
document.querySelector('.stop-button').addEventListener('click', () => {
  cycleActive = false
  cycleCurrentIndex = 0
  renderQueue()
  createToast('info', 'Auto-Cycle stopped', 'The queue has been reset.')
})

// Shuffle knop
document.querySelector('.shuffle-button').addEventListener('click', () => {
  if (cycleQueue.length === 0) return

  const shuffleMode = localStorage.getItem('shuffleMode') || 'all'

  if (!cycleActive) {
    // Auto-cycle niet actief, shuffle gewoon alles
    for (let i = cycleQueue.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cycleQueue[i], cycleQueue[j]] = [cycleQueue[j], cycleQueue[i]]
    }
  } else if (shuffleMode === 'all') {
    // Hele queue shufflen, huidige map bovenaan houden
    const currentMap = cycleQueue[cycleCurrentIndex]
    const rest = cycleQueue.filter((_, i) => i !== cycleCurrentIndex)

    for (let i = rest.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [rest[i], rest[j]] = [rest[j], rest[i]]
    }

    cycleQueue = [currentMap, ...rest]
    cycleCurrentIndex = 0
  } else {
    // Alleen unplayed maps shufflen
    const played = cycleQueue.slice(0, cycleCurrentIndex + 1)
    const unplayed = cycleQueue.slice(cycleCurrentIndex + 1)

    for (let i = unplayed.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [unplayed[i], unplayed[j]] = [unplayed[j], unplayed[i]]
    }

    cycleQueue = [...played, ...unplayed]
  }

  saveCycleQueue()
  renderQueue()
  createToast('info', 'Queue shuffled', 'The Auto-Cycle queue has been shuffled.')
})

loadCycleQueue()
