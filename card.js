// ==========================================
// 1080 x 1080 High-Appeal "Lucky Amulet / Polaroid" Card Generator
// - Renders Slime HUGE & crystal-clear in the center (pre-framed by caller)
// - Rich candy pastel background, floating sparkle stickers, bold typography
// - Designed for Instagram Story & KakaoTalk sharing
// ==========================================

function hexToRgb(hex) {
  const clean = (hex || '#3af0c6').replace('#', '');
  const num = parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  };
}

function drawSparkleStar(ctx, cx, cy, outerR, innerR, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i / 8) * Math.PI * 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  const lines = [];

  for (let n = 0; n < words.length; n++) {
    const testLine = line ? line + ' ' + words[n] : words[n];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && n > 0) {
      lines.push(line);
      line = words[n];
    } else {
      line = testLine;
    }
  }
  if (line) lines.push(line);

  const totalH = lines.length * lineHeight;
  let startY = y - totalH / 2 + lineHeight / 2;
  lines.forEach((l) => {
    ctx.fillText(l, x, startY);
    startY += lineHeight;
  });
}

export function renderSquareCardCanvas({
  glCanvas,
  slimeColor = '#3af0c6',
  ddayTitle = '2026 연말까지',
  ddayBadge = 'D-31',
  mainQuote = '오늘도 말랑하고 유연하게!',
  subBadge = '말랑이 행운 부적',
  recipeName = '🥤 민트 별사탕 소다'
}) {
  const size = 1080;
  const offCanvas = document.createElement('canvas');
  offCanvas.width = size;
  offCanvas.height = size;
  const ctx = offCanvas.getContext('2d');

  const rgb = hexToRgb(slimeColor);

  // 1. Vibrant Dreamy Candy Gradient Backdrop
  const bgGrad = ctx.createLinearGradient(0, 0, size, size);
  bgGrad.addColorStop(0, `rgb(${Math.min(255, Math.round(rgb.r * 0.45 + 140))}, ${Math.min(255, Math.round(rgb.g * 0.45 + 140))}, ${Math.min(255, Math.round(rgb.b * 0.45 + 140))})`);
  bgGrad.addColorStop(0.5, '#FFF8FA');
  bgGrad.addColorStop(1, `rgb(${Math.min(255, Math.round(rgb.r * 0.55 + 115))}, ${Math.min(255, Math.round(rgb.g * 0.55 + 115))}, ${Math.min(255, Math.round(rgb.b * 0.55 + 115))})`);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, size, size);

  // Decorative Soft Orbs in Corners
  ctx.save();
  ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.28)`;
  ctx.beginPath();
  ctx.arc(130, 150, 220, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 130, 170, 0.22)';
  ctx.beginPath();
  ctx.arc(950, 920, 250, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2. Main Collectible Card Frame with Drop Shadow
  ctx.save();
  ctx.shadowColor = 'rgba(25, 40, 35, 0.14)';
  ctx.shadowBlur = 45;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.beginPath();
  ctx.roundRect(64, 58, size - 128, size - 116, 56);
  ctx.fill();
  ctx.restore();

  // Card Border
  ctx.save();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(64, 58, size - 128, size - 116, 56);
  ctx.stroke();
  ctx.restore();

  // 3. Inner Stage Window (Deep Aurora Twilight Stage so Translucent Slime & Inner 3D Parts Pop Like a Jewel!)
  const stageX = 112;
  const stageY = 235;
  const stageW = size - 224;
  const stageH = 490;

  ctx.save();
  const stageGrad = ctx.createRadialGradient(size / 2, stageY + stageH * 0.54, 20, size / 2, stageY + stageH * 0.54, 430);
  stageGrad.addColorStop(0, `rgb(${Math.min(255, Math.round(rgb.r * 0.35 + 48))}, ${Math.min(255, Math.round(rgb.g * 0.35 + 62))}, ${Math.min(255, Math.round(rgb.b * 0.35 + 104))})`);
  stageGrad.addColorStop(0.52, '#212B4E');
  stageGrad.addColorStop(1, '#141B33');
  ctx.fillStyle = stageGrad;
  ctx.beginPath();
  ctx.roundRect(stageX, stageY, stageW, stageH, 42);
  ctx.fill();

  // Glowing Aura Halo right behind the slime
  const haloGrad = ctx.createRadialGradient(size / 2, stageY + stageH * 0.54, 10, size / 2, stageY + stageH * 0.54, 235);
  haloGrad.addColorStop(0, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.50)`);
  haloGrad.addColorStop(0.6, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.16)`);
  haloGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = haloGrad;
  ctx.beginPath();
  ctx.arc(size / 2, stageY + stageH * 0.54, 235, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.65)`;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(stageX, stageY, stageW, stageH, 42);
  ctx.stroke();
  ctx.restore();

  // Decorative Sparkles inside Stage
  drawSparkleStar(ctx, 195, 315, 24, 9, '#FFD43B');
  drawSparkleStar(ctx, 885, 300, 20, 7, '#FF6B9D');
  drawSparkleStar(ctx, 860, 620, 26, 10, '#FFD43B');
  drawSparkleStar(ctx, 210, 635, 18, 6, '#38BDF8');

  // 4. Top Header: Lucky Stamp Pill + D-Day Title & Giant D-Day Badge
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Top Lucky Ribbon Pill
  ctx.save();
  ctx.fillStyle = '#FFE8F0';
  ctx.strokeStyle = '#FFB3C9';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(size / 2 - 190, 92, 380, 44, 22);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#D6336C';
  ctx.font = '800 22px "Pretendard", sans-serif';
  ctx.fillText(`🍀 ${subBadge} · 행운지수 +999%`, size / 2, 114);
  ctx.restore();

  // D-Day Title & Giant Number side-by-side or stacked bold
  ctx.fillStyle = '#495754';
  ctx.font = '800 32px "Pretendard", sans-serif';
  ctx.fillText(ddayTitle, size / 2 - 115, 185);

  ctx.save();
  ctx.fillStyle = '#12B886';
  ctx.font = '900 68px "Plus Jakarta Sans", "Pretendard", sans-serif';
  ctx.fillText(ddayBadge, size / 2 + 145, 185);
  ctx.restore();

  // 5. Draw Close-up 3D Slime Snapshot HUGE in Center Stage
  if (glCanvas && glCanvas.width > 0 && glCanvas.height > 0) {
    const srcW = glCanvas.width;
    const srcH = glCanvas.height;
    const minSide = Math.min(srcW, srcH);
    const sx = (srcW - minSide) / 2;
    const sy = (srcH - minSide) / 2;

    const targetSize = 520;
    const dx = (size - targetSize) / 2;
    const dy = stageY + (stageH - targetSize) / 2 + 10;
    ctx.drawImage(glCanvas, sx, sy, minSide, minSide, dx, dy, targetSize, targetSize);
  }

  // 6. Floating Character Recipe Name Badge overlapping bottom of stage
  const badgeText = recipeName || '✨ 나만의 반려 말랑이';
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.16)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#1F2927';
  ctx.beginPath();
  ctx.roundRect(size / 2 - 210, stageY + stageH - 32, 420, 62, 31);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 28px "Pretendard", sans-serif';
  ctx.fillText(badgeText, size / 2, stageY + stageH - 1);
  ctx.restore();

  // 7. Bottom Bold Message Card
  ctx.save();
  ctx.fillStyle = '#FFFDF9';
  ctx.strokeStyle = '#E6EFEA';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(112, 775, size - 224, 155, 32);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#1E2624';
  ctx.font = '800 34px "Pretendard", sans-serif';
  wrapText(ctx, `"${mainQuote}"`, size / 2, 852, size - 290, 48);
  ctx.restore();

  // 8. Clean Bottom Brand Footer
  ctx.fillStyle = '#8C9B97';
  ctx.font = '700 22px "Plus Jakarta Sans", "Pretendard", sans-serif';
  ctx.fillText('🫧 말랑이 D-Day 카운트다운 · slime-countdown.netlify.app', size / 2, 968);

  return offCanvas;
}

export async function shareOrDownloadCardCanvas(offCanvas, filename = 'mallang-card.png') {
  return new Promise((resolve) => {
    offCanvas.toBlob(async (blob) => {
      if (!blob) {
        resolve({ ok: false, method: 'none' });
        return;
      }

      const file = new File([blob], filename, { type: 'image/png' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: '말랑이 행운 부적 카드',
            text: '인스타 스토리·카톡으로 말랑이 행운 카드를 보내 보세요! ✨'
          });
          resolve({ ok: true, method: 'share' });
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') {
            resolve({ ok: false, method: 'abort' });
            return;
          }
        }
      }

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
      resolve({ ok: true, method: 'download' });
    }, 'image/png');
  });
}
