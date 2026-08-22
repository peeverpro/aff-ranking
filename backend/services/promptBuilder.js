const { getSetting } = require('./settingsService');

const CLIPS_PER_VIDEO = 3;

const CLIP_SETTING_KEYS = ['prompt.clip.hook', 'prompt.clip.showcase', 'prompt.clip.cta'];

async function buildPrompt(product) {
  const templates = await Promise.all(
    CLIP_SETTING_KEYS.slice(0, CLIPS_PER_VIDEO).map((key, i) =>
      getSetting(key).then((tpl) => ({
        label: ['hook', 'showcase', 'cta'][i] || `clip_${i}`,
        tpl,
      }))
    )
  );

  return templates.map((t) => ({
    label: t.label,
    prompt: String(t.tpl)
      .replace(/\$\{name\}/g, product.name || 'Affiliate Product')
      .replace(/\$\{price\}/g, product.price || ''),
  }));
}

module.exports = { buildPrompt, CLIPS_PER_VIDEO };