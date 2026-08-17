const CLIPS_PER_VIDEO = 3;

const TEMPLATE_STRUCTURE = [
  {
    label: 'hook',
    template: (p) =>
      `Close-up shot of ${p.name} on a clean white surface, dramatic lighting, product reveal moment, Thai text overlay showing "${p.name}", vertical 9:16 format, cinematic quality`,
  },
  {
    label: 'showcase',
    template: (p) =>
      `Hands demonstrating ${p.name} in use, showing key features, smooth camera movement, warm lifestyle setting, price tag "${p.price} บาท" visible, vertical 9:16 format`,
  },
  {
    label: 'cta',
    template: (p) =>
      `Split screen showing ${p.name} with glowing "กดลิงก์ในไบโอ" call-to-action text, upbeat energy, confetti particles, vertical 9:16 format, engaging ending`,
  },
];

function buildPrompt(product) {
  return TEMPLATE_STRUCTURE.slice(0, CLIPS_PER_VIDEO).map((t) => ({
    label: t.label,
    prompt: t.template(product),
  }));
}

module.exports = { buildPrompt, CLIPS_PER_VIDEO };
