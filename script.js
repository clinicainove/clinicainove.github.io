const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
window.lenis = null;
if (typeof Lenis !== "undefined" && !prefersReducedMotion) {
    window.lenis = new Lenis({
        duration: 1.4,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        syncTouch: false
    });
    function lenisRaf(time) {
        window.lenis.raf(time);
        requestAnimationFrame(lenisRaf);
    }
    requestAnimationFrame(lenisRaf);
}

/* SCROLL SUAVE PARA LINKS ÂNCORA */
/* global document, window, navigator, console, confirm */
// Cacheia altura da navbar (evita reflow repetido)

let cachedWindowWidth,
    cachedNavbarHeight = null;
function getNavbarHeight() {
    if (null === cachedNavbarHeight) {
        let e = document.querySelector(".navbar");
        cachedNavbarHeight = e ? e.offsetHeight : 60;
    }
    return cachedNavbarHeight;
}
let resizeTimeout;
(window.addEventListener("resize", () => {
    (clearTimeout(resizeTimeout),
        (resizeTimeout = setTimeout(() => {
            ((cachedWindowWidth = window.innerWidth), (cachedNavbarHeight = null));
        }, 250)));
}),
    document.querySelectorAll('a[href^="#"]').forEach((e) => {
        e.addEventListener("click", function (t) {
            t.preventDefault();
            let i = e.getAttribute("href");
            if ("#" === i) return;
            let s = document.querySelector(i);
            if (s) {
                let r = getNavbarHeight(),
                    a = s.getBoundingClientRect().top + window.pageYOffset - r - 20;
                window.lenis ? window.lenis.scrollTo(a, { duration: 1.4 }) : window.scrollTo({ top: a, behavior: "smooth" });
                let o = document.querySelector(".navbar-desktop-nav");
                cachedWindowWidth < 768 && o && (o.style.display = "none");
            }
        });
    }));
const mobileMenuButton = document.querySelector(".navbar-mobile-menu-button"),
    mobileNav = document.querySelector(".navbar-desktop-nav");
mobileMenuButton &&
    mobileNav &&
    mobileMenuButton.addEventListener("click", function () {
        mobileNav.style.display = "flex" === mobileNav.style.display ? "none" : "flex";
    });

class TestimonialsCarousel {
    constructor() {
        ((this.grid = document.querySelector(".depoimentos-grid")),
            (this.cards = document.querySelectorAll(".card-testimonial")),
            (this.dotsContainer = document.querySelector(".carousel-dots")),
            (this.prevBtn = document.querySelector(".carousel-arrow-prev")),
            (this.nextBtn = document.querySelector(".carousel-arrow-next")),
            (this.isMobile = cachedWindowWidth < 768),
            (this.currentPage = 0),
            (this.cardsPerPage = this.getCardsPerPage()),
            (this.totalPages = Math.ceil(this.cards.length / this.cardsPerPage)),
            (this.cardWidth = this.cards.length > 0 ? this.cards[0].offsetWidth : 0),
            this.init());
    }
    getCardsPerPage() {
        return cachedWindowWidth >= 768 ? 2 : 1;
    }
    init() {
        if (
            (this.createDots(),
                this.updateCarousel(),
                this.addEventListeners(),
                this.isMobile && !document.querySelector(".drag-hint"))
        ) {
            let e = document.createElement("p");
            ((e.className = "drag-hint"),
                (e.innerText = "Arraste para o lado para ver mais depoimentos →"),
                this.grid.parentNode.insertBefore(e, this.dotsContainer));
        }
    }
    createDots() {
        if (!this.dotsContainer) return;
        this.dotsContainer.innerHTML = "";
        let e = this.isMobile ? this.cards.length : this.totalPages;
        for (let t = 0; t < e; t++) {
            let i = document.createElement("button");
            (i.classList.add("carousel-dot"),
                i.setAttribute("aria-label", `Ir para depoimento ${t + 1}`),
                i.addEventListener("click", () => this.goToPage(t)),
                this.dotsContainer.appendChild(i));
        }
        this.updateDots();
    }
    updateCarousel() {
        if (this.isMobile) this.syncDotsWithScroll();
        else {
            this.cards.forEach((e) => e.classList.remove("active"));
            let e = this.currentPage * this.cardsPerPage,
                t = e + this.cardsPerPage;
            for (let i = e; i < t && i < this.cards.length; i++) this.cards[i].classList.add("active");
            (this.updateDots(), this.updateArrows());
        }
    }
    updateDots() {
        if (!this.dotsContainer) return;
        let e = this.dotsContainer.querySelectorAll(".carousel-dot");
        e.forEach((e, t) => {
            e.classList.toggle("active", t === this.currentPage);
        });
    }
    updateArrows() {
        this.prevBtn &&
            this.nextBtn &&
            (this.prevBtn.classList.toggle("disabled", 0 === this.currentPage),
                this.nextBtn.classList.toggle("disabled", this.currentPage === this.totalPages - 1));
    }
    goToPage(e) {
        ((this.currentPage = e),
            this.isMobile ? this.grid.scrollTo({ left: e * this.cardWidth, behavior: "smooth" }) : this.updateCarousel());
    }
    syncDotsWithScroll() {
        if (!this.isMobile || !this.grid) return;
        let e;
        this.grid.addEventListener(
            "scroll",
            () => {
                e ||
                    (e = setTimeout(() => {
                        let t = this.grid.scrollLeft,
                            i = Math.round(t / this.cardWidth);
                        (i !== this.currentPage && ((this.currentPage = i), this.updateDots()), (e = null));
                    }, 80));
            },
            { passive: !0 },
        );
    }
    addEventListeners() {
        (this.prevBtn &&
            this.prevBtn.addEventListener("click", () => {
                this.currentPage > 0 && this.goToPage(this.currentPage - 1);
            }),
            this.nextBtn &&
            this.nextBtn.addEventListener("click", () => {
                this.currentPage < (this.isMobile ? this.cards.length - 1 : this.totalPages - 1) &&
                    this.goToPage(this.currentPage + 1);
            }));
        let e;
        window.addEventListener("resize", () => {
            (clearTimeout(e),
                (e = setTimeout(() => {
                    let e = this.isMobile;
                    this.isMobile = cachedWindowWidth < 768;
                    let t = this.getCardsPerPage();
                    (t !== this.cardsPerPage || e !== this.isMobile) &&
                        ((this.cardsPerPage = t),
                            (this.totalPages = Math.ceil(this.cards.length / this.cardsPerPage)),
                            (this.currentPage = 0),
                            (this.cardWidth = this.cards.length > 0 ? this.cards[0].offsetWidth : 0),
                            this.createDots(),
                            this.updateCarousel());
                }, 250)));
        });
    }
}

