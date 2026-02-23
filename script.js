function throttle(fn, delay) {
  let last = 0;
  return function(...args) {
    const now = Date.now();
    if (now - last >= delay) { last = now; fn.apply(this, args); }
  };
}
function debounce(fn, delay) {
  let timer;
  return function(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

const overlay     = document.getElementById('loading-overlay');
const progressBar = document.getElementById('progress-bar');
const hudSize     = document.getElementById('hud-size');
const hudScroll   = document.getElementById('hud-scroll');
const deviceBadge = document.getElementById('device-badge');
const bossBanner  = document.getElementById('boss-banner');
const levels      = document.querySelectorAll('.level-section');
const UNLOCK_THRESHOLD = 0.75;

// load
window.addEventListener('load', () => {
  setTimeout(() => {
    overlay.classList.add('fade-out');
    updateHUD();
    checkUnlocks();
  }, 1600);
});

//  resize (debounced) 
function updateHUD() {
  const w = window.innerWidth, h = window.innerHeight;
  hudSize.textContent = `${w} × ${h}`;
  let label, cls;
  if (w < 768)       { label = '⚔ Mobile';  cls = 'mobile'; }
  else if (w < 1024) { label = '🛡 Tablet';  cls = 'tablet'; }
  else               { label = '🏰 Desktop'; cls = 'desktop'; }
  deviceBadge.textContent = label;
  deviceBadge.className = `device-badge ${cls}`;
}
window.addEventListener('resize', debounce(updateHUD, 120));

// scroll (throttled) 
function onScroll() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docHeight > 0 ? scrollTop / docHeight : 0;

  progressBar.style.width = (pct * 100) + '%';
  hudScroll.textContent = Math.round(pct * 100) + '%';

  // boss banner
  if (pct >= 0.70) {
    if (!bossBanner.classList.contains('show')) bossBanner.classList.add('show');
  } else {
    bossBanner.classList.remove('show');
  }

  checkUnlocks();
}

function checkUnlocks() {
  const viewportBottom = window.scrollY + window.innerHeight * UNLOCK_THRESHOLD;
  levels.forEach(section => {
    if (viewportBottom >= section.getBoundingClientRect().top + window.scrollY)
      section.classList.add('unlocked');
  });
}

window.addEventListener('scroll', throttle(onScroll, 30));
document.addEventListener('touchmove', throttle(onScroll, 50), { passive: true });
updateHUD();