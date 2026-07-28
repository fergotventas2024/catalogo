import QRCode from 'qrcode';

interface DownloadQROptions {
  url: string;
  title: string;
  subtitle: string;
  badgeText: string;
  badgeColor: string; // e.g. '#fbbf24' or '#eab308'
  filename: string;
}

export async function generateQRDataUrl(url: string, size = 300): Promise<string> {
  return await QRCode.toDataURL(url, {
    width: size,
    margin: 1,
    color: {
      dark: '#0f172a',
      light: '#ffffff',
    },
    errorCorrectionLevel: 'H',
  });
}

export async function downloadFormattedQRCode({
  url,
  title,
  subtitle,
  badgeText,
  badgeColor,
  filename,
}: DownloadQROptions): Promise<void> {
  const width = 800;
  const height = 1000;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background
  ctx.fillStyle = '#090d16'; // slate-950
  ctx.fillRect(0, 0, width, height);

  // Top Yellow Accent Line
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, width, 12);

  // Outer Border Box
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 4;
  ctx.strokeRect(30, 40, width - 60, height - 80);

  // Header Brand Name
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 38px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FERGOT', width / 2, 100);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 16px sans-serif';
  ctx.fillText('INDUSTRIA FERRETERA', width / 2, 130);

  // Title
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 28px sans-serif';
  ctx.fillText(title, width / 2, 185);

  // Badge Container
  const badgeWidth = 320;
  const badgeHeight = 44;
  const badgeX = (width - badgeWidth) / 2;
  const badgeY = 210;

  ctx.fillStyle = `${badgeColor}20`; // translucent
  ctx.lineWidth = 2;
  ctx.strokeStyle = badgeColor;
  
  // Rounded badge
  const ctxAny = ctx as any;
  ctx.beginPath();
  if (typeof ctxAny.roundRect === 'function') {
    ctxAny.roundRect(badgeX, badgeY, badgeWidth, badgeHeight, 12);
  } else {
    ctx.rect(badgeX, badgeY, badgeWidth, badgeHeight);
  }
  ctx.fill();
  ctx.stroke();

  // Badge Text
  ctx.fillStyle = badgeColor;
  ctx.font = '900 18px sans-serif';
  ctx.fillText(badgeText, width / 2, badgeY + 28);

  // Generate QR Code Image
  const qrDataUrl = await generateQRDataUrl(url, 440);
  const qrImg = new Image();

  await new Promise<void>((resolve, reject) => {
    qrImg.onload = () => resolve();
    qrImg.onerror = reject;
    qrImg.src = qrDataUrl;
  });

  // White Card for QR Code
  const qrCardSize = 480;
  const qrCardX = (width - qrCardSize) / 2;
  const qrCardY = 285;

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  if (typeof ctxAny.roundRect === 'function') {
    ctxAny.roundRect(qrCardX, qrCardY, qrCardSize, qrCardSize, 24);
  } else {
    ctx.rect(qrCardX, qrCardY, qrCardSize, qrCardSize);
  }
  ctx.fill();

  // Draw QR Image inside card
  const qrImgSize = 420;
  const qrImgX = (width - qrImgSize) / 2;
  const qrImgY = qrCardY + (qrCardSize - qrImgSize) / 2;
  ctx.drawImage(qrImg, qrImgX, qrImgY, qrImgSize, qrImgSize);

  // Subtitle / Instruction below QR
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 20px sans-serif';
  ctx.fillText(subtitle, width / 2, 810);

  ctx.fillStyle = '#64748b';
  ctx.font = '500 15px sans-serif';
  ctx.fillText('Escanea con la cámara de tu celular para consultar el catálogo', width / 2, 845);

  // Footer URL
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 16px monospace';
  ctx.fillText(url, width / 2, 920);

  // Download Action
  const downloadLink = document.createElement('a');
  downloadLink.download = filename;
  downloadLink.href = canvas.toDataURL('image/png');
  downloadLink.click();
}
