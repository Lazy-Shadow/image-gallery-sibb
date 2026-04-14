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
    const overlay = galleryItems[currentIndex].querySelector('.overlay');
    captionText.textContent = overlay.querySelector('h3').textContent;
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

// Click to open modal
galleryItems.forEach((item, index) => {
    item.addEventListener('click', () => openModal(index));
});

// Event listeners
closeBtn.addEventListener('click', closeModal);
prevBtn.addEventListener('click', prevImage);
nextBtn.addEventListener('click', nextImage);

modal.addEventListener('click', function(e) {
    if (e.target === modal) {
        closeModal();
    }
});

// Keyboard navigation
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

// Prevent right-click on images
document.addEventListener('contextmenu', function(e) {
    if (e.target.tagName === 'IMG') {
        e.preventDefault();
    }
});