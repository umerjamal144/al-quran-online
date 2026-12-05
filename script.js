// DOM Elements
const landingPage = document.getElementById('landing-page');
const surahView = document.getElementById('surah-view');
const surahsGrid = document.getElementById('surahs-grid');
const surahsLoading = document.getElementById('surahs-loading');
const backButton = document.getElementById('back-button');
const searchInput = document.getElementById('search-input');
const homeSearchInput = document.getElementById('home-search-input');
const reciterSelect = document.getElementById('reciter-select');
const playPauseButton = document.getElementById('play-pause');
const audioPlayPauseButton = document.getElementById('audio-play-pause');
const prevAyahButton = document.getElementById('prev-ayah');
const nextAyahButton = document.getElementById('next-ayah');
const back10sButton = document.getElementById('back-10s');
const forward10sButton = document.getElementById('forward-10s');
const themeToggle = document.getElementById('theme-toggle');
const formatToggle = document.getElementById('format-toggle');
const textFormatToggle = document.getElementById('text-format-toggle');
const zoomInButton = document.getElementById('zoom-in');
const zoomOutButton = document.getElementById('zoom-out');
const zoomLevelDisplay = document.getElementById('zoom-level');
const welcomeAnimation = document.getElementById('welcome-animation');
const surahTitle = document.getElementById('surah-title');
const loading = document.getElementById('loading');
const ayahsContainer = document.getElementById('ayahs-container');
const progressBar = document.getElementById('progress-bar');
const progressContainer = document.querySelector('.progress-container');
const currentTimeDisplay = document.getElementById('current-time');
const durationDisplay = document.getElementById('duration');
const volumeSlider = document.getElementById('volume-slider');

// Welcome animation handling
function handleWelcomeAnimation() {
    // Always show welcome animation on page load
    welcomeAnimation.style.animation = 'welcomeFade 4s ease-in-out forwards';
    
    // Delay initial content loading until animation completes
    setTimeout(() => {
        fetchSurahs();
        setupHomeInteractions();
    }, 3500);
}

// State
let surahs = [];
let selectedSurah = 1;
let ayahs = [];
let audio = null;
let isPlaying = false;
let currentAyahIndex = 0;
let ayahTimings = []; // Array to store approximate timing for each ayah
let selectedReciter = localStorage.getItem('selectedReciter') || 'ar.alafasy';
let isSinglePageView = localStorage.getItem('viewFormat') === 'single-page';
let zoomLevel = parseInt(localStorage.getItem('zoomLevel')) || 100;
let textFormat = localStorage.getItem('textFormat') || 'default'; // Default to standard text format

// Theme handling - default to dark theme
const savedTheme = localStorage.getItem('theme') || 'dark';
document.documentElement.setAttribute('data-theme', savedTheme);
updateThemeIcon(savedTheme);

themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
});

function updateThemeIcon(theme) {
    const icon = themeToggle.querySelector('i');
    icon.className = theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
}

// Format time
function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

// Update progress bar
function updateProgress() {
    if (audio) {
        const progress = (audio.currentTime / audio.duration) * 100;
        progressBar.style.width = `${progress}%`;
        currentTimeDisplay.textContent = formatTime(audio.currentTime);
        
        // Show the position indicator when playing
        if (isPlaying) {
            progressBar.classList.add('playing');
        } else {
            progressBar.classList.remove('playing');
        }
    }
}

// Update duration display
function updateDuration() {
    if (audio) {
        durationDisplay.textContent = formatTime(audio.duration);
    }
}

// Handle progress bar click
progressContainer.addEventListener('click', (e) => {
    if (audio) {
        const rect = progressContainer.getBoundingClientRect();
        const pos = (e.clientX - rect.left) / rect.width;
        audio.currentTime = pos * audio.duration;
    }
});

// Handle volume change
volumeSlider.addEventListener('input', (e) => {
    if (audio) {
        audio.volume = e.target.value / 100;
    }
});

// Fetch surahs
async function fetchSurahs() {
    surahsLoading.classList.remove('hidden');
    surahsGrid.classList.add('hidden');
    
    try {
        const response = await fetch('https://api.alquran.cloud/v1/surah');
        const data = await response.json();
        surahs = data.data;
        renderSurahsGrid();
    } catch (error) {
        console.error('Error fetching surahs:', error);
        alert('Error loading Surahs. Please check your internet connection and try again.');
    } finally {
        surahsLoading.classList.add('hidden');
        surahsGrid.classList.remove('hidden');
    }
}

