// script.js

// Initial Database of 5 Tracks
const playlist = [
    { title: "Midnight Drive", artist: "Retro Audio", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3", cover: "https://images.unsplash.com/photo-1465101046530-73398c7f28ca?auto=format&fit=facearea&w=400&h=400&q=80" },
    { title: "Neon Skyline", artist: "Synthwave One", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3", cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=facearea&w=400&h=400&q=80" },
    { title: "Ocean Breeze", artist: "Chillout Mix", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3", cover: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=facearea&w=400&h=400&q=80" },
    { title: "Digital Heartbeat", artist: "Electro Pulse", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3", cover: "https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?auto=format&fit=facearea&w=400&h=400&q=80" },
    { title: "Acoustic Sunset", artist: "Live Sessions", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3", cover: "https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=facearea&w=400&h=400&q=80" }
];

let currentIndex = 0;

// DOM Elements
const audio = document.getElementById('audio-player');
const playPauseBtn = document.getElementById('play-pause-btn');
const playIcon = document.getElementById('play-icon');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const muteBtn = document.getElementById('mute-btn');
const volumeSlider = document.getElementById('volume-slider');
const progressRing = document.getElementById('progress-ring');
const currentTimeDisplay = document.getElementById('current-time-display');
const totalTimeDisplay = document.getElementById('total-time-display');
const speedBtn = document.getElementById('speed-btn');
const loopBtn = document.getElementById('loop-btn');
const loopIcon = document.getElementById('loop-icon');
const localUpload = document.getElementById('local-upload');
const playlistContainer = document.getElementById('playlist-container');
const queueCount = document.getElementById('queue-count');
const skipFwdBtn = document.getElementById('skip-fwd-btn');
const skipBwdBtn = document.getElementById('skip-bwd-btn');

// Constants
const circumference = 301.59; // 2 * pi * 48

// Format time Helper
function formatTime(seconds) {
    if (isNaN(seconds)) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

// Render the right-side Queue
function renderPlaylist() {
    playlistContainer.innerHTML = '';
    playlist.forEach((track, index) => {
        const isActive = index === currentIndex;
        const containerClasses = isActive 
            ? 'flex items-center gap-4 p-2 rounded-lg bg-surface-container-low/50 border border-primary/20 group cursor-pointer transition-all'
            : 'flex items-center gap-4 p-2 rounded-lg hover:bg-surface-container-high border border-transparent group cursor-pointer transition-all';
        const textStyle = isActive ? 'text-primary' : 'text-on-surface';
        
        const item = document.createElement('div');
        item.className = containerClasses;
        item.onclick = () => { loadTrack(index); audio.play(); };
        
        item.innerHTML = `
            <div class="relative w-12 h-12 flex-shrink-0">
                <img alt="cover" class="w-full h-full object-cover rounded-md" src="${track.cover}"/>
                ${isActive ? `<div class="absolute inset-0 flex items-center justify-center bg-black/40 rounded-md"><span class="material-symbols-outlined text-primary text-sm">equalizer</span></div>` : `<span class="material-symbols-outlined absolute bottom-1 right-1 text-xs text-primary bg-background/80 rounded-full p-0.5">music_note</span>`}
            </div>
            <div class="min-w-0">
                <h4 class="text-sm font-bold ${textStyle} truncate">${track.title}</h4>
                <p class="text-xs text-on-surface-variant truncate">${track.artist}</p>
            </div>
        `;
        playlistContainer.appendChild(item);
    });
    
    // Auto Update Queue Count
    queueCount.innerText = `${playlist.length} Tracks`;
}

// Load a specific track
function loadTrack(index) {
    currentIndex = index;
    const track = playlist[currentIndex];
    
    audio.src = track.src;
    audio.load();
    
    // Update Meta UI
    document.getElementById('main-title').innerText = track.title;
    document.getElementById('main-artist').innerText = track.artist;
    const mainCover = document.getElementById('main-cover');
    mainCover.src = track.cover;
    // ...existing code...
    
    renderPlaylist();
    updatePlayState();
}

// Play / Pause Logic
function updatePlayState() {
    playIcon.innerText = audio.paused ? 'play_arrow' : 'pause';
}

playPauseBtn.addEventListener('click', () => {
    if (audio.paused) {
        audio.play();
    } else {
        audio.pause();
    }
});

audio.addEventListener('play', () => {
    updatePlayState();
    // ...existing code...
});
audio.addEventListener('pause', () => {
    updatePlayState();
    // ...existing code...
});

// Next / Previous Logic
function playNext() {
    currentIndex = (currentIndex + 1) % playlist.length;
    loadTrack(currentIndex);
    audio.play();
}

function playPrev() {
    currentIndex = (currentIndex - 1 + playlist.length) % playlist.length;
    loadTrack(currentIndex);
    audio.play();
}

nextBtn.addEventListener('click', playNext);
prevBtn.addEventListener('click', playPrev);

// Auto-play next track when ended
audio.addEventListener('ended', () => {
    if (!audio.loop) playNext();
});

// Skip Controls
skipFwdBtn.addEventListener('click', () => {
    audio.currentTime = Math.min(audio.duration, audio.currentTime + 10);
});

skipBwdBtn.addEventListener('click', () => {
    audio.currentTime = Math.max(0, audio.currentTime - 10);
});

// Progress Bar Logic (Circular SVG)
audio.addEventListener('loadedmetadata', () => {
    totalTimeDisplay.innerText = formatTime(audio.duration);
});

audio.addEventListener('timeupdate', () => {
    currentTimeDisplay.innerText = formatTime(audio.currentTime);
    if (audio.duration) {
        const percent = (audio.currentTime / audio.duration) * 100;
        const offset = circumference - (percent / 100) * circumference;
        progressRing.style.strokeDashoffset = offset;
    }
});

// Volume & Mute Controls
volumeSlider.addEventListener('input', (e) => {
    audio.volume = e.target.value;
    audio.muted = audio.volume === 0;
    updateMuteIcon();
});

function updateMuteIcon() {
    if (audio.muted || audio.volume === 0) {
        muteBtn.innerText = 'volume_off';
        muteBtn.classList.replace('text-slate-500', 'text-error');
    } else {
        muteBtn.innerText = audio.volume < 0.5 ? 'volume_down' : 'volume_up';
        muteBtn.classList.replace('text-error', 'text-slate-500');
    }
}

muteBtn.addEventListener('click', () => {
    audio.muted = !audio.muted;
    updateMuteIcon();
});

// Loop & Playback Speed Controls
loopBtn.addEventListener('click', () => {
    audio.loop = !audio.loop;
    loopIcon.classList.toggle('text-[#adc7ff]');
    loopIcon.classList.toggle('text-slate-500');
});

speedBtn.addEventListener('click', () => {
    const rates = [0.5, 1.0, 1.5, 2.0];
    let nextRate = rates[(rates.indexOf(audio.playbackRate) + 1) % rates.length];
    audio.playbackRate = nextRate;
    document.getElementById('speed-label').innerText = `${nextRate.toFixed(1)}x`;
});

// Local File Upload Functionality
localUpload.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const objectURL = URL.createObjectURL(file);
        const newTrack = {
            title: file.name.replace(/\.[^/.]+$/, ""), // Strip file extension
            artist: "Local Upload",
            src: objectURL,
            cover: "https://images.unsplash.com/photo-1519125323398-675f0ddb6308?auto=format&fit=facearea&w=400&h=400&q=80"
        };
        
        // Add to the front of the queue
        playlist.unshift(newTrack);
        loadTrack(0);
        audio.play();
    }
});

// Keyboard Controls
document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return; 
    
    switch(e.code) {
        case 'Space':
            e.preventDefault();
            playPauseBtn.click();
            break;
        case 'ArrowRight':
            skipFwdBtn.click();
            break;
        case 'ArrowLeft':
            skipBwdBtn.click();
            break;
        case 'ArrowUp':
            e.preventDefault();
            volumeSlider.value = Math.min(1, parseFloat(volumeSlider.value) + 0.1);
            audio.volume = volumeSlider.value;
            updateMuteIcon();
            break;
        case 'ArrowDown':
            e.preventDefault();
            volumeSlider.value = Math.max(0, parseFloat(volumeSlider.value) - 0.1);
            audio.volume = volumeSlider.value;
            updateMuteIcon();
            break;
    }
});

// Initialization
audio.volume = volumeSlider.value;
document.getElementById('speed-label').innerText = `${audio.playbackRate.toFixed(1)}x`;
loadTrack(0);