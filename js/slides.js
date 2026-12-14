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
        if (this.isAnimating || lightbox.classList.contains('active')) return;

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
        const effect = reduceMotion ? null : this.slides[pair + 1].dataset.transition;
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
let currentScreenshot = 0;
let lightboxOpener;

function showScreenshot(index) {
    currentScreenshot = (index + screenshots.length) % screenshots.length;
    const screenshot = screenshots[currentScreenshot];
    lightboxImg.src = screenshot.querySelector('img').src;
    lightboxImg.alt = screenshot.textContent.trim();
}

screenshots.forEach((item, index) => {
    item.addEventListener('click', () => {
        showScreenshot(index);
        lightboxOpener = item;
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
        closeBtn.focus();
    });
});

function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
    lightboxOpener.focus();
}

closeBtn.addEventListener('click', closeLightbox);
overlay.addEventListener('click', closeLightbox);

document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;

    if (e.key === 'Escape') {
        closeLightbox();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const direction = e.key === 'ArrowLeft' ? -1 : 1;
        showScreenshot(currentScreenshot + direction);
    }
});
