// Image gallery functionality
const galleryItems = document.querySelectorAll('.gallery-item');
const images = document.querySelectorAll('.gallery-item img');
let currentIndex = 0;

const modal = document.getElementById('lightbox');
const modalImg = document.getElementById('modal-img');
const captionText = document.getElementById('caption');
const closeBtn = document.querySelector('.close');
const prevBtn = document.querySelector('.prev');
const nextBtn = document.querySelector('.next');

function openModal(index) {
    currentIndex = index;
    showImage();
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function showImage() {
    const img = images[currentIndex];
    modalImg.src = img.src;
    modalImg.alt = img.alt;
    captionText.textContent = '';
}

function closeModal() {
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

function nextImage() {
    currentIndex = (currentIndex + 1) % images.length;
    showImage();
}

function prevImage() {
    currentIndex = (currentIndex - 1 + images.length) % images.length;
    showImage();
}

galleryItems.forEach((item, index) => {
    item.addEventListener('click', () => openModal(index));
});

closeBtn.addEventListener('click', closeModal);
prevBtn.addEventListener('click', prevImage);
nextBtn.addEventListener('click', nextImage);

modal.addEventListener('click', function(e) {
    if (e.target === modal) {
        closeModal();
    }
});

document.addEventListener('keydown', function(e) {
    if (modal.style.display === 'block') {
        switch(e.key) {
            case 'Escape':
                closeModal();
                break;
            case 'ArrowLeft':
                prevImage();
                break;
            case 'ArrowRight':
                nextImage();
                break;
        }
    }
});

document.addEventListener('contextmenu', function(e) {
    if (e.target.tagName === 'IMG') {
        e.preventDefault();
    }
});

// Tab navigation
const btnGallery = document.getElementById('btn-gallery');
const btnWeather = document.getElementById('btn-weather');
const btnMap = document.getElementById('btn-map');

function showSection(sectionId, btn) {
    document.getElementById('gallery').classList.add('hidden');
    document.getElementById('weather').classList.add('hidden');
    document.getElementById('map').classList.add('hidden');
    btnGallery.classList.remove('active');
    btnWeather.classList.remove('active');
    btnMap.classList.remove('active');
    
    document.getElementById(sectionId).classList.remove('hidden');
    btn.classList.add('active');
}

btnGallery.addEventListener('click', () => showSection('gallery', btnGallery));
btnWeather.addEventListener('click', () => showSection('weather', btnWeather));
btnMap.addEventListener('click', () => showSection('map', btnMap));

// Mission modal
const missionModal = document.getElementById('mission-modal');
const missionClose = document.getElementById('mission-close');
const btnMission = document.getElementById('btn-mission');

btnMission.addEventListener('click', () => {
    missionModal.style.display = 'block';
});

missionClose.addEventListener('click', () => {
    missionModal.style.display = 'none';
});

missionModal.addEventListener('click', (e) => {
    if (e.target === missionModal) {
        missionModal.style.display = 'none';
    }
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && missionModal.style.display === 'block') {
        missionModal.style.display = 'none';
    }
});

// Vision modal
const visionModal = document.getElementById('vision-modal');
const visionClose = document.getElementById('vision-close');
const btnVision = document.getElementById('btn-vision');

btnVision.addEventListener('click', () => {
    visionModal.style.display = 'block';
});

visionClose.addEventListener('click', () => {
    visionModal.style.display = 'none';
});

visionModal.addEventListener('click', (e) => {
    if (e.target === visionModal) {
        visionModal.style.display = 'none';
    }
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && visionModal.style.display === 'block') {
        visionModal.style.display = 'none';
    }
});

// Fetch weather for specific location using Open-Meteo API
async function fetchWeather(lat, lon) {
    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=temperature_2m,relativehumidity_2m,precipitation_probability,weathercode,uv_index&daily=weathercode,temperature_2m_max,temperature_2m_min&timezone=auto`;
        const response = await fetch(url);
        const data = await response.json();
        
        // Weather code mapping
        const weatherCodes = {
            0: 'Clear sky',
            1: 'Mainly clear',
            2: 'Partly cloudy',
            3: 'Overcast',
            45: 'Fog',
            48: 'Depositing rime fog',
            51: 'Light drizzle',
            53: 'Moderate drizzle',
            55: 'Dense drizzle',
            61: 'Slight rain',
            63: 'Moderate rain',
            65: 'Heavy rain',
            71: 'Slight snow',
            73: 'Moderate snow',
            75: 'Heavy snow',
            80: 'Slight rain showers',
            81: 'Moderate rain showers',
            82: 'Violent rain showers',
            95: 'Thunderstorm',
            96: 'Thunderstorm with slight hail',
            99: 'Thunderstorm with heavy hail'
        };
        
        // Current weather
        const current = data.current_weather;
        document.getElementById('temp').textContent = current.temperature + '°C';
        document.getElementById('condition').textContent = weatherCodes[current.weathercode] || 'Unknown';
        document.getElementById('wind').textContent = current.windspeed + ' km/h';
        
        const currentHour = new Date().getHours();
        const hourlyIndex = data.hourly.time.findIndex(t => new Date(t).getHours() === currentHour && new Date(t).getDate() >= new Date().getDate());
        const humIdx = hourlyIndex >= 0 ? hourlyIndex : currentHour;
        document.getElementById('humidity').textContent = data.hourly.relativehumidity_2m[humIdx] + '%';
        document.getElementById('precip').textContent = data.hourly.precipitation_probability[humIdx] + '%';
        document.getElementById('uv').textContent = data.hourly.uv_index[humIdx] || '0';
        
        // Reverse geocode to get location name
        try {
            const reverseUrl = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`;
            const reverseRes = await fetch(reverseUrl);
            const reverseData = await reverseRes.json();
            const address = reverseData.address || {};
            const locationName = address.city || address.municipality || address.town || address.village || address.county || reverseData.display_name?.split(',')[0] || 'Unknown location';
            document.getElementById('location').textContent = locationName;
        } catch (e) {
            document.getElementById('location').textContent = `Lat: ${lat.toFixed(2)}, Lon: ${lon.toFixed(2)}`;
        }
        
        // 72-hour forecast (single list)
        const forecast72Container = document.getElementById('forecast-72');
        forecast72Container.innerHTML = '';
        
        for (let i = 0; i < 72; i++) {
            if (data.hourly.temperature_2m[i] !== undefined) {
                const div = document.createElement('div');
                div.className = 'hourly-item';
                const dateTime = new Date(data.hourly.time[i]);
                const timeStr = dateTime.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true });
                const dateStr = dateTime.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                div.innerHTML = `<span class="hour-time">${dateStr} ${timeStr}</span><span class="hour-temp">${data.hourly.temperature_2m[i]}°</span>`;
                forecast72Container.appendChild(div);
            }
        }
    } catch (e) {
        console.log(e);
        document.getElementById('temp').textContent = 'Weather unavailable';
        document.getElementById('location').textContent = 'Location unavailable';
    }
}

