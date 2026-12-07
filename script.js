const carousel = document.getElementById("carousel");
const search = document.getElementById("search");
const sibori = document.getElementById("sibori");
const pickup = document.getElementById("pickup");
const MAP = document.getElementById("MAP");

const map = L.map('map').setView([33.1, 129.8], 9);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap'
}).addTo(map);

const spots = [
    {
        name: "ハウステンボス",
        lat: 33.0876,
        lng: 129.789
    },
    {
        name: "稲佐山",
        lat: 32.753,
        lng: 129.85
    },
    {
        name: "グラバー園",
        lat: 32.734,
        lng: 129.87
    },
    {
        name: "九十九島",
        lat: 33.16,
        lng: 129.68
    }
];

spots.forEach(spot => {
    L.marker([spot.lat, spot.lng])
        .addTo(map)
        .bindPopup(
            '<b>${spot.name}</b><br>おすすめ観光スポット！'
        );
});
class Carousel extends HTMLElement {
  constructor() {
    super();
    this.currentIndex = 0;
    this.autoPlayTimer = null;
    this.transitionTimer = null;
    this.hasRendered = false;
  }

  connectedCallback() {
    this.slides = [...this.querySelectorAll("[data-js-slide]")];
    this.mainImages = this.querySelector("[data-js-main-images]");
    this.mainPanel = this.querySelector("[data-js-main-panel]");
    this.mainLink = this.querySelector("[data-js-main-link]");
    this.mainLabel = this.querySelector("[data-js-main-label]");
    this.mainBg = this.querySelector("[data-js-main-bg]");
    this.nextImageContainer = this.querySelector("[data-js-next-image-container]");
    this.nextBg = this.querySelector("[data-js-next-bg]");
    this.currentNumber = this.querySelector("[data-js-current-number]");
    this.currentSlide = this.querySelector("[data-js-current-slide]");
    this.tabs = [...this.querySelectorAll("[role='tab']")];

    this.querySelector("[data-js-next-button]")?.addEventListener("click", () => this.goTo(this.currentIndex + 1));
    this.querySelector("[data-js-image-next-button]")?.addEventListener("click", () => this.goTo(this.currentIndex + 1));
    this.querySelector("[data-js-image-prev-button]")?.addEventListener("click", () => this.goTo(this.currentIndex - 1));
    this.querySelector("[data-js-next-slide-button]")?.addEventListener("click", () => this.goTo(this.currentIndex + 1));
    this.tabs.forEach((tab, index) => tab.addEventListener("click", () => this.goTo(index)));
    this.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") this.goTo(this.currentIndex - 1);
      if (event.key === "ArrowRight") this.goTo(this.currentIndex + 1);
    });

    this.addEventListener("mouseenter", () => this.stopAutoPlay());
    this.addEventListener("mouseleave", () => this.startAutoPlay());
    this.addEventListener("focusin", () => this.stopAutoPlay());
    this.addEventListener("focusout", () => this.startAutoPlay());

    this.goTo(0);
    this.startAutoPlay();
  }

  disconnectedCallback() {
    this.stopAutoPlay();
    clearTimeout(this.transitionTimer);
  }

  startAutoPlay() {
    if (this.autoPlayTimer || this.slides?.length < 2) return;
    this.autoPlayTimer = setInterval(() => this.goTo(this.currentIndex + 1), 8000);
  }

  stopAutoPlay() {
    if (!this.autoPlayTimer) return;
    clearInterval(this.autoPlayTimer);
    this.autoPlayTimer = null;
  }

  goTo(index) {
    if (!this.slides.length) return;
    this.currentIndex = (index + this.slides.length) % this.slides.length;
    if (this.hasRendered) {
      this.mainPanel.classList.add("is-changing");
      clearTimeout(this.transitionTimer);
      this.transitionTimer = setTimeout(() => {
        this.renderCurrentSlide();
        this.mainPanel.classList.remove("is-changing");
      }, 180);
      return;
    }
    this.renderCurrentSlide();
    this.hasRendered = true;
  }

  renderCurrentSlide() {
    const nextIndex = (this.currentIndex + 1) % this.slides.length;
    const current = this.slides[this.currentIndex];
    const next = this.slides[nextIndex];

    this.replaceImage(this.mainImages, current, true);
    this.replaceImage(this.mainBg, current, false);
    this.replaceImage(this.nextImageContainer, next, false);
    this.replaceImage(this.nextBg, next, false);

    const link = current.querySelector("a");
    this.mainLink.href = link?.href || "#";
    this.mainLabel.textContent = `スライド${this.currentIndex + 1}`;
    this.currentNumber.textContent = this.currentIndex + 1;
    if (this.currentSlide) this.currentSlide.textContent = `${this.currentIndex + 1} / ${this.slides.length}`;
    this.tabs.forEach((tab, tabIndex) => {
      tab.setAttribute("aria-selected", String(tabIndex === this.currentIndex));
      tab.tabIndex = tabIndex === this.currentIndex ? 0 : -1;
    });
  }

  replaceImage(container, slide, keepAlt) {
    if (!container) return;
    const source = slide.querySelector("img");
    if (!source) return;
    const image = source.cloneNode(true);
    if (!keepAlt) image.alt = "";
    container.replaceChildren(image);
  }
}

class CarouselStepNav extends HTMLElement {}

customElements.define("dads-carousel", Carousel);
customElements.define("dads-carousel-step-nav", CarouselStepNav);

const tags = document.querySelectorAll(".filter-tag");
const resetButton = document.querySelector(".reset-tag");

tags.forEach((tag) => {
  tag.addEventListener("click", () => {
    const selected = tag.classList.toggle("is-selected");
    tag.setAttribute("aria-pressed", selected);
  });
});

resetButton.addEventListener("click", () => {
  tags.forEach((tag) => {
    tag.classList.remove("is-selected");
    tag.setAttribute("aria-pressed", "false");
  });
});
