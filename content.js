function enhanceVideos() {
    const videos = document.querySelectorAll("video");

    videos.forEach(video => {
        if (video.dataset.enhanced) return;
        video.dataset.enhanced = "true";

        const controls = document.createElement("div");
        controls.style.position = "absolute";
        controls.style.bottom = "15px";
        controls.style.left = "10px";
        controls.style.width = "calc(100% - 60px)";
        controls.style.display = "flex";
        controls.style.alignItems = "center";
        controls.style.zIndex = "999";
        controls.style.pointerEvents = "auto";

        const sliderStyle = `
            -webkit-appearance: none;
            appearance: none;
            width: 100%;
            height: 4px;
            border-radius: 2px;
            background: rgba(255,255,255,0.3);
            outline: none;
            cursor: pointer;
        `;

        const timeSlider = document.createElement("input");
        timeSlider.type = "range";
        timeSlider.min = 0;
        timeSlider.max = video.duration || 100;
        timeSlider.step = 0.1;
        timeSlider.value = video.currentTime;
        timeSlider.style.cssText = sliderStyle;

        const updateSliderBackground = () => {
            const percentage = (timeSlider.value / timeSlider.max) * 100;
            timeSlider.style.background =
                `linear-gradient(to right, #fff ${percentage}%, rgba(255,255,255,0.3) ${percentage}%)`;
        };

        video.addEventListener("timeupdate", () => {
            if (!Number.isNaN(video.duration)) {
                timeSlider.max = video.duration;
            }
            timeSlider.value = video.currentTime;
            updateSliderBackground();
        });

        video.addEventListener("loadedmetadata", () => {
            timeSlider.max = video.duration;
            updateSliderBackground();
        });

        timeSlider.addEventListener("input", () => {
            video.currentTime = timeSlider.value;
            updateSliderBackground();
        });

        controls.appendChild(timeSlider);

        const parent = video.parentElement;
        if (getComputedStyle(parent).position === "static") {
            parent.style.position = "relative";
        }
        parent.appendChild(controls);

        addVolumeControl(video);
    });

    injectStyles();
}

/* =========================
   BOTÃO DE MUTE REAL
========================= */

function isMuteButton(button, video) {
    if (!button.querySelector("svg")) return false;

    const before = video.muted;

    button.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    const after = video.muted;

    button.dispatchEvent(new MouseEvent("click", { bubbles: true }));

    return before !== after;
}

function findMuteButton(video) {
    const root = video.closest("article") || video.parentElement;
    if (!root) return null;

    const buttons = root.querySelectorAll("button");

    for (const btn of buttons) {
        try {
            if (isMuteButton(btn, video)) {
                return btn;
            }
        } catch {}
    }

    return null;
}

function addVolumeControl(video) {
    const muteBtn = findMuteButton(video);
    if (!muteBtn) return;

    const volContainer = document.createElement("div");
    volContainer.className = "insta-vol-container";

    const volInput = document.createElement("input");
    volInput.type = "range";
    volInput.className = "insta-vol-slider";
    volInput.min = 0;
    volInput.max = 1;
    volInput.step = 0.01;
    volInput.value = video.volume;

    const updateVolColor = () => {
        const pct = volInput.value * 100;
        volInput.style.background =
            `linear-gradient(to right, #fff ${pct}%, rgba(255,255,255,0.2) ${pct}%)`;
    };

    updateVolColor();

    volInput.addEventListener("input", e => {
        e.stopPropagation();
        video.volume = volInput.value;
        video.muted = false;
        updateVolColor();
    });

    video.addEventListener("volumechange", () => {
        volInput.value = video.volume;
        updateVolColor();
    });

    volContainer.appendChild(volInput);

    const anchor = muteBtn.closest("div") || video.parentElement;
    if (getComputedStyle(anchor).position === "static") {
        anchor.style.position = "relative";
    }

    anchor.appendChild(volContainer);

    let hideTimeout;

    const show = () => {
        clearTimeout(hideTimeout);

        const btnRect = muteBtn.getBoundingClientRect();
        const parentRect = anchor.getBoundingClientRect();

        const right = parentRect.right - (btnRect.left + btnRect.width / 2) - 15;
        const bottom = parentRect.bottom - btnRect.top + 8;

        volContainer.style.right = `${right}px`;
        volContainer.style.bottom = `${bottom}px`;

        volContainer.classList.add("visible");
    };

    const hide = () => {
        hideTimeout = setTimeout(() => {
            volContainer.classList.remove("visible");
        }, 300);
    };

    muteBtn.addEventListener("mouseenter", show);
    muteBtn.addEventListener("mouseleave", hide);
    volContainer.addEventListener("mouseenter", show);
    volContainer.addEventListener("mouseleave", hide);
}

function injectStyles() {
    if (document.getElementById("insta-enhanced-style")) return;

    const style = document.createElement("style");
    style.id = "insta-enhanced-style";
    style.textContent = `
        input[type=range]::-webkit-slider-thumb {
            -webkit-appearance: none;
            width: 12px;
            height: 12px;
            border-radius: 50%;
            background: #fff;
            cursor: pointer;
        }

        .insta-vol-container {
            position: absolute;
            width: 30px;
            height: 100px;
            background: rgba(0,0,0,0.8);
            border-radius: 15px;
            display: flex;
            align-items: center;
            justify-content: center;
            opacity: 0;
            pointer-events: none;
            transition: opacity 0.2s ease, transform 0.2s ease;
            transform: translateY(10px);
            z-index: 10000;
        }

        .insta-vol-container.visible {
            opacity: 1;
            pointer-events: auto;
            transform: translateY(0);
        }

        .insta-vol-slider {
            -webkit-appearance: none;
            width: 80px;
            height: 4px;
            transform: rotate(-90deg);
            background: rgba(255,255,255,0.2);
            border-radius: 2px;
            cursor: pointer;
        }
    `;
    document.head.appendChild(style);
}

const observer = new MutationObserver(enhanceVideos);
observer.observe(document.body, { childList: true, subtree: true });

enhanceVideos();
