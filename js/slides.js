class SlidesPresentation {
    constructor() {
        this.slides = document.querySelectorAll('.slide');
        this.currentIndex = 0;
        this.isAnimating = false;

        this.init();
    }

    init() {
        this.showSlide(0);
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        this.triggerAnimations();
    }

    handleKeyPress(event) {
        if (this.isAnimating) return;

        if (event.key === 'ArrowDown') {
            event.preventDefault();
            this.nextSlide();
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            this.prevSlide();
        }
    }

    nextSlide() {
        if (this.currentIndex < this.slides.length - 1) {
            const previousIndex = this.currentIndex++;
            this.transition(previousIndex);
        }
    }

    prevSlide() {
        if (this.currentIndex > 0) {
            const previousIndex = this.currentIndex--;
            this.transition(previousIndex);
        }
    }

    transition(previousIndex) {
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const pair = Math.min(previousIndex, this.currentIndex);
        const effect = reduceMotion ? null : { 2: 'focus', 9: 'iris', 11: 'finale' }[pair];
        const duration = { focus: 980, iris: 1250, finale: 1480 }[effect] ?? 1000;
        const incoming = this.slides[this.currentIndex];
        const outgoing = this.slides[previousIndex];

        this.isAnimating = true;
        if (effect) {
            const direction = this.currentIndex > previousIndex ? 1 : -1;
            incoming.style.setProperty('--focus-step', direction);
            outgoing.style.setProperty('--focus-step', direction);
            incoming.dataset.slideEffect = effect;
            outgoing.dataset.slideEffect = effect;
            incoming.style.setProperty('--slide-duration', duration + 'ms');
            outgoing.style.setProperty('--slide-duration', duration + 'ms');
            incoming.classList.add('slide-focus-in');
            outgoing.classList.add('slide-focus-out');
        }
        this.showSlide(this.currentIndex);

        setTimeout(() => {
            incoming.classList.remove('slide-focus-in');
            outgoing.classList.remove('slide-focus-out');
            delete incoming.dataset.slideEffect;
            delete outgoing.dataset.slideEffect;
            this.isAnimating = false;
        }, reduceMotion ? 0 : duration);
    }

    showSlide(index) {
        this.slides.forEach(slide => slide.classList.remove('active'));
        this.slides[index].classList.add('active');
        this.triggerAnimations();
    }

    triggerAnimations() {
        const activeSlide = this.slides[this.currentIndex];
        const animatedElements = activeSlide.querySelectorAll('[class*="reveal-"]');

        animatedElements.forEach(el => el.classList.remove('active'));

        animatedElements.forEach((el) => {
            const delay = parseFloat(el.style.transitionDelay) || 0;
            setTimeout(() => {
                el.classList.add('active');
            }, delay * 1000 + 150);
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new SlidesPresentation();
    console.log('✅ Presentation loaded');
});

// LIGHTBOX
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const screenshots = document.querySelectorAll('.screenshot-compact');
const closeBtn = document.querySelector('.close-btn');
const overlay = document.querySelector('.lightbox-overlay');

screenshots.forEach(item => {
    item.addEventListener('click', () => {
        const imgSource = item.querySelector('img').src;
        lightboxImg.src = imgSource;
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    });
});

function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
}

closeBtn.addEventListener('click', closeLightbox);
overlay.addEventListener('click', closeLightbox);

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('active')) {
        closeLightbox();
    }
});

/* ===== ГАЛЕРЕЯ GRAFANA ===== */
(function () {
  let current = 0;
  const total = 4;

  function render() {
    const track = document.getElementById('grafanaTrack');
    const dots = document.querySelectorAll('.gallery-dot');
    if (!track) return;

    track.style.transform = `translateX(-${current * 100}%)`;

    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === current);
    });
  }

  window.grafanaGallery = function (dir) {
    current = (current + dir + total) % total;
    render();
  };

  window.grafanaGoTo = function (index) {
    current = index;
    render();
  };

  // Свайп на тач-устройствах
  const viewport = document.querySelector('.gallery-viewport');
  if (viewport) {
    let startX = 0;
    viewport.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; });
    viewport.addEventListener('touchend', (e) => {
      const diff = startX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) grafanaGallery(diff > 0 ? 1 : -1);
    });
  }
})();