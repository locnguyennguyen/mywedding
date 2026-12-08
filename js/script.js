const gate = document.querySelector("#invitationGate");
const envelope = document.querySelector("#envelope");
const openInvitation = document.querySelector("#openInvitation");
const openHint = document.querySelector("#openHint");
const audio = document.querySelector("#weddingMusic");
const musicToggle = document.querySelector("#musicToggle");
const hero = document.querySelector("#home");
const swipeReminder = document.querySelector("#swipeReminder");
let swipeReminderTimer;
let swipeReminderDismissed = false;

function showSwipeReminder() {
    clearTimeout(swipeReminderTimer);
    swipeReminderTimer = setTimeout(() => {
        if (!document.body.classList.contains("locked")
            && !swipeReminderDismissed
            && hero.getBoundingClientRect().bottom > window.innerHeight * 0.65) {
            swipeReminder.classList.add("is-active");
        }
    }, 2000);
}

function hideSwipeReminder() {
    clearTimeout(swipeReminderTimer);
    swipeReminderDismissed = true;
    swipeReminder.classList.remove("is-active");
}

function setMusicState(playing) {
    if (playing) {
        musicToggle.classList.add("playing");
        musicToggle.querySelector(":scope > span:last-child").textContent = "Playing";
    } else {
        musicToggle.classList.remove("playing");
        musicToggle.querySelector(":scope > span:last-child").textContent = "Music";
    }
}

function playWeddingMusic() {
    audio.volume = 0.55;
    audio.play().then(() => setMusicState(true)).catch(() => setMusicState(false));
}

function revealInvitation() {
    if (envelope.classList.contains("open")) return;

    // Start audio inside the click event so browser autoplay policies allow it.
    playWeddingMusic();
    envelope.classList.add("open");
    setTimeout(() => {
        gate.classList.add("opened");
        document.body.classList.remove("locked");
        sessionStorage.setItem("invitationOpened", "true");
        schedulePresentationScroll();
        swipeReminderDismissed = false;
        showSwipeReminder();
    }, 1500);
}

openInvitation.addEventListener("click", revealInvitation);
openHint.addEventListener("click", revealInvitation);

if (sessionStorage.getItem("invitationOpened") === "true") {
    gate.remove();
    document.body.classList.remove("locked");
    showSwipeReminder();
}

const heroReminderObserver = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && entry.intersectionRatio > 0.65) {
        swipeReminderDismissed = false;
        showSwipeReminder();
    } else {
        swipeReminder.classList.remove("is-active");
    }
}, { threshold: [0, 0.65] });

heroReminderObserver.observe(hero);
swipeReminder.addEventListener("click", hideSwipeReminder);
["wheel", "touchstart", "keydown"].forEach((eventName) => {
    window.addEventListener(eventName, hideSwipeReminder, { passive: true });
});

const presentationStops = [
    "#intro",
    ".countdown-section",
    "#families",
    "#event",
    "#story",
    "#gallery",
    ".closing"
].map((selector) => document.querySelector(selector)).filter(Boolean);
const presentationHome = document.querySelector("#home");
const presentationGallery = document.querySelector("#gallery");
const presentationDelay = 39999;
const gallerySlideDelay = 9999;
const galleryOpenDelay = 3999;
let presentationIndex = 0;
let presentationTimer;
let galleryPresentationTimer;
let isGalleryPresentation = false;

function schedulePresentationScroll(delay = presentationDelay) {
    clearTimeout(presentationTimer);

    presentationTimer = setTimeout(() => {
        if (lightbox.open) {
            schedulePresentationScroll();
            return;
        }

        const nextSection = presentationIndex < presentationStops.length
            ? presentationStops[presentationIndex]
            : presentationHome;

        nextSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
        presentationIndex = presentationIndex < presentationStops.length
            ? presentationIndex + 1
            : 0;

        if (nextSection === presentationGallery) {
            galleryPresentationTimer = setTimeout(startGalleryPresentation, galleryOpenDelay);
        } else {
            schedulePresentationScroll();
        }
    }, delay);
}

