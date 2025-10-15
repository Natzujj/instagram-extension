function enhanceVideos() {
    const videos = document.querySelectorAll("video");

    videos.forEach(video => {
        if (video.dataset.enhanced) return;
        video.dataset.enhanced = "true";

        const controls = document.createElement("div");
        controls.style.position = "absolute";
        controls.style.bottom = "8px";
        controls.style.left = "8px";
        controls.style.right = "8px";
        controls.style.display = "flex";
        controls.style.flexDirection = "column-reverse";
        controls.style.gap = "6px";
        controls.style.zIndex = "999999";
        controls.style.background = "rgba(0,0,0,0.3)";
        controls.style.padding = "4px";
        controls.style.borderRadius = "6px";

        const sliderStyle = `
      -webkit-appearance: none;
      appearance: none;
      width: 100%;
      height: 3px;
      border-radius: 5px;
      background: rgba(255,255,255,0.3);
      outline: none;
      cursor: pointer;
    `;

        const timeSlider = document.createElement("input");
        timeSlider.type = "range";
        timeSlider.min = 0;
        timeSlider.max = video.duration || 0;
        timeSlider.step = 1;
        timeSlider.value = video.currentTime;
        timeSlider.style.cssText = sliderStyle;

        video.addEventListener("timeupdate", () => {
            timeSlider.max = video.duration;
            timeSlider.value = video.currentTime;
        });
        timeSlider.addEventListener("input", () => {
            video.currentTime = timeSlider.value;
        });

        const volumeSlider = document.createElement("input");
        volumeSlider.type = "range";
        volumeSlider.min = 0;
        volumeSlider.max = 1;
        volumeSlider.step = 0.05;
        volumeSlider.style.cssText = sliderStyle + "width: 120px;";

        const savedVolume = parseFloat(localStorage.getItem("instagramStoryVolume")) || 0.5;
        video.volume = savedVolume;
        video.muted = savedVolume === 0;
        volumeSlider.value = savedVolume;

        volumeSlider.addEventListener("input", () => {
            video.volume = volumeSlider.value;
            video.muted = video.volume === 0;
            localStorage.setItem("instagramStoryVolume", volumeSlider.value);
        });

        controls.appendChild(timeSlider);
        controls.appendChild(volumeSlider);

        video.parentElement.style.position = "relative";
        video.parentElement.appendChild(controls);

        const styleTag = document.createElement("style");
        styleTag.textContent = `
      input[type=range]::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: white;
        border: none;
      }
      input[type=range]::-moz-range-thumb {
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: white;
        border: none;
      }
    `;
        document.head.appendChild(styleTag);
    });
}

const observer = new MutationObserver(enhanceVideos);
observer.observe(document.body, { childList: true, subtree: true });

enhanceVideos();
