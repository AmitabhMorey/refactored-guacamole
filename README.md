# PDF to JPG Converter

A professional, privacy-focused web application for converting multiple PDF files to high-quality JPG images. Built with vanilla JavaScript, this tool runs entirely in your browser with no server uploads required.

![PDF to JPG Converter](https://img.shields.io/badge/PDF-to-JPG-2563eb?style=for-the-badge)
![Privacy First](https://img.shields.io/badge/Privacy-First-059669?style=for-the-badge)
![No Server](https://img.shields.io/badge/100%25-Client--Side-2563eb?style=for-the-badge)

## Features

- **Batch Processing** - Convert up to 20 PDF files simultaneously
- **High Quality** - 2x scale rendering (300 DPI equivalent) with 95% JPEG quality
- **Drag & Drop** - Intuitive interface with drag-and-drop support
- **Real-time Progress** - Track conversion progress for each file
- **ZIP Export** - All converted images packaged in a single downloadable ZIP
- **100% Private** - All processing happens in your browser, no data leaves your device
- **Professional UI** - Clean, business-ready design

## Demo

![Application Interface](screenshot.png)

## Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/pdf-to-jpg-converter.git
   cd pdf-to-jpg-converter
   ```

2. **Open in browser**
   ```bash
   open index.html
   ```
   Or simply double-click `index.html`

3. **Start converting**
   - Drag and drop PDF files or click to browse
   - Click "Convert to JPG"
   - Download your ZIP file with all converted images

## How It Works

1. **Upload** - Select or drag up to 20 PDF files
2. **Convert** - Each PDF page is rendered to high-quality JPG
3. **Download** - All images are packaged in a ZIP file

### Output Structure
```
converted_images_[timestamp].zip
├── document1_page_1.jpg
├── document1_page_2.jpg
├── document2_page_1.jpg
└── ...
```

## Technical Details

### Built With
- **PDF.js** - Mozilla's PDF rendering library
- **JSZip** - Client-side ZIP file generation
- **Canvas API** - High-quality image conversion
- **Vanilla JavaScript** - No frameworks required

### Browser Compatibility
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

### Image Quality Settings
- **Scale**: 2x (equivalent to 300 DPI)
- **JPEG Quality**: 95%
- **Format**: JPEG (.jpg)

## Privacy & Security

🔒 **Your files never leave your device**

- All PDF processing happens locally in your browser
- No server uploads or external API calls
- No data collection or tracking
- Works completely offline (after initial page load)

## File Structure

```
pdf-to-jpg-converter/
├── index.html          # Main application
├── style.css           # Professional UI styles
├── script.js           # Conversion logic
└── README.md           # Documentation
```

## Usage Examples

### Basic Conversion
1. Open `index.html` in your browser
2. Upload PDF files
3. Click "Convert to JPG"
4. Download the ZIP file

### Supported Use Cases
- Converting presentation slides to images
- Extracting pages from documents
- Creating image archives from PDF collections
- Batch processing multiple PDFs at once

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [PDF.js](https://mozilla.github.io/pdf.js/) by Mozilla
- [JSZip](https://stuk.github.io/jszip/) by Stuart Knightley

## Support

If you find this tool useful, please consider giving it a ⭐ on GitHub!

---

**Made with ❤️ for privacy-conscious users**