class PlanosCarousel {
    constructor() {
        this.track = document.querySelector(".planos-carousel-track");
        this.cards = this.track ? Array.from(this.track.children) : [];
        this.dotsContainer = document.querySelector(".planos-carousel-dots");
        this.currentIndex = 0;
        this.ignoreSyncUntil = 0;
        if (this.track && this.cards.length > 0) this.init();
    }
    init() {
        this.createDots();
        this.syncDotsWithScroll();
    }
    createDots() {
        if (!this.dotsContainer) return;
        this.dotsContainer.innerHTML = "";
        this.cards.forEach((_, i) => {
            const dot = document.createElement("button");
            dot.classList.add("carousel-dot");
            dot.setAttribute("aria-label", `Ir para o plano ${i + 1}`);
            dot.addEventListener("click", () => this.goToIndex(i));
            this.dotsContainer.appendChild(dot);
        });
        this.updateDots();
    }
    updateDots() {
        if (!this.dotsContainer) return;
        const dots = this.dotsContainer.querySelectorAll(".carousel-dot");
        dots.forEach((dot, i) => dot.classList.toggle("active", i === this.currentIndex));
    }
    goToIndex(i) {
        if (!this.cards[i]) return;
        this.currentIndex = i;
        this.ignoreSyncUntil = Date.now() + 450;
        this.updateDots();
        const paddingLeft = parseFloat(getComputedStyle(this.track).paddingLeft) || 0;
        const targetLeft = this.cards[i].offsetLeft - paddingLeft;
        this.track.scrollTo({ left: targetLeft, behavior: "smooth" });
    }
    syncCurrentIndexFromScroll() {
        const paddingLeft = parseFloat(getComputedStyle(this.track).paddingLeft) || 0;
        const currentPos = this.track.scrollLeft + paddingLeft;
        let closestIndex = 0;
        let minDistance = Infinity;
        this.cards.forEach((card, index) => {
            const distance = Math.abs(card.offsetLeft - currentPos);
            if (distance < minDistance) {
                minDistance = distance;
                closestIndex = index;
            }
        });
        if (closestIndex !== this.currentIndex) {
            this.currentIndex = closestIndex;
            this.updateDots();
        }
    }
    syncDotsWithScroll() {
        let debounce;
        this.track.addEventListener(
            "scroll",
            () => {
                clearTimeout(debounce);
                debounce = setTimeout(() => {
                    if (Date.now() < this.ignoreSyncUntil) return;
                    this.syncCurrentIndexFromScroll();
                }, 80);
            },
            { passive: true },
        );
    }
}

document.addEventListener("DOMContentLoaded", () => {
    ((cachedWindowWidth = window.innerWidth), new TestimonialsCarousel(), new PlanosCarousel());
});

/* ==========================================================================
   REGISTRO DO SERVICE WORKER (CORRIGIDO E BLINDADO CONTRA CACHE)
   ========================================================================== */
if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker
            // O SEGREDO: updateViaCache: 'none' força o GitHub Pages a sempre buscar o sw.js atualizado na rede
            .register("/sw.js", { updateViaCache: "none" })
            .then((reg) => {
                console.log("✅ Service Worker registrado:", reg.scope);

                // Verifica atualizações silenciosamente de tempos em tempos
                if (typeof reg.update === "function") {
                    reg.update();
                }
            })
            .catch((err) => {
                console.error("❌ Erro ao registrar Service Worker:", err);
            });
    });

    // Escuta a troca de comando. Quando o 'v7' assumir o lugar do 'v6', limpa o cache e atualiza a tela da cliente
    let isRefreshing = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (!isRefreshing) {
            isRefreshing = true;
            console.log("🔄 Nova versão do SW ativa! Recarregando a página para aplicar as alterações...");
            window.location.reload();
        }
    });
}

// Logo/nome no header: volta ao topo da página
document.querySelector(".navbar-brand")?.addEventListener("click", function (e) {
    e.preventDefault();
    window.lenis ? window.lenis.scrollTo(0, { duration: 1.4 }) : window.scrollTo({ top: 0, behavior: "smooth" });
});