function updateMap(lat, lon) {
    const mapIframe = document.getElementById('map-iframe');
    // Force iframe reload by clearing src first
    mapIframe.src = '';
    setTimeout(() => {
        mapIframe.src = `https://maps.google.com/maps?q=${lat},${lon}&z=15&output=embed`;
    }, 100);
}

// Search locations using Nominatim API
async function searchLocation(query, type) {
    const dropdown = document.getElementById(type + '-dropdown');
    
    if (query.length < 2) {
        dropdown.classList.remove('active');
        dropdown.innerHTML = '';
        return;
    }
    
    try {
        const response = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=5`);
        const results = await response.json();
        
        if (results.length === 0) {
            dropdown.innerHTML = '<div class="search-item">No results found</div>';
        } else {
            dropdown.innerHTML = '';
            results.forEach(item => {
                const div = document.createElement('div');
                div.className = 'search-item';
                div.textContent = item.display_name;
                div.dataset.lat = item.lat;
                div.dataset.lon = item.lon;
                div.onclick = () => selectLocation(item, type);
                dropdown.appendChild(div);
            });
        }
        dropdown.classList.add('active');
    } catch (e) {
        dropdown.classList.remove('active');
    }
}

function selectLocation(item, type) {
    const lat = parseFloat(item.lat);
    const lon = parseFloat(item.lon);
    
    if (type === 'weather') {
        document.getElementById('weather-search').value = item.display_name;
        document.getElementById('weather-dropdown').classList.remove('active');
        document.getElementById('weather-dropdown').innerHTML = '';
        fetchWeather(lat, lon);
    } else {
        document.getElementById('map-search').value = item.display_name;
        document.getElementById('map-dropdown').classList.remove('active');
        document.getElementById('map-dropdown').innerHTML = '';
        updateMap(lat, lon);
    }
}

// Weather search
const weatherSearch = document.getElementById('weather-search');
weatherSearch.addEventListener('input', function() {
    searchLocation(this.value, 'weather');
});

// Map search
const mapSearch = document.getElementById('map-search');
mapSearch.addEventListener('input', function() {
    searchLocation(this.value, 'map');
});

mapSearch.addEventListener('keypress', async function(e) {
    if (e.key === 'Enter') {
        const dropdown = document.getElementById('map-dropdown');
        const firstItem = dropdown.querySelector('.search-item');
        if (firstItem && !firstItem.textContent.includes('No results')) {
            const lat = parseFloat(firstItem.dataset.lat);
            const lon = parseFloat(firstItem.dataset.lon);
            if (!isNaN(lat) && !isNaN(lon)) {
                mapSearch.value = firstItem.textContent;
                dropdown.classList.remove('active');
                dropdown.innerHTML = '';
                updateMap(lat, lon);
            }
        } else if (mapSearch.value.length >= 2) {
            // Trigger search if dropdown not populated yet
            await searchLocation(mapSearch.value, 'map');
            const newFirstItem = dropdown.querySelector('.search-item');
            if (newFirstItem && !newFirstItem.textContent.includes('No results')) {
                const lat = parseFloat(newFirstItem.dataset.lat);
                const lon = parseFloat(newFirstItem.dataset.lon);
                if (!isNaN(lat) && !isNaN(lon)) {
                    mapSearch.value = newFirstItem.textContent;
                    dropdown.classList.remove('active');
                    dropdown.innerHTML = '';
                    updateMap(lat, lon);
                }
            }
        }
    }
});

// Close dropdowns when clicking outside
document.addEventListener('click', function(e) {
    if (!e.target.closest('.weather-search')) {
        document.getElementById('weather-dropdown').classList.remove('active');
    }
    if (!e.target.closest('.map-search')) {
        document.getElementById('map-dropdown').classList.remove('active');
    }
});

// Get client location
navigator.geolocation.getCurrentPosition(
    (position) => {
        const userLat = position.coords.latitude;
        const userLon = position.coords.longitude;
        fetchWeather(userLat, userLon);
        updateMap(userLat, userLon);
    },
    (error) => {
        fetchWeather(17.45, 121.55);
        updateMap(17.45, 121.55);
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
);