// Main Application Logic
let currentPage = 'home';
let uploadedImages = [];
window.uploadedImages = uploadedImages; // Expose globally
let canvasState = {
    images: [],
    texts: [],
    selectedObject: null
};

// Initialize application
document.addEventListener('DOMContentLoaded', () => {
    initializeNavigation();
    initializeFileUpload();
    initializeQuantityInput();
    updatePrice();
});

// Initialize quantity input
function initializeQuantityInput() {
    const quantityInput = document.getElementById('quantityInput');
    if (quantityInput) {
        quantityInput.addEventListener('change', () => {
            updatePrice();
        });
        quantityInput.addEventListener('input', () => {
            updatePrice();
        });
    }
}

// Mobile sidebar toggle
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
        sidebar.classList.toggle('open');
    }
}

// Close sidebar when clicking outside on mobile
document.addEventListener('click', (e) => {
    const sidebar = document.getElementById('sidebar');
    const toggle = document.getElementById('mobileMenuToggle');
    
    if (window.innerWidth <= 768 && sidebar && sidebar.classList.contains('open')) {
        if (!sidebar.contains(e.target) && !toggle.contains(e.target)) {
            sidebar.classList.remove('open');
        }
    }
});

// Expose toggleSidebar globally
window.toggleSidebar = toggleSidebar;

// Navigation Functions
function initializeNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const page = item.getAttribute('data-page');
            navigateToPage(page);
        });
    });
}

function navigateToPage(page) {
    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    const navItem = document.querySelector(`[data-page="${page}"]`);
    if (navItem) {
        navItem.classList.add('active');
    }
    
    // Update active page
    document.querySelectorAll('.page').forEach(p => {
        p.classList.remove('active');
    });
    const pageElement = document.getElementById(`${page}-page`);
    if (pageElement) {
        pageElement.classList.add('active');
    }
    
    currentPage = page;
    
    // Notify other modules
    if (typeof window.onPageNavigate === 'function') {
        window.onPageNavigate(page);
    }
}

// Quantity Functions
function adjustQuantity(delta) {
    const quantityInput = document.getElementById('quantityInput');
    let currentValue = parseInt(quantityInput.value) || 1;
    currentValue = Math.max(1, currentValue + delta);
    quantityInput.value = currentValue;
    updatePrice();
}

function updatePrice() {
    const quantity = parseInt(document.getElementById('quantityInput').value) || 1;
    const basePrice = 22.00;
    const totalPrice = (basePrice * quantity).toFixed(2);
    document.getElementById('priceValue').textContent = `$${totalPrice} USD`;
}

// Navbar Functions
function goBack() {
    if (currentPage !== 'home') {
        navigateToPage('home');
    } else {
        // Handle browser back or custom logic
        window.history.back();
    }
}

function closeApp() {
    if (confirm('Are you sure you want to close? Any unsaved changes will be lost.')) {
        // Try to close window, fallback to navigating away
        if (window.opener) {
            window.close();
        } else {
            window.location.href = 'about:blank';
        }
    }
}

// File Upload Functions
function initializeFileUpload() {
    const fileInput = document.getElementById('fileInput');
    const uploadArea = document.getElementById('uploadArea');
    
    // Click to upload
    uploadArea.addEventListener('click', () => {
        fileInput.click();
    });
    
    // Drag and drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });
    
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });
    
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        const files = Array.from(e.dataTransfer.files);
        handleFiles(files);
    });
    
    // File input change
    fileInput.addEventListener('change', (e) => {
        const files = Array.from(e.target.files);
        handleFiles(files);
    });
}

function handleFiles(files) {
    const validFiles = files.filter(file => {
        const validTypes = ['.png', '.jpg', '.jpeg', '.ai', '.eps', '.pdf', '.webp'];
        const extension = '.' + file.name.split('.').pop().toLowerCase();
        return validTypes.includes(extension);
    });
    
    if (validFiles.length === 0) {
        showNotification('Please upload valid image files (PNG, JPG, JPEG, AI, EPS, PDF, WEBP)', 'error');
        return;
    }
    
    showNotification(`Uploading ${validFiles.length} file(s)...`, 'info');
    
    validFiles.forEach(file => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const imageData = {
                id: Date.now() + Math.random(),
                file: file,
                url: e.target.result,
                name: file.name,
                width: 4,
                height: 4,
                title: file.name.replace(/\.[^/.]+$/, ''),
                font: 'Alfa Slab One',
                bold: false,
                italic: false,
                color: '#000000',
                quantity: 1
            };
            
            // Load image to get dimensions
            const img = new Image();
            img.onload = () => {
                imageData.actualWidth = img.width;
                imageData.actualHeight = img.height;
                
                // Validate minimum size
                if (img.width < 300 || img.height < 300) {
                    showNotification(`Image "${file.name}" is too small. Minimum size is 300x300px.`, 'error');
                    return;
                }
                
                showNotification(`Image "${file.name}" uploaded successfully!`, 'success');
                
                uploadedImages.push(imageData);
                addImageToPreview(imageData);
                
                // Add to upload history
                if (typeof window.addToUploadHistory === 'function') {
                    window.addToUploadHistory(imageData);
                }
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });
}

