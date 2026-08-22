const fs = require('fs');
const path = require('path');
const svc = require('../services/hookStudioService');
const settings = require('../services/settingsService');

(async () => {
  try {
    // pick a sample storyboard (fallback)
    const fb = svc.fallbackStoryboard('ตัวอย่างสินค้า', 'หยุดก่อน! ดูนี่ก่อน');
    const imagesDir = path.join(__dirname, '..', 'storage', 'hook_studio');
    let imagePaths = [];
    if (fs.existsSync(imagesDir)) {
      const files = fs.readdirSync(imagesDir).filter((f) => /\.(jpe?g|png|webp|gif)$/i.test(f));
      if (files.length) imagePaths = [path.join(imagesDir, files[0])];
    }

    const prompt = svc.buildStoryboardInfographicPrompt({
      scenes: fb,
      productName: 'ตัวอย่างสินค้า',
      platform: 'tiktok',
      hookScript: 'หยุดก่อน! ดูนี่ก่อน',
      customPrompt: '',
    });

    console.log('--- Prompt (first 4000 chars) ---');
    console.log(prompt.slice(0, 4000));
    console.log('\n--- Prompt length:', prompt.length);

    console.log('\n--- Image parts check ---');
    if (imagePaths.length === 0) {
      console.log('No reference images found in storage/hook_studio');
    } else {
      console.log('Using image:', imagePaths[0]);
      const parts = svc.buildImageParts ? svc.buildImageParts(imagePaths) : null;
      if (!parts) console.log('buildImageParts not exported; cannot inspect parts directly');
      else {
        console.log('Parts count:', parts.length);
        for (const p of parts) {
          if (p.inlineData) console.log('Inline data mime:', p.inlineData.mimeType, 'bytes:', (p.inlineData.data || '').length);
          else console.log('Text part:', (p.text || '').slice(0, 120));
        }
      }
    }
  } catch (err) {
    console.error('Error:', err.message);
    console.error(err);
    process.exit(1);
  }
})();
