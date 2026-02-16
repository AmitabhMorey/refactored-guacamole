// Configure PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// State management
let selectedFiles = [];
let convertedImages = [];
let totalPages = 0;

// DOM Elements
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const fileList = document.getElementById('fileList');
const filesContainer = document.getElementById('filesContainer');
const clearBtn = document.getElementById('clearBtn');
const actionButtons = document.getElementById('actionButtons');
const convertBtn = document.getElementById('convertBtn');
const uploadSection = document.getElementById('uploadSection');
const conversionSection = document.getElementById('conversionSection');
const conversionList = document.getElementById('conversionList');
const downloadSection = document.getElementById('downloadSection');
const downloadBtn = document.getElementById('downloadBtn');
const convertMoreBtn = document.getElementById('convertMoreBtn');
const progressText = document.getElementById('progressText');
const progressPercent = document.getElementById('progressPercent');
const overallProgress = document.getElementById('overallProgress');
const totalFilesEl = document.getElementById('totalFiles');
const totalImagesEl = document.getElementById('totalImages');

// Event Listeners
uploadArea.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', handleFileSelect);
clearBtn.addEventListener('click', clearFiles);
convertBtn.addEventListener('click', startConversion);
downloadBtn.addEventListener('click', downloadZip);
convertMoreBtn.addEventListener('click', resetApp);

// Drag and drop
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('drag-over');
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('drag-over');
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('drag-over');
    const files = Array.from(e.dataTransfer.files).filter(file => file.type === 'application/pdf');
    handleFiles(files);
});

// File handling
function handleFileSelect(e) {
    const files = Array.from(e.target.files);
    handleFiles(files);
}

function handleFiles(files) {
    // Limit to 20 files
    const remainingSlots = 20 - selectedFiles.length;
    const filesToAdd = files.slice(0, remainingSlots);

    selectedFiles = [...selectedFiles, ...filesToAdd];
    updateFileList();

    if (selectedFiles.length > 0) {
        fileList.style.display = 'block';
        actionButtons.style.display = 'flex';
    }
}

function updateFileList() {
    filesContainer.innerHTML = '';

    selectedFiles.forEach((file, index) => {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        fileItem.innerHTML = `
            <div class="file-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14 2 14 8 20 8"></polyline>
                </svg>
            </div>
            <div class="file-info">
                <div class="file-name">${file.name}</div>
                <div class="file-size">${formatFileSize(file.size)}</div>
            </div>
            <button class="file-remove" onclick="removeFile(${index})">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
            </button>
        `;
        filesContainer.appendChild(fileItem);
    });
}

function removeFile(index) {
    selectedFiles.splice(index, 1);
    updateFileList();

    if (selectedFiles.length === 0) {
        fileList.style.display = 'none';
        actionButtons.style.display = 'none';
    }
}