function syncPresentationWithCurrentPosition() {
    const nextIndex = presentationStops.findIndex((section) => section.getBoundingClientRect().top > window.innerHeight * 0.35);
    presentationIndex = nextIndex === -1 ? presentationStops.length : nextIndex;
    schedulePresentationScroll();
}

["wheel", "touchstart", "keydown"].forEach((eventName) => {
    window.addEventListener(eventName, syncPresentationWithCurrentPosition, { passive: true });
});

if (sessionStorage.getItem("invitationOpened") === "true") {
    schedulePresentationScroll();
}

const weddingDate = new Date("2026-12-26T10:00:00+07:00").getTime();
const countdownParts = {
    days: document.querySelector("#days"),
    hours: document.querySelector("#hours"),
    minutes: document.querySelector("#minutes"),
    seconds: document.querySelector("#seconds")
};

function updateCountdown() {
    const distance = Math.max(0, weddingDate - Date.now());
    const values = {
        days: Math.floor(distance / 86400000),
        hours: Math.floor((distance % 86400000) / 3600000),
        minutes: Math.floor((distance % 3600000) / 60000),
        seconds: Math.floor((distance % 60000) / 1000)
    };

    Object.entries(values).forEach(([key, value]) => {
        countdownParts[key].textContent = String(value).padStart(2, "0");
    });
}

updateCountdown();
setInterval(updateCountdown, 1000);

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

const lightbox = document.querySelector("#lightbox");
const lightboxImage = document.querySelector("#lightboxImage");
const lightboxCounter = document.querySelector("#lightboxCounter");
const galleryItems = [...document.querySelectorAll(".gallery-item")];
const galleryGrid = document.querySelector(".gallery-grid");

// Xếp album dạng cột: chia ảnh vào các cột sao cho tổng chiều cao các cột gần bằng nhau nhất,
// sau đó co/giãn nhẹ chiều cao từng ảnh trong cột để đáy tất cả các cột thẳng hàng.
function galleryRatio(item) {
    const img = item.querySelector("img");
    return img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 0.7;
}

function assignGalleryColumns(heights, columns) {
    const count = heights.length;
    // Ít ảnh: thử hết mọi cách chia để chọn cách cân nhất. Nhiều ảnh: xếp ảnh cao trước vào cột thấp nhất.
    if (Math.pow(columns, count) <= 200000) {
        let best = null;
        let bestSpread = Infinity;
        const current = new Array(count).fill(0);
        const totals = new Array(columns).fill(0);
        const counts = new Array(columns).fill(0);
        const visit = (index) => {
            if (index === count) {
                if (counts.some((n) => n === 0)) return;
                const spread = Math.max(...totals) - Math.min(...totals);
                if (spread < bestSpread) {
                    bestSpread = spread;
                    best = current.slice();
                }
                return;
            }
            for (let col = 0; col < columns; col++) {
                current[index] = col;
                totals[col] += heights[index];
                counts[col]++;
                visit(index + 1);
                totals[col] -= heights[index];
                counts[col]--;
                if (index === 0) break; // cột đầu tiên luôn chứa ảnh 01, tránh thử lại các cách đối xứng
            }
        };
        visit(0);
        if (best) return best;
    }

    const totals = new Array(columns).fill(0);
    const result = new Array(count);
    heights
        .map((height, index) => ({ height, index }))
        .sort((a, b) => b.height - a.height)
        .forEach(({ height, index }) => {
            const col = totals.indexOf(Math.min(...totals));
            result[index] = col;
            totals[col] += height;
        });
    return result;
}

