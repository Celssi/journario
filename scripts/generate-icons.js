const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const sizes = [72, 96, 128, 144, 152, 192, 384, 512];
const faviconSizes = [16, 32, 48, 64, 128, 256];
const outputDir = path.join(__dirname, '../public/icons');

// Create output directory if it doesn't exist
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Create a notebook-like SVG icon
const svgIcon = `
<svg width="512" height="512" viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg">
  <!-- Background circle -->
  <circle cx="256" cy="256" r="256" fill="#4F46E5"/>
  
  <!-- Notebook -->
  <rect x="156" y="132" width="200" height="248" rx="8" fill="white"/>
  
  <!-- Notebook binding -->
  <rect x="156" y="132" width="24" height="248" rx="8" fill="#E5E7EB"/>
  
  <!-- Lines -->
  <g stroke="#E5E7EB" stroke-width="2">
    <line x1="200" y1="172" x2="336" y2="172"/>
    <line x1="200" y1="212" x2="336" y2="212"/>
    <line x1="200" y1="252" x2="336" y2="252"/>
    <line x1="200" y1="292" x2="336" y2="292"/>
    <line x1="200" y1="332" x2="336" y2="332"/>
    <line x1="200" y1="372" x2="336" y2="372"/>
  </g>
  
  <!-- Decorative elements -->
  <circle cx="180" cy="152" r="4" fill="#4F46E5"/>
  <circle cx="180" cy="192" r="4" fill="#4F46E5"/>
  <circle cx="180" cy="232" r="4" fill="#4F46E5"/>
  <circle cx="180" cy="272" r="4" fill="#4F46E5"/>
  <circle cx="180" cy="312" r="4" fill="#4F46E5"/>
  <circle cx="180" cy="352" r="4" fill="#4F46E5"/>
</svg>
`;

// Save the SVG temporarily
const tempSvgPath = path.join(outputDir, 'temp.svg');
fs.writeFileSync(tempSvgPath, svgIcon);

// Generate PWA icons
Promise.all([
  // Generate PWA icons
  ...sizes.map(size =>
    sharp(tempSvgPath)
      .resize(size, size)
      .png()
      .toFile(path.join(outputDir, `icon-${size}x${size}.png`))
  ),
  // Generate favicons
  ...faviconSizes.map(size =>
    sharp(tempSvgPath)
      .resize(size, size)
      .png()
      .toFile(path.join(outputDir, `favicon-${size}x${size}.png`))
  ),
  // Generate ICO file (multi-size)
  sharp(tempSvgPath).resize(256, 256).toFile(path.join(outputDir, 'favicon.ico')),
])
  .then(() => {
    // Clean up temporary file
    fs.unlinkSync(tempSvgPath);
    console.log('All icons generated successfully!');
  })
  .catch(err => {
    console.error('Error generating icons:', err);
  });
