import * as THREE from 'three';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function createCoverTexture(brandName: string, anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Rich layered emerald surface
  const bg = ctx.createLinearGradient(0, 0, 768, 1024);
  bg.addColorStop(0, '#0f5e45');
  bg.addColorStop(0.45, '#0b3d2e');
  bg.addColorStop(1, '#062119');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 768, 1024);

  // Subtle top-right mint sheen
  const glow = ctx.createRadialGradient(580, 210, 20, 560, 220, 520);
  glow.addColorStop(0, 'rgba(52, 211, 153, 0.34)');
  glow.addColorStop(0.55, 'rgba(16, 144, 90, 0.08)');
  glow.addColorStop(1, 'rgba(11, 61, 46, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 768, 1024);

  // Fine architectural frame
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.35)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 44, 44, 680, 936, 22);
  ctx.stroke();

  // Inner geometric motif — ascending calm steps
  ctx.strokeStyle = 'rgba(232, 245, 238, 0.14)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(620, 860, 120 + i * 54, Math.PI, Math.PI * 1.65);
    ctx.stroke();
  }

  // Brand top mark
  ctx.fillStyle = '#34D399';
  ctx.font = '600 22px "DM Sans", sans-serif';
  ctx.textBaseline = 'top';
  ctx.fillText(brandName.toUpperCase(), 82, 92);

  ctx.fillStyle = 'rgba(232, 245, 238, 0.65)';
  ctx.font = '500 18px "DM Sans", sans-serif';
  ctx.fillText('79+ PAGE PDF EDITION', 82, 126);

  // Horizontal accent hairline
  ctx.fillStyle = 'rgba(52, 211, 153, 0.6)';
  ctx.fillRect(82, 178, 86, 3);

  // Book main title
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 80px "Bricolage Grotesque", sans-serif';
  ctx.fillText('Interview', 82, 258);
  ctx.fillText('Mastery', 82, 348);
  ctx.fillStyle = '#86EFAC';
  ctx.fillText('Book', 82, 438);

  // Subtitle copy
  ctx.fillStyle = 'rgba(232, 245, 238, 0.88)';
  ctx.font = '400 27px "DM Sans", sans-serif';
  ctx.fillText('265 interview questions', 82, 576);
  ctx.fillText('with sample answers, 5 frameworks,', 82, 616);
  ctx.fillText('30 GD topics & 14-day plan.', 82, 656);

  // Footer rule and badge line
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.fillRect(82, 858, 604, 1.5);

  ctx.fillStyle = '#E8F5EE';
  ctx.font = '500 20px "DM Sans", sans-serif';
  ctx.fillText('For Freshers · Any Field · Any Industry', 82, 886);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createSpineTexture(brandName: string, anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 160, 0);
  grad.addColorStop(0, '#06241b');
  grad.addColorStop(0.5, '#0e523d');
  grad.addColorStop(1, '#06241b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 160, 1024);

  // Embossed mint bands
  ctx.fillStyle = 'rgba(52, 211, 153, 0.48)';
  ctx.fillRect(22, 120, 116, 4);
  ctx.fillRect(22, 900, 116, 4);

  ctx.save();
  ctx.translate(80, 512);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#E8F5EE';
  ctx.font = '600 26px "Bricolage Grotesque", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${brandName}  ·  265 Interview Questions`, 0, 0);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createPageEdgesTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#F3EFE4';
  ctx.fillRect(0, 0, 256, 512);

  for (let x = 0; x < 256; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? 'rgba(130, 120, 98, 0.25)' : 'rgba(255, 255, 255, 0.55)';
    ctx.fillRect(x, 0, 1.5, 512);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createSamplePageTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 880;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FAF8F2';
  ctx.fillRect(0, 0, 640, 880);

  // Subtle top bar
  ctx.fillStyle = '#10905A';
  ctx.font = '600 18px "DM Sans", sans-serif';
  ctx.fillText('SECTION 02  ·  COMPANY FIT', 56, 72);

  ctx.fillStyle = 'rgba(15, 31, 26, 0.12)';
  ctx.fillRect(56, 94, 528, 1.5);

  ctx.fillStyle = '#0F1F1A';
  ctx.font = '700 34px "Bricolage Grotesque", sans-serif';
  ctx.fillText('Q14. Why should we hire', 56, 154);
  ctx.fillText('you as a fresher?', 56, 198);

  // Highlighted answer strip
  ctx.fillStyle = '#E8F5EE';
  drawRoundedRect(ctx, 48, 240, 544, 240, 14);
  ctx.fill();

  ctx.fillStyle = '#0B3D2E';
  ctx.font = '600 15px "DM Sans", sans-serif';
  ctx.fillText('SAMPLE ANSWER', 72, 278);

  ctx.fillStyle = '#0F1F1A';
  ctx.font = '400 22px "DM Sans", sans-serif';
  const lines = [
    '"What I lack in years of experience,',
    'I make up for in preparation,',
    'coachability, and consistency.',
    'In my college project, I tracked',
    'every deadline and helped our',
    'team submit two days early."',
  ];
  lines.forEach((line, i) => {
    ctx.fillText(line, 72, 318 + i * 28);
  });

  // Practical tip
  ctx.fillStyle = '#10905A';
  ctx.font = '700 15px "DM Sans", sans-serif';
  ctx.fillText('WHY THIS WORKS', 56, 536);

  ctx.fillStyle = '#5B6B64';
  ctx.font = '400 20px "DM Sans", sans-serif';
  const tipLines = [
    'Never apologise for being a fresher.',
    'Pair one real college proof with',
    'habits managers trust: clear updates',
    'and calm follow-through.',
  ];
  tipLines.forEach((line, i) => {
    ctx.fillText(line, 56, 574 + i * 28);
  });

  // Checklist footer preview
  ctx.fillStyle = 'rgba(15, 31, 26, 0.1)';
  ctx.fillRect(56, 724, 528, 1.5);
  ctx.fillStyle = '#0F1F1A';
  ctx.font = '500 17px "DM Sans", sans-serif';
  ctx.fillText('STAR check:  Situation  ·  Task  ·  Action  ·  Result', 56, 764);

  ctx.fillStyle = '#5B6B64';
  ctx.font = '400 15px "DM Sans", sans-serif';
  ctx.fillText('Page 06 of 16', 56, 822);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createQuestionCardTexture(
  indexLabel: string,
  text: string,
  category: string,
  anisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 240;
  const ctx = canvas.getContext('2d')!;

  // Dark translucent glass aesthetic
  const grad = ctx.createLinearGradient(0, 0, 512, 240);
  grad.addColorStop(0, '#124e3b');
  grad.addColorStop(1, '#092e23');
  ctx.fillStyle = grad;
  drawRoundedRect(ctx, 4, 4, 504, 232, 24);
  ctx.fill();

  ctx.strokeStyle = 'rgba(52, 211, 153, 0.5)';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 5, 5, 502, 230, 23);
  ctx.stroke();

  ctx.fillStyle = '#34D399';
  ctx.font = '600 18px "DM Sans", sans-serif';
  ctx.fillText(`${indexLabel}  ·  ${category.toUpperCase()}`, 32, 54);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 32px "Bricolage Grotesque", sans-serif';

  // Wrap text to 2 lines cleanly
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 440) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);

  lines.slice(0, 2).forEach((ln, i) => {
    ctx.fillText(ln, 32, 118 + i * 42);
  });

  ctx.fillStyle = 'rgba(232, 245, 238, 0.65)';
  ctx.font = '500 17px "DM Sans", sans-serif';
  ctx.fillText('Tap to see sample answer →', 32, 198);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createGlowSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  grad.addColorStop(0, 'rgba(134, 239, 172, 1)');
  grad.addColorStop(0.28, 'rgba(52, 211, 153, 0.65)');
  grad.addColorStop(0.65, 'rgba(16, 144, 90, 0.16)');
  grad.addColorStop(1, 'rgba(11, 61, 46, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createHaloTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
  grad.addColorStop(0, 'rgba(52, 211, 153, 0.32)');
  grad.addColorStop(0.45, 'rgba(16, 144, 90, 0.12)');
  grad.addColorStop(1, 'rgba(11, 61, 46, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
  grad.addColorStop(0, 'rgba(3, 18, 13, 0.56)');
  grad.addColorStop(0.45, 'rgba(3, 18, 13, 0.22)');
  grad.addColorStop(0.78, 'rgba(3, 18, 13, 0.04)');
  grad.addColorStop(1, 'rgba(3, 18, 13, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