// Render surahs grid with search functionality
function renderSurahsGrid() {
    const searchQuery = homeSearchInput ? homeSearchInput.value.toLowerCase() : '';
    
    const filteredSurahs = surahs.filter(surah => 
        surah.name.toLowerCase().includes(searchQuery) ||
        surah.englishName.toLowerCase().includes(searchQuery) ||
        surah.englishNameTranslation.toLowerCase().includes(searchQuery) ||
        surah.number.toString().includes(searchQuery)
    );
    
    surahsGrid.innerHTML = filteredSurahs.map(surah => `
        <div class="surah-card" data-surah="${surah.number}">
            <div class="surah-number">${surah.number}</div>
            <div class="surah-name">${surah.name}</div>
            <div class="surah-translation">${surah.englishName}</div>
        </div>
    `).join('');

    // Add click handlers for surah cards
    document.querySelectorAll('.surah-card').forEach(card => {
        card.addEventListener('click', () => {
            const surahNumber = parseInt(card.dataset.surah);
            selectedSurah = surahNumber;
            showSurahView();
            fetchAyahs(surahNumber);
        });
    });
    
    // Add click handlers for quick links if they exist
    document.querySelectorAll('.quick-link').forEach(link => {
        link.addEventListener('click', () => {
            const surahNumber = parseInt(link.dataset.surah);
            selectedSurah = surahNumber;
            showSurahView();
            fetchAyahs(surahNumber);
        });
    });
}

// Show surah view
function showSurahView() {
    // Scroll to the top of the page
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
    
    landingPage.classList.add('hidden');
    surahView.classList.remove('hidden');
    setTimeout(() => {
        surahView.classList.add('visible');
    }, 50);
}

// Show landing page
function showLandingPage() {
    surahView.classList.remove('visible');
    setTimeout(() => {
        surahView.classList.add('hidden');
        landingPage.classList.remove('hidden');
    }, 300);
}

