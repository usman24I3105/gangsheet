// Text Editor Functions
let textEditorState = {
    bold: false,
    italic: false,
    color: '#000000',
    font: 'Alfa Slab One',
    fontSize: 24
};

function openTextEditor() {
    const modal = document.getElementById('textEditorModal');
    modal.classList.add('active');
    
    // Reset form
    document.getElementById('textInput').value = '';
    document.getElementById('fontSelect').value = textEditorState.font;
    document.getElementById('textColorPicker').value = textEditorState.color;
    
    // Reset style buttons
    document.getElementById('boldBtn').classList.remove('active');
    document.getElementById('italicBtn').classList.remove('active');
    textEditorState.bold = false;
    textEditorState.italic = false;
}

function closeTextEditor() {
    const modal = document.getElementById('textEditorModal');
    modal.classList.remove('active');
}

function toggleBold() {
    textEditorState.bold = !textEditorState.bold;
    const btn = document.getElementById('boldBtn');
    btn.classList.toggle('active', textEditorState.bold);
}

function toggleItalic() {
    textEditorState.italic = !textEditorState.italic;
    const btn = document.getElementById('italicBtn');
    btn.classList.toggle('active', textEditorState.italic);
}

function addTextToCanvas() {
    const textInput = document.getElementById('textInput');
    const text = textInput.value.trim();
    
    if (!text) {
        alert('Please enter some text.');
        return;
    }
    
    const textData = {
        text: text,
        font: document.getElementById('fontSelect').value,
        color: document.getElementById('textColorPicker').value,
        bold: textEditorState.bold,
        italic: textEditorState.italic,
        fontSize: textEditorState.fontSize,
        x: 100,
        y: 100
    };
    
    // Add text to canvas (function from canvas.js)
    if (typeof window.addTextToCanvas === 'function') {
        window.addTextToCanvas(textData);
    } else {
        // Fallback if canvas.js hasn't loaded
        console.log('Adding text:', textData);
    }
    
    closeTextEditor();
    textInput.value = '';
}

// Close modal on outside click
document.addEventListener('click', (e) => {
    const modal = document.getElementById('textEditorModal');
    if (e.target === modal) {
        closeTextEditor();
    }
});

// Close modal on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeTextEditor();
    }
});

// Expose functions globally
window.openTextEditor = openTextEditor;
window.closeTextEditor = closeTextEditor;
window.toggleBold = toggleBold;
window.toggleItalic = toggleItalic;
window.addTextToCanvas = addTextToCanvas;

