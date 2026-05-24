function addToRecentlyPlayed(map) {
  let recents = JSON.parse(localStorage.getItem('recentlyPlayed') || '[]')
  recents = recents.filter(r => r.upkFile !== map.upkFile)
  recents.unshift({
    name: map.name,
    author: map.author,
    upkFile: map.upkFile,
    image: map.image,
    previewUrl: map.previewUrl
  })
  recents = recents.slice(0, 5)
  localStorage.setItem('recentlyPlayed', JSON.stringify(recents))
  renderRecentlyPlayed(recents)
}

function renderRecentlyPlayed(recents) {
  const container = document.getElementById('recently-played-scroller')
  const section = document.getElementById('recently-played')
  container.innerHTML = ''

  if (recents.length === 0) {
    section.style.display = 'none'
    return
  }

  section.style.display = 'block'
  recents.forEach(map => container.appendChild(createMapCard(map)))
}

function loadRecentlyPlayed() {
  const recents = JSON.parse(localStorage.getItem('recentlyPlayed') || '[]')
  renderRecentlyPlayed(recents)
}