// Expose addImageToPreview globally
window.addImageToPreview = function(imageData) {
    const emptyState = document.getElementById('emptyState');
    const imageList = document.getElementById('imageList');
    
    if (emptyState && emptyState.parentElement.contains(emptyState)) {
        emptyState.style.display = 'none';
    }
    
    if (!imageList.querySelector('.image-item')) {
        imageList.innerHTML = '';
    }
    
    const imageItem = document.createElement('div');
    imageItem.className = 'image-item';
    imageItem.dataset.imageId = imageData.id;
    
    imageItem.innerHTML = `
        <div class="image-item-header">
            <img src="${imageData.url}" alt="${imageData.name}" class="image-preview-small">
            <div class="image-controls">
                <div class="control-row">
                    <label>Width:</label>
                    <input type="number" value="${imageData.width}" step="0.1" min="0.1" 
                           onchange="updateImageProperty('${imageData.id}', 'width', this.value)">
                    <span>in</span>
                </div>
                <div class="control-row">
                    <label>Height:</label>
                    <input type="number" value="${imageData.height}" step="0.1" min="0.1" 
                           onchange="updateImageProperty('${imageData.id}', 'height', this.value)">
                    <span>in</span>
                </div>
                <div class="control-row">
                    <label>Title:</label>
                    <input type="text" value="${imageData.title}" 
                           onchange="updateImageProperty('${imageData.id}', 'title', this.value)">
                </div>
                <div class="control-row">
                    <label>Font:</label>
                    <select onchange="updateImageProperty('${imageData.id}', 'font', this.value)">
                        <option ${imageData.font === 'Alfa Slab One' ? 'selected' : ''}>Alfa Slab One</option>
                        <option ${imageData.font === 'Arial' ? 'selected' : ''}>Arial</option>
                        <option ${imageData.font === 'Helvetica' ? 'selected' : ''}>Helvetica</option>
                        <option ${imageData.font === 'Times New Roman' ? 'selected' : ''}>Times New Roman</option>
                    </select>
                </div>
                <div class="control-row">
                    <label>Style:</label>
                    <div class="text-controls">
                        <button class="style-btn ${imageData.bold ? 'active' : ''}" 
                                onclick="toggleImageStyle('${imageData.id}', 'bold')">
                            <strong>B</strong>
                        </button>
                        <button class="style-btn ${imageData.italic ? 'active' : ''}" 
                                onclick="toggleImageStyle('${imageData.id}', 'italic')">
                            <em>I</em>
                        </button>
                        <input type="color" value="${imageData.color}" 
                               onchange="updateImageProperty('${imageData.id}', 'color', this.value)"
                               class="color-picker-small">
                    </div>
                </div>
                <div class="control-row">
                    <label>Quantity:</label>
                    <div class="quantity-controls">
                        <button class="quantity-btn-small" onclick="adjustImageQuantity('${imageData.id}', -1)">-</button>
                        <span class="quantity-display">${imageData.quantity}</span>
                        <button class="quantity-btn-small" onclick="adjustImageQuantity('${imageData.id}', 1)">+</button>
                    </div>
                </div>
            </div>
        </div>
        <div class="image-actions">
            <button class="btn-duplicate" onclick="duplicateImage('${imageData.id}')">Duplicate</button>
            <button class="btn-remove" onclick="removeImage('${imageData.id}')">Remove</button>
        </div>
    `;
    
    imageList.appendChild(imageItem);
};

function updateImageProperty(imageId, property, value) {
    const image = uploadedImages.find(img => img.id == imageId);
    if (image) {
        if (property === 'width' || property === 'height') {
            image[property] = parseFloat(value);
        } else if (property === 'quantity') {
            image[property] = parseInt(value);
        } else {
            image[property] = value;
        }
    }
}

