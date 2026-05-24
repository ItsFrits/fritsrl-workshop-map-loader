document.getElementById('search-input').addEventListener('input', (e) => {
  const query = e.target.value.toLowerCase().trim()
  const filtered = currentMaps.filter(map =>
    map.name.toLowerCase().includes(query) ||
    map.author.toLowerCase().includes(query)
  )
  renderAllMaps(filtered)
})

function toggleDropdown(dropdown) {
  const isOpen = dropdown.classList.contains('open')
  document.querySelectorAll('.dropdown').forEach(d => d.classList.remove('open'))
  if (!isOpen) dropdown.classList.add('open')
}

document.addEventListener('click', (e) => {
  if (!e.target.closest('.dropdown-wrap')) {
    document.querySelectorAll('.dropdown').forEach(d => d.classList.remove('open'))
  }
})

document.querySelector('.filter-button').addEventListener('click', (e) => {
  e.stopPropagation()
  toggleDropdown(document.getElementById('filter-dropdown'))
})

document.querySelector('.sort-button').addEventListener('click', (e) => {
  e.stopPropagation()
  toggleDropdown(document.getElementById('sort-dropdown'))
})

document.querySelectorAll('#sort-dropdown .dropdown-option').forEach(btn => {
  btn.addEventListener('click', () => {
    currentSort = btn.dataset.sort
    document.querySelectorAll('#sort-dropdown .dropdown-option').forEach(b => b.classList.remove('active'))
    btn.classList.add('active')
    const sortIcon = document.querySelector('.sort-button i')
    sortIcon.className = currentSort === 'az' ? 'bi bi-sort-alpha-down' : 'bi bi-sort-alpha-up'
    document.querySelectorAll('.dropdown').forEach(d => d.classList.remove('open'))
    renderAllMaps(currentMaps)
  })
})
