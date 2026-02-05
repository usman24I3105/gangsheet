// Canvas Management
const canvas = document.getElementById('mainCanvas');
const ctx = canvas.getContext('2d');
let canvasObjects = [];
let selectedObject = null;
let isDragging = false;
let dragOffset = { x: 0, y: 0 };

// Initialize canvas
function initCanvas() {
    if (!canvas) return;
    
    // Set canvas size
    resizeCanvas();
    
    // Add event listeners
    canvas.addEventListener('mousedown', handleMouseDown);
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseup', handleMouseUp);
    canvas.addEventListener('click', handleClick);
    
    // Handle window resize
    window.addEventListener('resize', resizeCanvas);
}

function resizeCanvas() {
    const container = canvas.parentElement;
    canvas.width = container.clientWidth - 48;
    canvas.height = Math.max(600, container.clientHeight - 48);
    redrawCanvas();
}

function handleMouseDown(e) {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Find clicked object
    selectedObject = getObjectAt(x, y);
    
    if (selectedObject) {
        isDragging = true;
        dragOffset.x = x - selectedObject.x;
        dragOffset.y = y - selectedObject.y;
        canvas.style.cursor = 'move';
    }
}

function handleMouseMove(e) {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    if (isDragging && selectedObject) {
        selectedObject.x = x - dragOffset.x;
        selectedObject.y = y - dragOffset.y;
        redrawCanvas();
    } else {
        const obj = getObjectAt(x, y);
        canvas.style.cursor = obj ? 'move' : 'default';
    }
}

function handleMouseUp() {
    isDragging = false;
}

function handleClick(e) {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    selectedObject = getObjectAt(x, y);
    redrawCanvas();
    
    // Update placeholder message
    const placeholder = document.getElementById('canvasPlaceholder');
    if (selectedObject) {
        placeholder.style.display = 'none';
        canvas.style.display = 'block';
    }
}

function getObjectAt(x, y) {
    // Check objects in reverse order (top to bottom)
    for (let i = canvasObjects.length - 1; i >= 0; i--) {
        const obj = canvasObjects[i];
        if (x >= obj.x && x <= obj.x + obj.width &&
            y >= obj.y && y <= obj.y + obj.height) {
            return obj;
        }
    }
    return null;
}

function redrawCanvas() {
    if (!ctx) return;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw grid background
    drawGrid();
    
    // Draw all objects
    canvasObjects.forEach(obj => {
        if (obj.type === 'image') {
            drawImageObject(obj);
        } else if (obj.type === 'text') {
            drawTextObject(obj);
        }
    });
    
    // Highlight selected object
    if (selectedObject) {
        drawSelectionBox(selectedObject);
    }
}

function drawGrid() {
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;
    
    const gridSize = 20;
    for (let x = 0; x <= canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    
    for (let y = 0; y <= canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
}

function drawImageObject(obj) {
    if (!obj.image) return;
    
    ctx.drawImage(obj.image, obj.x, obj.y, obj.width, obj.height);
}

function drawTextObject(obj) {
    ctx.font = `${obj.bold ? 'bold ' : ''}${obj.italic ? 'italic ' : ''}${obj.fontSize}px ${obj.fontFamily}`;
    ctx.fillStyle = obj.color;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(obj.text, obj.x, obj.y);
}

function drawSelectionBox(obj) {
    ctx.strokeStyle = '#00a8ff';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.strokeRect(obj.x - 2, obj.y - 2, obj.width + 4, obj.height + 4);
    ctx.setLineDash([]);
    
    // Draw resize handles
    const handleSize = 8;
    const handles = [
        { x: obj.x, y: obj.y },
        { x: obj.x + obj.width, y: obj.y },
        { x: obj.x, y: obj.y + obj.height },
        { x: obj.x + obj.width, y: obj.y + obj.height }
    ];
    
    ctx.fillStyle = '#00a8ff';
    handles.forEach(handle => {
        ctx.fillRect(handle.x - handleSize/2, handle.y - handleSize/2, handleSize, handleSize);
    });
}

// Add image to canvas
function addImageToCanvas(imageData, x, y, width, height) {
    const img = new Image();
    img.onload = () => {
        const obj = {
            type: 'image',
            id: imageData.id,
            image: img,
            x: x || 50,
            y: y || 50,
            width: width || img.width * 0.5,
            height: height || img.height * 0.5,
            originalData: imageData
        };
        
        canvasObjects.push(obj);
        redrawCanvas();
        
        // Show canvas
        document.getElementById('canvasPlaceholder').style.display = 'none';
        canvas.style.display = 'block';
    };
    img.src = imageData.url;
}

// Add text to canvas (exposed globally)
window.addTextToCanvas = function(textData) {
    const obj = {
        type: 'text',
        id: Date.now(),
        text: textData.text,
        x: textData.x || 100,
        y: textData.y || 100,
        fontFamily: textData.font || 'Arial',
        fontSize: textData.fontSize || 24,
        color: textData.color || '#000000',
        bold: textData.bold || false,
        italic: textData.italic || false,
        width: 200,
        height: 30
    };
    
    canvasObjects.push(obj);
    redrawCanvas();
    
    // Show canvas
    const placeholder = document.getElementById('canvasPlaceholder');
    if (placeholder) {
        placeholder.style.display = 'none';
    }
    if (canvas) {
        canvas.style.display = 'block';
    }
};

// Build canvas from images array (exposed globally)
window.buildCanvas = function(images, artboardMargin, imageMargin) {
    canvasObjects = [];
    
    // Calculate layout
    const artboardWidth = canvas.width - (artboardMargin * 96 * 2); // Convert inches to pixels
    const artboardHeight = canvas.height - (artboardMargin * 96 * 2);
    
    let currentX = artboardMargin * 96;
    let currentY = artboardMargin * 96;
    let maxHeightInRow = 0;
    
    images.forEach((imageData, index) => {
        const img = new Image();
        img.onload = () => {
            const imgWidth = imageData.width * 96; // Convert inches to pixels
            const imgHeight = imageData.height * 96;
            
            // Check if image fits in current row
            if (currentX + imgWidth + imageMargin * 96 > artboardWidth) {
                currentX = artboardMargin * 96;
                currentY += maxHeightInRow + (imageMargin * 96);
                maxHeightInRow = 0;
            }
            
            const obj = {
                type: 'image',
                id: imageData.id,
                image: img,
                x: currentX,
                y: currentY,
                width: imgWidth,
                height: imgHeight,
                originalData: imageData
            };
            
            canvasObjects.push(obj);
            
            currentX += imgWidth + (imageMargin * 96);
            maxHeightInRow = Math.max(maxHeightInRow, imgHeight);
            
            // Redraw after all images are loaded
            if (index === images.length - 1) {
                redrawCanvas();
                document.getElementById('canvasPlaceholder').style.display = 'none';
                canvas.style.display = 'block';
            }
        };
        img.src = imageData.url;
    });
};

// Initialize on load
function initializeCanvasOnLoad() {
    if (canvas && ctx) {
        initCanvas();
    } else {
        // Retry after a short delay if canvas isn't ready
        setTimeout(initializeCanvasOnLoad, 100);
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeCanvasOnLoad);
} else {
    initializeCanvasOnLoad();
}