function clearFiles() {
    selectedFiles = [];
    fileInput.value = '';
    fileList.style.display = 'none';
    actionButtons.style.display = 'none';
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Conversion process
async function startConversion() {
    // Hide upload section, show conversion section
    uploadSection.style.display = 'none';
    conversionSection.style.display = 'block';

    // Reset state
    convertedImages = [];
    totalPages = 0;
    conversionList.innerHTML = '';

    // Process each file
    let processedFiles = 0;

    for (const file of selectedFiles) {
        await convertPdfToImages(file, processedFiles);
        processedFiles++;
        updateOverallProgress(processedFiles, selectedFiles.length);
    }

    // Show download section
    setTimeout(() => {
        conversionSection.style.display = 'none';
        downloadSection.style.display = 'block';
        totalFilesEl.textContent = selectedFiles.length;
        totalImagesEl.textContent = totalPages;
    }, 500);
}

async function convertPdfToImages(file, fileIndex) {
    // Create conversion item UI
    const conversionItem = document.createElement('div');
    conversionItem.className = 'conversion-item';
    conversionItem.id = `conversion-${fileIndex}`;
    conversionItem.innerHTML = `
        <div class="conversion-item-header">
            <div class="conversion-status processing">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="12" y1="2" x2="12" y2="6"></line>
                    <line x1="12" y1="18" x2="12" y2="22"></line>
                    <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line>
                    <line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line>
                    <line x1="2" y1="12" x2="6" y2="12"></line>
                    <line x1="18" y1="12" x2="22" y2="12"></line>
                    <line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line>
                    <line x1="16.24" y1="7.76" x2="19.07" y2="4.93"></line>
                </svg>
            </div>
            <div class="conversion-name">${file.name}</div>
            <div class="conversion-pages" id="pages-${fileIndex}">Processing...</div>
        </div>
        <div class="progress-bar">
            <div class="progress-fill" id="progress-${fileIndex}" style="width: 0%"></div>
        </div>
    `;
    conversionList.appendChild(conversionItem);

    try {
        // Load PDF
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        const numPages = pdf.numPages;

        // Update pages count
        document.getElementById(`pages-${fileIndex}`).textContent = `${numPages} page${numPages > 1 ? 's' : ''}`;

        // Convert each page
        const fileName = file.name.replace('.pdf', '');

        for (let pageNum = 1; pageNum <= numPages; pageNum++) {
            const page = await pdf.getPage(pageNum);
            const imageData = await renderPageToImage(page);

            convertedImages.push({
                name: `${fileName}_page_${pageNum}.jpg`,
                data: imageData
            });

            totalPages++;

            // Update progress
            const progress = (pageNum / numPages) * 100;
            document.getElementById(`progress-${fileIndex}`).style.width = `${progress}%`;
        }

        // Mark as complete
        const statusEl = conversionItem.querySelector('.conversion-status');
        statusEl.classList.remove('processing');
        statusEl.classList.add('complete');
        statusEl.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
        `;

    } catch (error) {
        console.error('Error converting PDF:', error);
        document.getElementById(`pages-${fileIndex}`).textContent = 'Error';
    }
}

async function renderPageToImage(page) {
    // Set scale for high quality (2x for 300 DPI equivalent)
    const scale = 2.0;
    const viewport = page.getViewport({ scale });

    // Create canvas
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.width = viewport.width;
    canvas.height = viewport.height;

    // Render PDF page to canvas
    await page.render({
        canvasContext: context,
        viewport: viewport
    }).promise;

    // Convert canvas to JPEG blob with high quality
    return new Promise((resolve) => {
        canvas.toBlob((blob) => {
            resolve(blob);
        }, 'image/jpeg', 0.95); // 95% quality
    });
}

function updateOverallProgress(completed, total) {
    const percent = Math.round((completed / total) * 100);
    progressText.textContent = `${completed} of ${total} files converted`;
    progressPercent.textContent = `${percent}%`;
    overallProgress.style.width = `${percent}%`;
}

// ZIP generation and download
async function downloadZip() {
    downloadBtn.disabled = true;
    downloadBtn.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="2" x2="12" y2="6"></line>
            <line x1="12" y1="18" x2="12" y2="22"></line>
            <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line>
            <line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line>
            <line x1="2" y1="12" x2="6" y2="12"></line>
            <line x1="18" y1="12" x2="22" y2="12"></line>
            <line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line>
            <line x1="16.24" y1="7.76" x2="19.07" y2="4.93"></line>
        </svg>
        Creating ZIP...
    `;

    try {
        const zip = new JSZip();

        // Add all images to ZIP root folder
        convertedImages.forEach(image => {
            zip.file(image.name, image.data);
        });

        // Generate ZIP file
        const zipBlob = await zip.generateAsync({ type: 'blob' });

        // Create download link
        const url = URL.createObjectURL(zipBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `converted_images_${Date.now()}.zip`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        // Reset button
        downloadBtn.disabled = false;
        downloadBtn.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="7 10 12 15 17 10"></polyline>
                <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            Download ZIP
        `;
    } catch (error) {
        console.error('Error creating ZIP:', error);
        alert('Error creating ZIP file. Please try again.');
        downloadBtn.disabled = false;
    }
}

// Reset app
function resetApp() {
    selectedFiles = [];
    convertedImages = [];
    totalPages = 0;
    fileInput.value = '';

    downloadSection.style.display = 'none';
    uploadSection.style.display = 'block';
    fileList.style.display = 'none';
    actionButtons.style.display = 'none';
}