// Expose updateImageProperty globally
window.updateImageProperty = updateImageProperty;

function toggleImageStyle(imageId, style) {
    const image = uploadedImages.find(img => img.id == imageId);
    if (image) {
        image[style] = !image[style];
        const item = document.querySelector(`[data-image-id="${imageId}"]`);
        if (item) {
            const btn = item.querySelector(`.style-btn[onclick*="${style}"]`);
            if (btn) {
                btn.classList.toggle('active');
            }
        }
    }
}

// Expose toggleImageStyle globally
window.toggleImageStyle = toggleImageStyle;

function adjustImageQuantity(imageId, delta) {
    const image = uploadedImages.find(img => img.id == imageId);
    if (image) {
        image.quantity = Math.max(1, image.quantity + delta);
        const item = document.querySelector(`[data-image-id="${imageId}"]`);
        if (item) {
            const quantityDisplay = item.querySelector('.quantity-display');
            if (quantityDisplay) {
                quantityDisplay.textContent = image.quantity;
            }
        }
    }
}

// Expose adjustImageQuantity globally
window.adjustImageQuantity = adjustImageQuantity;

function duplicateImage(imageId) {
    const image = uploadedImages.find(img => img.id == imageId);
    if (image) {
        const newImage = {
            ...image,
            id: Date.now() + Math.random(),
            name: image.name + ' (copy)',
            title: image.title + ' (copy)'
        };
        uploadedImages.push(newImage);
        window.addImageToPreview(newImage);
    }
}

// Expose duplicateImage globally
window.duplicateImage = duplicateImage;

function removeImage(imageId) {
    uploadedImages = uploadedImages.filter(img => img.id != imageId);
    window.uploadedImages = uploadedImages; // Update global reference
    const item = document.querySelector(`[data-image-id="${imageId}"]`);
    if (item) {
        item.remove();
    }
    
    const imageList = document.getElementById('imageList');
    if (imageList && imageList.children.length === 0) {
        const emptyState = document.getElementById('emptyState');
        if (emptyState) {
            emptyState.style.display = 'flex';
        }
    }
}

// Expose removeImage globally
window.removeImage = removeImage;

function applyAutoBuild() {
    if (uploadedImages.length === 0) {
        showNotification('Please upload at least one image.', 'error');
        return;
    }
    
    const artboardMargin = document.getElementById('artboardMargin').checked 
        ? parseFloat(document.getElementById('artboardMarginValue').value) 
        : 0;
    const imageMargin = document.getElementById('imageMargin').checked 
        ? parseFloat(document.getElementById('imageMarginValue').value) 
        : 0;
    
    // Build canvas with images
    buildCanvas(uploadedImages, artboardMargin, imageMargin);
    showNotification('Auto build applied successfully!', 'success');
}

// Notification system
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existing = document.querySelectorAll('.notification');
    existing.forEach(n => n.remove());
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()" style="background: none; border: none; font-size: 20px; cursor: pointer; color: inherit;">&times;</button>
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 3000);
}

// Expose showNotification globally
window.showNotification = showNotification;

function buildCanvas(images, artboardMargin, imageMargin) {
    // Call function from canvas.js
    if (typeof window.buildCanvas === 'function') {
        window.buildCanvas(images, artboardMargin, imageMargin);
    } else {
        console.log('Building canvas with', images.length, 'images');
    }
}

// Page-specific functions
function openMyImages() {
    // Show uploads page and allow selection
    navigateToPage('uploads');
    showNotification('Click on an image from your uploads to use it', 'info');
}

function openGallery() {
    // Show gallery page and allow selection
    navigateToPage('gallery');
    showNotification('Click "Use" on an image from gallery to add it', 'info');
}

// Expose functions globally (already exposed above individually)

function addNames() {
    showNotification('Add Names functionality - to be implemented', 'info');
}

function addNumbers() {
    showNotification('Add Numbers functionality - to be implemented', 'info');
}

function confirmNamesNumbers() {
    showNotification('Names and Numbers confirmed!', 'success');
    navigateToPage('home');
}

function connectCanva() {
    showNotification('Connecting to Canva...', 'info');
    // Implement Canva OAuth integration
    // This would typically redirect to Canva OAuth or open a popup
    setTimeout(() => {
        showNotification('Canva connection - OAuth integration required', 'info');
    }, 1000);
}

