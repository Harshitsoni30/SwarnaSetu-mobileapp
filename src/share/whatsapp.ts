import { Platform, Share } from 'react-native';

export type ShareRow = {
  label: string;
  value: string;
};

export type ShareCard = {
  title: string;
  rows: ShareRow[];
  highlightLabel: string;
  highlightValue: string;
};

export type WhatsAppResult = 'shared' | 'attach';

const WIDTH = 800;
const ROW = 64;

export function whatsappLink(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export async function shareOnWhatsApp(card: ShareCard, caption: string): Promise<WhatsAppResult> {
  if (Platform.OS !== 'web') {
    await Share.share({ message: caption });
    return 'shared';
  }
  const file = await cardFile(card);
  if (file && canShareFile(file)) {
    await navigator.share({ files: [file], text: caption, title: card.title });
    return 'shared';
  }
  if (file) {
    saveFile(file);
  }
  window.open(whatsappLink(caption), '_blank', 'noopener,noreferrer');
  return file ? 'attach' : 'shared';
}

function canShareFile(file: File): boolean {
  return typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] });
}

async function cardFile(card: ShareCard): Promise<File | null> {
  const blob = await drawCard(card);
  return blob === null ? null : new File([blob], 'swarnasetu.png', { type: 'image/png' });
}

function saveFile(file: File): void {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  link.click();
  URL.revokeObjectURL(url);
}

function drawCard(card: ShareCard): Promise<Blob | null> {
  if (typeof document === 'undefined') {
    return Promise.resolve(null);
  }
  const canvas = document.createElement('canvas');
  const height = 168 + card.rows.length * ROW + 120;
  canvas.width = WIDTH;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (context === null) {
    return Promise.resolve(null);
  }
  paintCard(context, card, height);
  return new Promise(resolve => canvas.toBlob(blob => resolve(blob), 'image/png'));
}

function paintCard(context: CanvasRenderingContext2D, card: ShareCard, height: number): void {
  context.fillStyle = '#FBF6EC';
  context.fillRect(0, 0, WIDTH, height);
  context.fillStyle = '#12382C';
  context.fillRect(0, 0, WIDTH, 92);
  context.fillStyle = '#E4C56A';
  context.font = '700 28px Georgia';
  context.fillText('SwarnaSetu', 36, 56);
  context.fillStyle = '#16362C';
  context.font = '700 32px Georgia';
  context.fillText(card.title, 36, 146);
  card.rows.forEach((row, index) => paintRow(context, row, 190 + index * ROW));
  paintHighlight(context, card, 190 + card.rows.length * ROW);
}

function paintRow(context: CanvasRenderingContext2D, row: ShareRow, top: number): void {
  context.strokeStyle = '#E6D5B8';
  context.beginPath();
  context.moveTo(36, top);
  context.lineTo(WIDTH - 36, top);
  context.stroke();
  context.fillStyle = '#16362C';
  context.font = '24px Georgia';
  context.fillText(row.label, 36, top + 40);
  context.font = '700 24px Inter';
  context.textAlign = 'right';
  context.fillText(row.value, WIDTH - 36, top + 40);
  context.textAlign = 'left';
}

function paintHighlight(context: CanvasRenderingContext2D, card: ShareCard, top: number): void {
  context.fillStyle = '#F3E4BE';
  context.fillRect(24, top + 8, WIDTH - 48, 78);
  context.fillStyle = '#16362C';
  context.font = '700 26px Georgia';
  context.fillText(card.highlightLabel, 40, top + 56);
  context.font = '700 26px Inter';
  context.textAlign = 'right';
  context.fillText(card.highlightValue, WIDTH - 40, top + 56);
  context.textAlign = 'left';
}
