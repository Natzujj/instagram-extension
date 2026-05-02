(function () {

    function injectStyles() {
        if (document.getElementById("insta-enhanced-style")) return;
        const style = document.createElement("style");
        style.id = "insta-enhanced-style";
        style.textContent = `
            .insta-enhanced-ui {
                position: absolute;
                bottom: 0;
                left: 0;
                width: 100%;
                height: 60px;
                background: linear-gradient(transparent, rgba(0,0,0,0.7));
                display: flex;
                flex-direction: column;
                justify-content: flex-end;
                padding: 10px;
                box-sizing: border-box;
                opacity: 0;
                transition: opacity 0.3s ease;
                z-index: 9999;
                pointer-events: none;
            }

            div[role="button"]:hover > .insta-enhanced-ui,
            article:hover .insta-enhanced-ui,
            .insta-enhanced-ui:hover {
                opacity: 1;
            }

            .timeline-container {
                width: 100%;
                display: flex;
                align-items: center;
                margin-bottom: 5px;
                pointer-events: auto;
            }

            .insta-slider {
                -webkit-appearance: none;
                width: 100%;
                height: 4px;
                border-radius: 2px;
                background: rgba(255,255,255,0.3);
                cursor: pointer;
            }

            .insta-slider::-webkit-slider-thumb {
                -webkit-appearance: none;
                width: 10px;
                height: 10px;
                border-radius: 50%;
                background: #FF3040;
            }

            .controls-row {
                display: flex;
                align-items: center;
                gap: 10px;
                pointer-events: auto;
            }

            .volume-module {
                display: flex;
                align-items: center;
                background: rgba(0, 0, 0, 0.4);
                backdrop-filter: blur(5px);
                padding: 3px 8px;
                border-radius: 12px;
            }

            .vol-icon {
                color: white;
                font-size: 9px;
                margin-right: 5px;
                font-family: sans-serif;
                font-weight: bold;
            }

            .insta-vol-slider {
                -webkit-appearance: none;
                width: 45px;
                height: 3px;
                background: rgba(255,255,255,0.3);
                border-radius: 2px;
                cursor: pointer;
            }
        `;
        document.head.appendChild(style);
    }

    function blockAllEvents(element) {
        ["pointerdown", "mousedown"].forEach(eventType => {
            element.addEventListener(eventType, (e) => {
                e.stopImmediatePropagation();
                e.stopPropagation();
            }, true);
        });

        element.addEventListener("click", (e) => {
            e.stopImmediatePropagation();
            e.stopPropagation();
            e.preventDefault();
        }, true);
    }

    function interceptNavigation() {
        if (window.__instaNavBlocked) return;
        window.__instaNavBlocked = true;

        const originalPushState = history.pushState.bind(history);
        history.pushState = function (state, title, url) {
            if (url && typeof url === "string" && url.includes("/reels/") && window.__blockNextReelNav) {
                window.__blockNextReelNav = false;
                return;
            }
            return originalPushState(state, title, url);
        };
    }

    function handleVideoClick(e) {
        if (e.target.closest('.insta-enhanced-ui')) return;

        e.stopImmediatePropagation();
        e.preventDefault();

        window.__blockNextReelNav = true;
        setTimeout(() => { window.__blockNextReelNav = false; }, 300);

        const video = e.currentTarget.querySelector('video');
        if (video) {
            if (video.paused) {
                video.play().catch(() => { });
            } else {
                video.pause();
            }
        }
    }

    function createUI(video) {
        if (video.dataset.enhanced) return;

        const container = video.closest('div[role="button"]') ||
            video.closest('.x1qjc9v5') ||
            video.parentElement;

        if (!container || container.querySelector('.insta-enhanced-ui')) return;

        video.dataset.enhanced = "true";
        container.style.position = "relative";

        blockAllEvents(container);
        container.addEventListener('click', handleVideoClick, true);

        const ui = document.createElement("div");
        ui.className = "insta-enhanced-ui";
        blockAllEvents(ui);

        const timelineScroll = document.createElement("div");
        timelineScroll.className = "timeline-container";

        const timeSlider = document.createElement("input");
        timeSlider.type = "range";
        timeSlider.className = "insta-slider";
        timeSlider.step = "0.01";
        timeSlider.value = "0";
        blockAllEvents(timeSlider);

        const updateProgress = () => {
            if (!video.duration || isNaN(video.duration)) return;
            const pct = (video.currentTime / video.duration) * 100;
            timeSlider.max = video.duration;
            timeSlider.value = video.currentTime;
            timeSlider.style.background = `linear-gradient(to right, #FF3040 ${pct}%, rgba(255,255,255,0.3) ${pct}%)`;
        };

        const row = document.createElement("div");
        row.className = "controls-row";

        const volModule = document.createElement("div");
        volModule.className = "volume-module";

        const volIcon = document.createElement("span");
        volIcon.className = "vol-icon";
        volIcon.innerText = "VOL";

        const volSlider = document.createElement("input");
        volSlider.type = "range";
        volSlider.className = "insta-vol-slider";
        volSlider.min = "0";
        volSlider.max = "1";
        volSlider.step = "0.05";
        volSlider.value = video.volume;
        blockAllEvents(volSlider);

        const updateVolStyle = () => {
            const pct = volSlider.value * 100;
            volSlider.style.background = `linear-gradient(to right, #fff ${pct}%, rgba(255,255,255,0.2) ${pct}%)`;
        };

        volSlider.addEventListener("input", (e) => {
            e.stopPropagation();
            video.volume = parseFloat(volSlider.value);
            video.muted = video.volume === 0;
            updateVolStyle();
        });

        timeSlider.addEventListener("input", (e) => {
            e.stopPropagation();
            video.currentTime = timeSlider.value;
        });

        video.addEventListener("timeupdate", updateProgress);
        video.addEventListener("loadedmetadata", updateProgress);

        volModule.append(volIcon, volSlider);
        row.append(volModule);
        timelineScroll.append(timeSlider);
        ui.append(timelineScroll, row);

        container.appendChild(ui);
        updateVolStyle();
    }

    function scan() {
        injectStyles();
        interceptNavigation();
        document.querySelectorAll("video").forEach(createUI);
    }

    const observer = new MutationObserver(scan);
    observer.observe(document.body, { childList: true, subtree: true });

    scan();

})();