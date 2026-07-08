const widthInput = document.getElementById('widthInput');
const heightInput = document.getElementById('heightInput');
const dpiInput = document.getElementById('dpiInput');
const fitModeInput = document.getElementById('fitMode');
const exportFormatInput = document.getElementById('exportFormat');
const downloadAllBtn = document.getElementById('downloadAllBtn');
const fileInput = document.getElementById('fileInput');
const dropzone = document.getElementById('dropzone');
const gallery = document.getElementById('gallery');

let filesData = [];

// Event Listeners for UI
dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('dragover');
});

dropzone.addEventListener('dragleave', () => {
    dropzone.classList.remove('dragover');
});

dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
    if (e.dataTransfer.files.length) {
        handleFiles(e.dataTransfer.files);
    }
});

fileInput.addEventListener('change', (e) => {
    if (e.target.files.length) {
        handleFiles(e.target.files);
    }
    fileInput.value = ''; 
});

[widthInput, heightInput, dpiInput, fitModeInput, exportFormatInput].forEach(input => {
    input.addEventListener('change', processAllImages);
});

downloadAllBtn.addEventListener('click', downloadZip);

async function handleFiles(fileList) {
    for (const file of fileList) {
        if (!file.type.startsWith('image/')) continue;
        
        const id = Date.now().toString(36) + Math.random().toString(36).substr(2);
        
        const dataUrl = await readFileAsDataURL(file);
        
        const img = new Image();
        img.src = dataUrl;
        await new Promise(r => img.onload = r);
        
        filesData.push({
            id,
            originalFile: file,
            originalName: file.name,
            imgElement: img
        });
    }
    
    await processAllImages();
}

function readFileAsDataURL(file) {
    return new Promise(resolve => {
        const reader = new FileReader();
        reader.onload = e => resolve(e.target.result);
        reader.readAsDataURL(file);
    });
}

async function processAllImages() {
    if (filesData.length === 0) {
        downloadAllBtn.disabled = true;
        return;
    }
    downloadAllBtn.disabled = false;
    
    gallery.innerHTML = '';
    
    const targetW = parseInt(widthInput.value) || 32;
    const targetH = parseInt(heightInput.value) || 32;
    const dpi = parseInt(dpiInput.value) || 96;
    const fitMode = fitModeInput.value;
    const format = exportFormatInput.value;
    
    for (const data of filesData) {
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        
        ctx.clearRect(0, 0, targetW, targetH);
        
        const imgW = data.imgElement.width;
        const imgH = data.imgElement.height;
        
        let drawX = 0, drawY = 0, drawW = targetW, drawH = targetH;
        
        if (fitMode === 'contain' || fitMode === 'cover') {
            const scaleX = targetW / imgW;
            const scaleY = targetH / imgH;
            const scale = fitMode === 'contain' ? Math.min(scaleX, scaleY) : Math.max(scaleX, scaleY);
            
            drawW = imgW * scale;
            drawH = imgH * scale;
            drawX = (targetW - drawW) / 2;
            drawY = (targetH - drawH) / 2;
        } 
        
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        
        ctx.drawImage(data.imgElement, drawX, drawY, drawW, drawH);
        
        const blob = await new Promise(resolve => canvas.toBlob(resolve, format, 1.0));
        
        let finalBlob = blob;
        if (format === 'image/png') {
            const arrayBuffer = await blob.arrayBuffer();
            const rewrittenBuffer = rewritePngDpi(arrayBuffer, dpi);
            finalBlob = new Blob([rewrittenBuffer], { type: 'image/png' });
        }
        
        data.processedBlob = finalBlob;
        data.previewUrl = URL.createObjectURL(finalBlob);
        
        createPreviewCard(data);
    }
}

function createPreviewCard(data) {
    const ext = exportFormatInput.value === 'image/png' ? 'png' : 'webp';
    const baseName = data.originalName.replace(/\.[^/.]+$/, "");
    const downloadName = `${baseName}_${widthInput.value}x${heightInput.value}.${ext}`;
    
    const card = document.createElement('div');
    card.className = 'preview-card';
    
    card.innerHTML = `
        <button class="remove-btn" onclick="removeImage('${data.id}')">
            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
        <div class="preview-image-container">
            <img src="${data.previewUrl}" alt="Preview">
        </div>
        <div class="preview-info">
            <div class="preview-name" title="${downloadName}">${downloadName}</div>
            <div class="preview-meta">${(data.processedBlob.size / 1024).toFixed(1)} KB</div>
        </div>
        <button class="download-single-btn" onclick="downloadSingle('${data.id}', '${downloadName}')">Download</button>
    `;
    
    gallery.appendChild(card);
}

