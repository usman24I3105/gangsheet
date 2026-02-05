// Upload Management Functions
let uploadHistory = [];
let galleryImages = [];

// Load uploads from localStorage
function loadUploads() {
    const saved = localStorage.getItem('gangSheetUploads');
    if (saved) {
        uploadHistory = JSON.parse(saved);
        displayUploads();
    }
}

// Save uploads to localStorage
function saveUploads() {
    localStorage.setItem('gangSheetUploads', JSON.stringify(uploadHistory));
}

// Display uploads on uploads page
function displayUploads() {
    const grid = document.getElementById('uploadsGrid');
    if (!grid) return;
    
    if (uploadHistory.length === 0) {
        grid.innerHTML = '<p class="empty-message">No uploads yet. Upload images to get started.</p>';
        return;
    }
    
    grid.innerHTML = '';
    uploadHistory.forEach(upload => {
        const item = createUploadItem(upload);
        grid.appendChild(item);
    });
}

function createUploadItem(upload) {
    const div = document.createElement('div');
    div.className = 'upload-item';
    div.innerHTML = `
        <img src="${upload.url}" alt="${upload.name}" class="upload-thumbnail">
        <div class="upload-info">
            <h4>${upload.name}</h4>
            <p>${new Date(upload.date).toLocaleDateString()}</p>
        </div>
    `;
    return div;
}

// Add to upload history
function addToUploadHistory(imageData) {
    const upload = {
        id: imageData.id,
        name: imageData.name,
        url: imageData.url,
        date: new Date().toISOString()
    };
    
    uploadHistory.unshift(upload);
    if (uploadHistory.length > 50) {
        uploadHistory = uploadHistory.slice(0, 50);
    }
    
    saveUploads();
    
    // Update display if on uploads page
    if (typeof window.currentPage !== 'undefined' && window.currentPage === 'uploads') {
        displayUploads();
    }
}

// Expose addToUploadHistory globally
window.addToUploadHistory = addToUploadHistory;

// Gallery Functions
function loadGallery() {
    const saved = localStorage.getItem('gangSheetGallery');
    if (saved) {
        galleryImages = JSON.parse(saved);
        displayGallery();
    }
}

function saveGallery() {
    localStorage.setItem('gangSheetGallery', JSON.stringify(galleryImages));
}

function displayGallery() {
    const grid = document.getElementById('galleryGrid');
    if (!grid) return;
    
    if (galleryImages.length === 0) {
        grid.innerHTML = '<p class="empty-message">Gallery is empty.</p>';
        return;
    }
    
    grid.innerHTML = '';
    galleryImages.forEach(image => {
        const item = createGalleryItem(image);
        grid.appendChild(item);
    });
}

function createGalleryItem(image) {
    const div = document.createElement('div');
    div.className = 'gallery-item';
    div.innerHTML = `
        <img src="${image.url}" alt="${image.name}" class="gallery-thumbnail">
        <div class="gallery-overlay">
            <button class="gallery-use-btn" onclick="useFromGallery('${image.id}')">Use</button>
            <button class="gallery-delete-btn" onclick="deleteFromGallery('${image.id}')">Delete</button>
        </div>
    `;
    return div;
}

function useFromGallery(imageId) {
    const image = galleryImages.find(img => img.id === imageId);
    if (image) {
        // Add to current uploads
        const imageData = {
            id: Date.now() + Math.random(),
            file: null, // Gallery images don't have file object
            url: image.url,
            name: image.name,
            width: image.width || 4,
            height: image.height || 4,
            title: image.title || image.name.replace(/\.[^/.]+$/, ''),
            font: image.font || 'Alfa Slab One',
            bold: image.bold || false,
            italic: image.italic || false,
            color: image.color || '#000000',
            quantity: image.quantity || 1,
            actualWidth: image.actualWidth,
            actualHeight: image.actualHeight
        };
        if (typeof window.uploadedImages !== 'undefined') {
            window.uploadedImages.push(imageData);
        }
        if (typeof window.addImageToPreview === 'function') {
            window.addImageToPreview(imageData);
        }
        if (typeof window.navigateToPage === 'function') {
            window.navigateToPage('home');
        }
    }
}

function deleteFromGallery(imageId) {
    galleryImages = galleryImages.filter(img => img.id !== imageId);
    saveGallery();
    displayGallery();
}

// Expose functions globally
window.useFromGallery = useFromGallery;
window.deleteFromGallery = deleteFromGallery;

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    loadUploads();
    loadGallery();
});

// Hook into navigation (will be called from main.js)
window.onPageNavigate = function(page) {
    if (page === 'uploads') {
        displayUploads();
    } else if (page === 'gallery') {
        displayGallery();
    }
};