function layoutGallery() {
    const width = galleryGrid.clientWidth;
    if (!width || !galleryItems.length) return;

    const styles = getComputedStyle(galleryGrid);
    const gap = parseFloat(styles.getPropertyValue("--gallery-gap")) || 0;
    const columns = Math.min(galleryItems.length, parseInt(styles.getPropertyValue("--gallery-columns"), 10) || 3);
    const columnWidth = (width - gap * (columns - 1)) / columns;
    const heights = galleryItems.map((item) => columnWidth / galleryRatio(item));
    const assignment = assignGalleryColumns(heights, columns);

    const columnItems = Array.from({ length: columns }, () => []);
    assignment.forEach((col, index) => columnItems[col].push(index));

    const imageHeights = columnItems.map((indexes) => indexes.reduce((sum, i) => sum + heights[i], 0));
    const columnHeights = columnItems.map((indexes, col) => imageHeights[col] + gap * (indexes.length - 1));
    const target = columnHeights.reduce((sum, h) => sum + h, 0) / columns;

    columnItems.forEach((indexes, col) => {
        const scale = (target - gap * (indexes.length - 1)) / imageHeights[col];
        let top = 0;
        indexes.forEach((i) => {
            const height = heights[i] * scale;
            const item = galleryItems[i];
            item.style.left = `${col * (columnWidth + gap)}px`;
            item.style.top = `${top}px`;
            item.style.width = `${columnWidth}px`;
            item.style.height = `${height}px`;
            top += height + gap;
        });
    });

    galleryGrid.style.height = `${target}px`;
}
if (galleryGrid) {
    galleryItems.forEach((item) => {
        const img = item.querySelector("img");
        img.loading = "eager";
        if (!img.complete) img.addEventListener("load", layoutGallery);
    });
    new ResizeObserver(layoutGallery).observe(galleryGrid);
    layoutGallery();
}
let currentImageIndex = 0;
let touchStartX = 0;

function showGalleryImage(index) {
    currentImageIndex = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[currentImageIndex];
    lightboxImage.src = item.dataset.image;
    lightboxImage.alt = item.querySelector("img").alt;
    lightboxCounter.textContent = `${String(currentImageIndex + 1).padStart(2, "0")} / ${String(galleryItems.length).padStart(2, "0")}`;
}

function startGalleryPresentation() {
    if (!galleryItems.length) {
        schedulePresentationScroll();
        return;
    }

    isGalleryPresentation = true;
    showGalleryImage(0);
    if (!lightbox.open) lightbox.showModal();
    galleryPresentationTimer = setTimeout(showNextPresentationImage, gallerySlideDelay);
}

function showNextPresentationImage() {
    if (!isGalleryPresentation) return;

    if (currentImageIndex < galleryItems.length - 1) {
        showGalleryImage(currentImageIndex + 1);
        galleryPresentationTimer = setTimeout(showNextPresentationImage, gallerySlideDelay);
        return;
    }

    finishGalleryPresentation();
}

function finishGalleryPresentation() {
    clearTimeout(galleryPresentationTimer);
    const wasRunning = isGalleryPresentation;
    isGalleryPresentation = false;
    if (lightbox.open) lightbox.close();
    if (wasRunning) schedulePresentationScroll(galleryOpenDelay);
}

galleryItems.forEach((item, index) => {
    item.addEventListener("click", () => {
        showGalleryImage(index);
        lightbox.showModal();
    });
});

document.querySelector("#closeLightbox").addEventListener("click", () => lightbox.close());
document.querySelector("#previousImage").addEventListener("click", () => showGalleryImage(currentImageIndex - 1));
document.querySelector("#nextImage").addEventListener("click", () => showGalleryImage(currentImageIndex + 1));

lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.close();
});
lightbox.addEventListener("close", () => {
    if (isGalleryPresentation) finishGalleryPresentation();
});

lightbox.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") showGalleryImage(currentImageIndex - 1);
    if (event.key === "ArrowRight") showGalleryImage(currentImageIndex + 1);
});

lightbox.addEventListener("touchstart", (event) => {
    touchStartX = event.changedTouches[0].clientX;
}, { passive: true });

lightbox.addEventListener("touchend", (event) => {
    const distance = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(distance) < 50) return;
    showGalleryImage(currentImageIndex + (distance < 0 ? 1 : -1));
}, { passive: true });



musicToggle.addEventListener("click", () => {
    if (audio.paused) {
        playWeddingMusic();
    } else {
        audio.pause();
        setMusicState(false);
    }
});