window.removeImage = function(id) {
    filesData = filesData.filter(d => d.id !== id);
    processAllImages();
};

window.downloadSingle = function(id, filename) {
    const data = filesData.find(d => d.id === id);
    if (!data) return;
    
    const a = document.createElement('a');
    a.href = data.previewUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
};

async function downloadZip() {
    if (filesData.length === 0) return;
    
    const zip = new JSZip();
    const ext = exportFormatInput.value === 'image/png' ? 'png' : 'webp';
    
    for (const data of filesData) {
        const baseName = data.originalName.replace(/\.[^/.]+$/, "");
        const downloadName = `${baseName}_${widthInput.value}x${heightInput.value}.${ext}`;
        zip.file(downloadName, data.processedBlob);
    }
    
    const zipBlob = await zip.generateAsync({type:"blob"});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(zipBlob);
    a.download = "pixel_perfect_images.zip";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}

// DPI Rewrite Logic
const crcTable = [];
for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
        c = ((c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1));
    }
    crcTable[n] = c;
}

function crc32(data) {
    let crc = 0 ^ (-1);
    for (let i = 0; i < data.length; i++) {
        crc = (crc >>> 8) ^ crcTable[(crc ^ data[i]) & 0xFF];
    }
    return (crc ^ (-1)) >>> 0;
}

function rewritePngDpi(pngBuffer, dpi) {
    const dpm = Math.round(dpi / 0.0254);
    const view = new DataView(pngBuffer);
    const uint8View = new Uint8Array(pngBuffer);
    
    const signature = [137, 80, 78, 71, 13, 10, 26, 10];
    for (let i = 0; i < 8; i++) {
        if (uint8View[i] !== signature[i]) return pngBuffer; 
    }
    
    let offset = 8;
    let chunks = [];
    
    while (offset < pngBuffer.byteLength) {
        const length = view.getUint32(offset);
        const type = String.fromCharCode(
            uint8View[offset + 4], uint8View[offset + 5],
            uint8View[offset + 6], uint8View[offset + 7]
        );
        const crcOffset = offset + 8 + length;
        
        chunks.push({
            type,
            length,
            start: offset,
            end: crcOffset + 4
        });
        
        offset = crcOffset + 4;
    }
    
    const physChunkLength = 9;
    const physChunkBuffer = new ArrayBuffer(8 + physChunkLength + 4);
    const physView = new DataView(physChunkBuffer);
    const physUint8 = new Uint8Array(physChunkBuffer);
    
    physView.setUint32(0, physChunkLength);
    physUint8[4] = 112; physUint8[5] = 72; physUint8[6] = 89; physUint8[7] = 115;
    physView.setUint32(8, dpm);
    physView.setUint32(12, dpm);
    physUint8[16] = 1;
    physView.setUint32(17, crc32(physUint8.slice(4, 17)));
    
    const ihdrChunk = chunks.find(c => c.type === 'IHDR');
    if (!ihdrChunk) return pngBuffer; 
    
    const chunksToKeep = chunks.filter(c => c.type !== 'pHYs');
    const newTotalSize = chunksToKeep.reduce((sum, c) => sum + (c.end - c.start), 0) + 8 + physChunkBuffer.byteLength;
    const newBuffer = new ArrayBuffer(newTotalSize);
    const newUint8 = new Uint8Array(newBuffer);
    
    newUint8.set(new Uint8Array(pngBuffer, 0, 8), 0);
    let currentOffset = 8;
    
    for (const chunk of chunksToKeep) {
        newUint8.set(new Uint8Array(pngBuffer, chunk.start, chunk.end - chunk.start), currentOffset);
        currentOffset += (chunk.end - chunk.start);
        
        if (chunk.type === 'IHDR') {
            newUint8.set(physUint8, currentOffset);
            currentOffset += physChunkBuffer.byteLength;
        }
    }
    
    return newBuffer;
}
