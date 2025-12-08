function enhanceVideos() {
    const videos = document.querySelectorAll("video");

    videos.forEach(video => {
        if (video.dataset.enhanced) return;
        video.dataset.enhanced = "true";
        
        const controls = document.createElement("div");
        controls.style.position = "absolute";
        controls.style.bottom = "15px";
        controls.style.left = "10px";
        controls.style.width = "calc(100% - 50px)"; 
        controls.style.display = "flex";
        controls.style.alignItems = "center";
        controls.style.zIndex = "999"; 
        controls.style.pointerEvents = "auto"; 

        const sliderStyle = `
            -webkit-appearance: none;
            appearance: none;
            width: 100%;
            height: 4px; /* Barra fina e elegante */
            border-radius: 2px;
            background: rgba(255,255,255,0.3); /* Fundo cinza/transparente */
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

        if (!document.getElementById("insta-slider-style")) {
            const styleTag = document.createElement("style");
            styleTag.id = "insta-slider-style";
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
                }
                /* Efeito ao passar o mouse: a bolinha cresce um pouco */
                input[type=range]:hover::-webkit-slider-thumb {
                    transform: scale(1.2);
                }
                
                /* Compatibilidade Firefox */
                input[type=range]::-moz-range-thumb {
                    width: 12px;
                    height: 12px;
                    border-radius: 50%;
                    background: #ffffff;
                    border: none;
                    box-shadow: 0 1px 3px rgba(0,0,0,0.3);
                }
            `;
            document.head.appendChild(styleTag);
        }
    });
}

const observer = new MutationObserver(enhanceVideos);
observer.observe(document.body, { childList: true, subtree: true });
enhanceVideos();