// Fetch ayahs for selected surah
async function fetchAyahs(surahNumber) {
    loading.classList.remove('hidden');
    try {
        const response = await fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/ar.asad`);
        const data = await response.json();
        ayahs = data.data.ayahs;
        updateSurahTitle(surahNumber);
        renderAyahs();
    } catch (error) {
        console.error('Error fetching ayahs:', error);
    } finally {
        loading.classList.add('hidden');
    }
}

// Update surah title
function updateSurahTitle(surahNumber) {
    const surah = surahs.find(s => s.number === surahNumber);
    if (surah) {
        const titleSpan = surahTitle.querySelector('span');
        if (titleSpan) {
            titleSpan.textContent = `${surah.englishName} - ${surah.englishNameTranslation}`;
        } else {
            surahTitle.textContent = `${surah.englishName} - ${surah.englishNameTranslation}`;
        }
    }
}

// Render ayahs with ayah numbers
function renderAyahs() {
    const searchQuery = searchInput.value.toLowerCase();
    const filteredAyahs = ayahs.filter(ayah => 
        ayah.text.toLowerCase().includes(searchQuery)
    );

    let html = '';
    
    // Add Aozubillah as a separate section at the top
    if (filteredAyahs.length > 0 && filteredAyahs[0].numberInSurah === 1 && selectedSurah !== 9) {
        // Surah At-Tawbah (9) doesn't have Bismillah
        html += `
            <div class="bismillah-section">
                <div class="ayah bismillah">
                    <p class="ayah-text ${textFormat === 'quranic' ? 'quranic-text' : ''}">أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ</p>
                    <div class="ayah-info">
                        <span>Aozubillah</span>
                    </div>
                </div>
            </div>
        `;
    }

    if (textFormat === 'quranic') {
        // Quranic text format - render all ayahs in one continuous flow
        html += `<div class="ayahs-section">`;
        html += `<div class="ayah ayah-continuous">`;
        
        // Add all ayahs in one continuous flow
        filteredAyahs.forEach((ayah, index) => {
            let ayahText = ayah.text;
            
            // Remove Bismillah from first ayah if it's not Surah At-Tawbah (9)
            if (ayah.numberInSurah === 1 && selectedSurah !== 9) {
                // Try multiple Bismillah patterns that might appear in the text
                ayahText = ayahText.replace(/^بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ\s+/, '');
                ayahText = ayahText.replace(/^بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\s+/, '');
                ayahText = ayahText.replace(/^بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ\s+/, '');
                
                // If the ayah only contained Bismillah, skip it
                if (!ayahText.trim()) return;
            }
            
            // Add ayah text and number inline with quranic-text class
            html += `<span class="ayah-text quranic-text">${ayahText}</span>`;
            html += `<span class="ayah-number-symbol">${ayah.numberInSurah}</span> `;
        });
        
        html += `</div>`; // Close ayah-continuous
        
        // Add ayah info
        html += `
            <div class="ayah-info">
                <span>Surah ${surahs.find(s => s.number === selectedSurah)?.englishName}</span>
                <span>Ayahs: ${filteredAyahs.length}</span>
            </div>
        `;
        
        html += `</div>`; // Close ayahs-section
    } else {
        // Original format - render each ayah as a separate card
        html += `<div class="ayahs-section">`;
        
        filteredAyahs.forEach((ayah, index) => {
            let ayahText = ayah.text;
            
            // Remove Bismillah from first ayah if it's not Surah At-Tawbah (9)
            if (ayah.numberInSurah === 1 && selectedSurah !== 9) {
                // Try multiple Bismillah patterns that might appear in the text
                ayahText = ayahText.replace(/^بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ\s+/, '');
                ayahText = ayahText.replace(/^بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\s+/, '');
                ayahText = ayahText.replace(/^بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ\s+/, '');
                
                // If the ayah only contained Bismillah, skip it
                if (!ayahText.trim()) return;
            }
            
            // Add ayah with number symbol at the end
            html += `
                <div class="ayah" data-index="${index}">
                    <p class="ayah-text">${ayahText} <span class="ayah-number-symbol">${ayah.numberInSurah}</span></p>
                    <div class="ayah-info">
                        <span>Ayah ${ayah.numberInSurah}</span>
                        <span>Juz ${ayah.juz}</span>
                    </div>
                </div>
            `;
        });
        
        html += `</div>`;
    }
    
    ayahsContainer.innerHTML = html;

    // Apply the current view format
    updateViewFormat();
    
    // Apply zoom level to text
    updateTextZoom();

    // Reset ayah timings if audio exists
    if (audio) {
        calculateAyahTimings();
    }
    
    // Scroll to the top of the ayahs container
    ayahsContainer.scrollTop = 0;
    
    // Ensure the page is scrolled to see the surah title and beginning of content
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// Toggle between page view and single-page view
function toggleViewFormat() {
    isSinglePageView = !isSinglePageView;
    localStorage.setItem('viewFormat', isSinglePageView ? 'single-page' : 'page');
    updateViewFormat();
}

// Update the view format based on current state
function updateViewFormat() {
    // Update the toggle button text and icon
    const toggleIcon = formatToggle.querySelector('i');
    const toggleText = formatToggle.querySelector('span');
    
    if (isSinglePageView) {
        toggleIcon.className = 'fas fa-th-large';
        toggleText.textContent = 'Card View';
        ayahsContainer.classList.add('single-page-view');
        formatToggle.classList.add('active');
    } else {
        toggleIcon.className = 'fas fa-list';
        toggleText.textContent = 'Page View';
        ayahsContainer.classList.remove('single-page-view');
        formatToggle.classList.remove('active');
    }
}

// Initialize reciter select
function initReciterSelect() {
    reciterSelect.value = selectedReciter;
    
    reciterSelect.addEventListener('change', (e) => {
        selectedReciter = e.target.value;
        localStorage.setItem('selectedReciter', selectedReciter);
        
        // If audio is playing, restart with new reciter
        if (audio) {
            const wasPlaying = isPlaying;
            
            audio.pause();
            
            // Get the correct audio URL
            const audioUrl = getAudioUrl(selectedReciter, selectedSurah);
            audio = new Audio(audioUrl);
            
            // Set up event listeners
            setupAudioEventListeners();
            
            // Reset current ayah index
            currentAyahIndex = 0;
            
            if (wasPlaying) {
                audio.play().catch(error => {
                    console.error("Error playing audio:", error);
                });
                isPlaying = true;
            } else {
                isPlaying = false;
            }
            
            updatePlayPauseButton();
            updateAudioPlayPauseButton();
        }
    });
}

// Setup audio event listeners
function setupAudioEventListeners() {
    // Calculate approximate ayah timings
    audio.addEventListener('loadedmetadata', () => {
        calculateAyahTimings();
        updateDuration();
    });
    
    audio.addEventListener('timeupdate', () => {
        updateProgress();
        updateCurrentAyah();
    });
    
    audio.addEventListener('ended', () => {
        isPlaying = false;
        updatePlayPauseButton();
        updateAudioPlayPauseButton();
        currentAyahIndex = 0;
    });
    
    // Set initial volume
    audio.volume = volumeSlider.value / 100;
}

// Get the correct audio URL for a reciter
function getAudioUrl(reciter, surahNumber) {
    // Only supporting Mishary Rashid Alafasy
    return `https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/${surahNumber}.mp3`;
}

// Audio handling
function handlePlayPause() {
    if (!audio) {
        const audioUrl = getAudioUrl(selectedReciter, selectedSurah);
        console.log("Loading audio from:", audioUrl);
        
        audio = new Audio(audioUrl);
        
        audio.onerror = function() {
            console.error("Error loading audio:", this.error);
            alert("Error loading audio. Please try another reciter.");
        };
        
        setupAudioEventListeners();
        audio.play().catch(error => {
            console.error("Error playing audio:", error);
        });
        isPlaying = true;
    } else {
        if (isPlaying) {
            audio.pause();
            progressBar.classList.remove('playing');
        } else {
            audio.play().catch(error => {
                console.error("Error playing audio:", error);
            });
            progressBar.classList.add('playing');
        }
        isPlaying = !isPlaying;
    }
    updatePlayPauseButton();
    updateAudioPlayPauseButton();
}

function updatePlayPauseButton() {
    const icon = playPauseButton.querySelector('i');
    const text = playPauseButton.querySelector('span');
    if (isPlaying) {
        icon.className = 'fas fa-pause';
        text.textContent = 'Pause';
    } else {
        icon.className = 'fas fa-play';
        text.textContent = 'Play';
    }
}

function updateAudioPlayPauseButton() {
    const icon = audioPlayPauseButton.querySelector('i');
    if (isPlaying) {
        icon.className = 'fas fa-pause';
    } else {
        icon.className = 'fas fa-play';
    }
}

// Calculate approximate timings for each ayah based on audio duration
function calculateAyahTimings() {
    if (!audio || !ayahs || ayahs.length === 0) return;
    
    // Calculate average ayah duration
    const totalDuration = audio.duration;
    const ayahCount = ayahs.length;
    
    // Create an array of timings with variable durations based on ayah length
    ayahTimings = [];
    let totalTextLength = 0;
    
    // Calculate total text length to distribute time proportionally
    ayahs.forEach(ayah => {
        totalTextLength += ayah.text.length;
    });
    
    let currentTime = 0;
    ayahs.forEach((ayah, index) => {
        // Calculate the proportion of time for this ayah based on text length
        const proportion = ayah.text.length / totalTextLength;
        const estimatedDuration = totalDuration * proportion;
        
        // Store start time of this ayah
        ayahTimings.push({
            start: currentTime,
            end: currentTime + estimatedDuration
        });
        
        // Update current time for next ayah
        currentTime += estimatedDuration;
    });
}

// Get ayah by index in the current surah
function getAyahElement(index) {
    return document.querySelector(`.ayah[data-index="${index}"]`);
}

// Go to previous ayah
function goToPreviousAyah() {
    if (!audio || !ayahTimings || ayahTimings.length === 0) return;
    
    // Find current ayah based on audio time
    const currentTime = audio.currentTime;
    let currentIndex = 0;
    
    for (let i = 0; i < ayahTimings.length; i++) {
        if (currentTime >= ayahTimings[i].start && 
            (i === ayahTimings.length - 1 || currentTime < ayahTimings[i + 1].start)) {
            currentIndex = i;
            break;
        }
    }
    
    // Go to previous ayah or beginning of current ayah if near the start
    if (currentTime - ayahTimings[currentIndex].start > 3 || currentIndex === 0) {
        // If we're more than 3 seconds into current ayah, go to beginning of it
        audio.currentTime = ayahTimings[currentIndex].start;
    } else {
        // Otherwise go to previous ayah
        const prevIndex = Math.max(0, currentIndex - 1);
        audio.currentTime = ayahTimings[prevIndex].start;
    }
    
    // If paused, stay paused
    if (!isPlaying) {
        audio.pause();
    }
}

// Go to next ayah
function goToNextAyah() {
    if (!audio || !ayahTimings || ayahTimings.length === 0) return;
    
    // Find current ayah based on audio time
    const currentTime = audio.currentTime;
    let currentIndex = 0;
    
    for (let i = 0; i < ayahTimings.length; i++) {
        if (currentTime >= ayahTimings[i].start && 
            (i === ayahTimings.length - 1 || currentTime < ayahTimings[i + 1].start)) {
            currentIndex = i;
            break;
        }
        // If we're past the last ayah
        if (i === ayahTimings.length - 1 && currentTime >= ayahTimings[i].end) {
            currentIndex = i;
            break;
        }
    }
    
    // Go to next ayah if possible
    const nextIndex = Math.min(ayahTimings.length - 1, currentIndex + 1);
    if (nextIndex !== currentIndex) {
        audio.currentTime = ayahTimings[nextIndex].start;
    } else {
        // If we're at the last ayah, go to its start
        audio.currentTime = ayahTimings[nextIndex].start;
    }
    
    // If paused, stay paused
    if (!isPlaying) {
        audio.pause();
    }
}

// Skip forward or backward by seconds
function skipAudio(seconds) {
    if (!audio) return;
    
    const newTime = Math.max(0, Math.min(audio.duration, audio.currentTime + seconds));
    audio.currentTime = newTime;
    
    // If paused, stay paused
    if (!isPlaying) {
        audio.pause();
    }
}

// Event Listeners
backButton.addEventListener('click', () => {
    if (audio) {
        audio.pause();
        audio = null;
        isPlaying = false;
        currentAyahIndex = 0;
        ayahTimings = [];
        updatePlayPauseButton();
        updateAudioPlayPauseButton();
        progressBar.style.width = '0%';
        progressBar.classList.remove('playing');
        currentTimeDisplay.textContent = '0:00';
    }
    showLandingPage();
});

searchInput.addEventListener('input', renderAyahs);
homeSearchInput.addEventListener('input', renderSurahsGrid);

playPauseButton.addEventListener('click', handlePlayPause);
audioPlayPauseButton.addEventListener('click', handlePlayPause);
formatToggle.addEventListener('click', toggleViewFormat);

// Navigation controls
prevAyahButton.addEventListener('click', goToPreviousAyah);
nextAyahButton.addEventListener('click', goToNextAyah);
back10sButton.addEventListener('click', () => skipAudio(-10));
forward10sButton.addEventListener('click', () => skipAudio(10));

// Initial load
document.addEventListener('DOMContentLoaded', function() {
    handleWelcomeAnimation();
    initReciterSelect();
    initFormatToggle();
    initTextFormatToggle();
    initZoomControls();
});

// Initialize format toggle
function initFormatToggle() {
    // Set initial state based on localStorage
    isSinglePageView = localStorage.getItem('viewFormat') === 'single-page';
    updateViewFormat();
}

// Update current ayah based on audio time
function updateCurrentAyah() {
    if (!audio || !ayahTimings || ayahTimings.length === 0) return;
    
    const currentTime = audio.currentTime;
    
    // Find which ayah corresponds to current time
    for (let i = 0; i < ayahTimings.length; i++) {
        if (currentTime >= ayahTimings[i].start && 
            (i === ayahTimings.length - 1 || currentTime < ayahTimings[i + 1].start)) {
            
            if (currentAyahIndex !== i) {
                currentAyahIndex = i;
            }
            break;
        }
    }
}

// Handle zoom functionality
function initZoomControls() {
    // Set initial zoom level
    updateZoomLevel(zoomLevel);
    
    zoomInButton.addEventListener('click', () => {
        if (zoomLevel < 200) {
            updateZoomLevel(zoomLevel + 10);
        }
    });
    
    zoomOutButton.addEventListener('click', () => {
        if (zoomLevel > 70) {
            updateZoomLevel(zoomLevel - 10);
        }
    });
}

function updateZoomLevel(newLevel) {
    zoomLevel = newLevel;
    localStorage.setItem('zoomLevel', zoomLevel);
    zoomLevelDisplay.textContent = `${zoomLevel}%`;
    
    // Apply zoom to text based on current format
    updateTextZoom();
}

// Custom function to update zoom after rendering ayahs
function updateTextZoom() {
    if (!zoomLevel) return;
    
    const ayahTexts = document.querySelectorAll('.ayah-text');
    if (ayahTexts.length > 0) {
        ayahTexts.forEach(element => {
            if (element.closest('.bismillah')) {
                // Bismillah text
                element.style.fontSize = `${(zoomLevel / 100) * 2.1}rem`;
            } else if (textFormat === 'quranic') {
                // Quranic format - continuous flow
                const baseSize = window.innerWidth <= 480 ? 16 : (window.innerWidth <= 768 ? 18 : 20);
                element.style.fontSize = `${(zoomLevel / 100) * baseSize}px`;
            } else {
                // Standard format - separate cards
                element.style.fontSize = `${(zoomLevel / 100) * 2}rem`;
            }
        });
    }
}

// Create particles animation for home page
function createParticles() {
    const particlesContainer = document.getElementById('landing-particles');
    if (!particlesContainer) return;
    
    // Create 30 particles
    for (let i = 0; i < 30; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        // Random position
        const posX = Math.random() * 100;
        const posY = Math.random() * 100;
        
        // Random size
        const size = Math.random() * 4 + 1;
        
        // Random opacity
        const opacity = Math.random() * 0.5 + 0.1;
        
        // Random speed
        const duration = Math.random() * 20 + 10;
        const delay = Math.random() * 5;
        
        // Apply styles
        particle.style.cssText = `
            left: ${posX}%;
            top: ${posY}%;
            width: ${size}px;
            height: ${size}px;
            opacity: ${opacity};
            animation-duration: ${duration}s;
            animation-delay: -${delay}s;
        `;
        
        particlesContainer.appendChild(particle);
    }
}

// Setup home page interactions
function setupHomeInteractions() {
    // Animate title on scroll
    window.addEventListener('scroll', () => {
        const landingTitle = document.querySelector('.landing-title');
        if (landingTitle) {
            const scrollPosition = window.scrollY;
            const opacity = 1 - (scrollPosition / 300);
            const scale = 1 - (scrollPosition / 1000);
            const blur = scrollPosition / 100;
            
            if (opacity > 0) {
                landingTitle.style.opacity = opacity;
                landingTitle.style.transform = `scale(${scale}) translateY(${scrollPosition / 5}px)`;
                landingTitle.style.filter = `blur(${blur}px)`;
            }
        }
    });
    
    // Add CSS for particles
    const style = document.createElement('style');
    style.textContent = `
        .particle {
            position: absolute;
            background-color: var(--primary-color);
            border-radius: 50%;
            pointer-events: none;
            animation: float linear infinite;
        }
        
        @keyframes float {
            0% {
                transform: translate(0, 0) rotate(0deg);
            }
            33% {
                transform: translate(30px, -50px) rotate(120deg);
            }
            66% {
                transform: translate(-30px, 20px) rotate(240deg);
            }
            100% {
                transform: translate(0, 0) rotate(360deg);
            }
        }
    `;
    document.head.appendChild(style);
    
    // Create particles
    createParticles();
}

// Apply text format to all ayahs
function applyTextFormat() {
    const ayahTexts = document.querySelectorAll('.ayah-text');
    
    ayahTexts.forEach(element => {
        if (textFormat === 'quranic') {
            element.classList.add('quranic-text');
        } else {
            element.classList.remove('quranic-text');
        }
    });
}

// Initialize text format toggle
function initTextFormatToggle() {
    if (!textFormatToggle) return;
    
    // Set initial state based on localStorage, default to 'default' if not set
    textFormat = localStorage.getItem('textFormat') || 'default';
    
    // Make sure body class is set correctly
    if (textFormat === 'quranic') {
        document.body.classList.add('quranic-format');
    } else {
        document.body.classList.remove('quranic-format');
    }
    
    updateTextFormat(false); // Initialize without re-rendering
    
    textFormatToggle.addEventListener('click', toggleTextFormat);
}

// Toggle between different text formats
function toggleTextFormat() {
    textFormat = textFormat === 'default' ? 'quranic' : 'default';
    localStorage.setItem('textFormat', textFormat);
    updateTextFormat(true); // Re-render when toggled by user
}

// Update the text format based on current state
function updateTextFormat(shouldRerender = true) {
    if (!textFormatToggle) return;
    
    // Update the toggle button text and icon
    const toggleIcon = textFormatToggle.querySelector('i');
    const toggleText = textFormatToggle.querySelector('span');
    
    if (textFormat === 'quranic') {
        toggleIcon.className = 'fas fa-font';
        toggleText.textContent = 'Standard Text';
        document.body.classList.add('quranic-format');
        textFormatToggle.classList.add('active');
    } else {
        toggleIcon.className = 'fas fa-book';
        toggleText.textContent = 'Quranic Text';
        document.body.classList.remove('quranic-format');
        textFormatToggle.classList.remove('active');
    }
    
    // Apply text format to existing ayahs
    applyTextFormat();
    
    // Re-render the ayahs with the selected format if necessary
    if (shouldRerender && landingPage.classList.contains('hidden') && ayahs && ayahs.length > 0) {
        renderAyahs();
    }
} 