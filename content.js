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
            transition: height 0.1s ease;
        `;

        const timeSlider = document.createElement("input");
        timeSlider.type = "range";
        timeSlider.min = 0;
        timeSlider.max = video.duration || 100;
        timeSlider.step = 0.1;
        timeSlider.value = video.currentTime;
        timeSlider.style.cssText = sliderStyle;

        const updateSliderBackground = () => {
            const value = timeSlider.value;
            const max = timeSlider.max || 100;
            const percentage = (value / max) * 100;
            timeSlider.style.background = `linear-gradient(to right, #ffffff ${percentage}%, rgba(255, 255, 255, 0.3) ${percentage}%)`;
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

        if (getComputedStyle(video.parentElement).position === "static") {
            video.parentElement.style.position = "relative";
        }
        video.parentElement.appendChild(controls);

        addVolumeControl(video);
    });

    if (!document.getElementById("insta-enhanced-style")) {
        const styleTag = document.createElement("style");
        styleTag.id = "insta-enhanced-style";
        styleTag.textContent = `
            input[type=range]::-webkit-slider-thumb {
                -webkit-appearance: none;
                appearance: none;
                width: 12px;
                height: 12px;
                border-radius: 50%;
                background: #ffffff;
                border: none;
                box-shadow: 0 1px 3px rgba(0,0,0,0.3);
                transform: scale(1);
                transition: transform 0.1s;
                cursor: pointer;
            }
            input[type=range]:hover::-webkit-slider-thumb {
                transform: scale(1.2);
            }

            .insta-vol-container {
                position: absolute;
                width: 30px;
                height: 100px;
                background: rgba(0, 0, 0, 0.8);
                border-radius: 15px;
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 10000;
                opacity: 0;
                pointer-events: none;
                transition: opacity 0.2s ease, transform 0.2s ease;
                transform: translateY(10px);
                backdrop-filter: blur(4px);
                box-shadow: 0 4px 6px rgba(0,0,0,0.3);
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
                background: rgba(255, 255, 255, 0.2);
                border-radius: 2px;
                outline: none;
                transform: rotate(-90deg);
                transform-origin: center;
                cursor: pointer;
                margin: 0;
            }
        `;
        document.head.appendChild(styleTag);
    }
}

function addVolumeControl(video) {
    let container = video.parentElement;
    let muteBtn = null;
    let attempts = 0;

    while (container && attempts < 5) {
        muteBtn = container.querySelector('button[aria-label="Alternar áudio"], button[aria-label="O áudio está silenciado"], button[aria-label="O áudio está em reprodução"]');
        if (muteBtn) break;
        container = container.parentElement;
        attempts++;
    }

    if (!muteBtn || !container) return;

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
        const val = volInput.value * 100;
        volInput.style.background = `linear-gradient(to right, #ffffff ${val}%, rgba(255, 255, 255, 0.2) ${val}%)`;
    };
    updateVolColor();

    volInput.addEventListener("input", (e) => {
        e.stopPropagation();
        video.volume = volInput.value;
        video.muted = false;
        updateVolColor();
    });

    volContainer.addEventListener("click", (e) => e.stopPropagation());
    volContainer.addEventListener("mousedown", (e) => e.stopPropagation());

    video.addEventListener("volumechange", () => {
        volInput.value = video.volume;
        updateVolColor();
    });

    volContainer.appendChild(volInput);
    
    const btnParent = muteBtn.parentElement.parentElement; 
    if (getComputedStyle(btnParent).position === "static") {
        btnParent.style.position = "relative";
    }
    btnParent.appendChild(volContainer);

    let hideTimeout;

 const showControl = () => {
        clearTimeout(hideTimeout);
        
        const btnRect = muteBtn.getBoundingClientRect();
        const parentRect = btnParent.getBoundingClientRect();
        const containerWidth = 30; 
        const btnCenterFromRight = parentRect.right - (btnRect.left + btnRect.width / 2);
        const rightPos = btnCenterFromRight - (containerWidth / 2);
        const gapFromBottom = parentRect.bottom - btnRect.top;
        const bottomPos = gapFromBottom + 8; 

        volContainer.style.right = `${rightPos}px`;
        volContainer.style.bottom = `${bottomPos}px`;
        
        volContainer.classList.add("visible");
    };

    const hideControl = () => {
        hideTimeout = setTimeout(() => {
            volContainer.classList.remove("visible");
        }, 300);
    };

    muteBtn.addEventListener("mouseenter", showControl);
    muteBtn.addEventListener("mouseleave", hideControl);
    volContainer.addEventListener("mouseenter", showControl);
    volContainer.addEventListener("mouseleave", hideControl);
}

const observer = new MutationObserver(enhanceVideos);
observer.observe(document.body, { childList: true, subtree: true });
enhanceVideos();