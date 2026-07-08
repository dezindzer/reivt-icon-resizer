# Pixel Perfect: PNG Resizer & DPI Optimizer

A sleek, purely client-side web application for batch resizing images and manipulating their DPI metadata. Designed to be completely serverless, making it perfect for quick tasks and immediate deployment to GitHub Pages.

## Features

- **Batch Processing**: Drag and drop multiple files at once.
- **Custom Resizing**: Scale images to any exact width and height (defaults to 32x32px).
- **Fit Modes**: Choose how your image is constrained:
  - `Contain`: Letterboxes the image while preserving aspect ratio.
  - `Cover`: Crops the image to completely fill the target dimensions.
  - `Stretch`: Warps the image to fit without respecting aspect ratio.
- **DPI Metadata Injection**: Automatically injects standard PNG `pHYs` chunks directly into the binary blob so that your exported images accurately report the desired physical DPI (e.g., 96 DPI) when opened in professional image editing software.
- **Multiple Output Formats**: Export images in either PNG or WebP format.
- **ZIP Downloads**: Instantly package multiple processed images into a single `.zip` file for download.
- **Premium UI/UX**: Built with a beautiful, responsive dark mode utilizing glassmorphism and subtle micro-animations.

## How to Use Locally

Because this tool relies on pure HTML, CSS, and Vanilla JavaScript with no backend dependencies, you can run it right from your file system.

1. Clone or download this repository.
2. Open `index.html` in any modern web browser.
3. Drag and drop your images to begin processing!

## Hosting on GitHub Pages

You can host this tool online for free using GitHub Pages in under a minute:

1. Create a new repository on GitHub and upload all the files in this folder (`index.html`, `style.css`, `script.js`).
2. Navigate to your repository's **Settings** tab.
3. Click on **Pages** in the left sidebar.
4. Under "Build and deployment" > "Source", select **Deploy from a branch**.
5. Choose the `main` branch (or `master`) and click **Save**.
6. GitHub will provide you with a live URL where your tool is hosted!

## Technologies Used

- **HTML5 Canvas**: Used for image rendering, scaling, and format conversion.
- **Vanilla JavaScript**: Handles all application logic without heavy frameworks.
- **Vanilla CSS**: Custom design system without external CSS libraries.
- **[JSZip](https://stuk.github.io/jszip/)**: A fast, lightweight library (loaded via CDN) to generate `.zip` files directly in the browser.
