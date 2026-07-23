let tutorialSteps = []
let tutorialCurrentStep = 0

async function initTutorial() {
  // Niet tonen als gebruiker "don't show again" heeft geklikt
  if (localStorage.getItem('tutorialDone') === 'true') return

  // Tutorial stappen laden uit JSON
  try {
    const response = await fetch('assets/tutorial.json')
    tutorialSteps = await response.json()
  } catch (e) {
    console.error('Failed to load tutorial:', e)
    return
  }

  showTutorial()
}

function showTutorial() {
  const modal = document.getElementById('tutorial-modal')
  modal.classList.add('open')
  renderTutorialStep(0)
}

function closeTutorial() {
  const modal = document.getElementById('tutorial-modal')
  modal.classList.remove('open')
}

function renderTutorialStep(index) {
  tutorialCurrentStep = index
  const step = tutorialSteps[index]
  const isLast = index === tutorialSteps.length - 1
  const isFirst = index === 0

  document.querySelector('.tutorial-title').textContent = step.title
  document.querySelector('.tutorial-description').textContent = step.description
  document.querySelector('.tutorial-image').src = step.image

  // Dots updaten
  const dotsContainer = document.querySelector('.tutorial-dots')
  dotsContainer.innerHTML = ''
  tutorialSteps.forEach((_, i) => {
    const dot = document.createElement('div')
    dot.className = 'dot' + (i === index ? ' active' : '')
    dotsContainer.appendChild(dot)
  })

  // Knoppen updaten
  const prevBtn = document.querySelector('.tutorial-prev')
  const nextBtn = document.querySelector('.tutorial-next')

  prevBtn.disabled = isFirst
  nextBtn.textContent = isLast ? 'Get started!' : 'Next'
}

// Event listeners
document.querySelector('.tutorial-next').addEventListener('click', () => {
  if (tutorialCurrentStep === tutorialSteps.length - 1) {
    closeTutorial()
  } else {
    renderTutorialStep(tutorialCurrentStep + 1)
  }
})

document.querySelector('.tutorial-prev').addEventListener('click', () => {
  if (tutorialCurrentStep > 0) {
    renderTutorialStep(tutorialCurrentStep - 1)
  }
})

document.querySelector('.tutorial-dont-show').addEventListener('click', () => {
  localStorage.setItem('tutorialDone', 'true')
  closeTutorial()
})
