/**
 * Generates iOS app icon in Expo Go style: white rounded square with logo centered.
 * - 1024x1024 output
 * - Rounded rectangle shape (squircle-like corners)
 * - No transparent areas (solid white behind logo)
 * Run: node scripts/generate-app-icon.js
 */

const path = require('path');
const fs = require('fs');

const projectRoot = path.resolve(__dirname, '..');
const sourcePng = path.join(projectRoot, 'assets/images/HB-App-Icon.png');
const iosIconPath = path.join(
  projectRoot,
  'ios/HeiBuddy/Images.xcassets/AppIcon.appiconset/App-Icon-1024x1024@1x.png'
);

const SIZE = 1024;
const BACKGROUND = '#FFFFFF';
// Expo Go–style corner radius (~20% of size = rounded square)
const CORNER_RADIUS = Math.round(SIZE * 0.20); // ~205px for 1024
// Slight oversize so blue covers top/bottom edges (no thin white lines)
const LOGO_OVERSIZE = 8;

async function main() {
  let sharp;
  try {
    sharp = require('sharp');
  } catch {
    console.error('Run: npm install --save-dev sharp');
    process.exit(1);
  }

  if (!fs.existsSync(sourcePng)) {
    console.error('Icon not found:', sourcePng);
    process.exit(1);
  }

  const iosDir = path.dirname(iosIconPath);
  if (!fs.existsSync(iosDir)) {
    console.error('iOS AppIcon folder not found:', iosDir);
    process.exit(1);
  }

  const canvasSize = SIZE + LOGO_OVERSIZE;
  const cropOffset = Math.floor(LOGO_OVERSIZE / 2);
  const logo = await sharp(sourcePng)
    .resize(canvasSize, canvasSize)
    .flatten({ background: BACKGROUND })
    .png()
    .toBuffer();

  const roundedRectSvg = `
<svg width="${canvasSize}" height="${canvasSize}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${canvasSize}" height="${canvasSize}" rx="${Math.round(CORNER_RADIUS * canvasSize / SIZE)}" ry="${Math.round(CORNER_RADIUS * canvasSize / SIZE)}" fill="${BACKGROUND}"/>
</svg>`;

  const mask = await sharp(Buffer.from(roundedRectSvg))
    .png()
    .toBuffer();

  const iconWithWhite = await sharp({
    create: {
      width: canvasSize,
      height: canvasSize,
      channels: 4,
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    },
  })
    .png()
    .composite([{ input: logo, left: 0, top: 0 }])
    .toBuffer();

  const roundedIcon = await sharp(iconWithWhite)
    .composite([{ input: mask, blend: 'dest-in' }])
    .flatten({ background: BACKGROUND })
    .png()
    .toBuffer();

  await sharp(roundedIcon)
    .extract({ left: cropOffset, top: cropOffset, width: SIZE, height: SIZE })
    .png()
    .toFile(iosIconPath);

  console.log(`Expo Go–style icon (radius ${CORNER_RADIUS}px) written to iOS AppIcon set`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
