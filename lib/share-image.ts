/** Carte de résultat 1080 × 1350 (4:5), dessinée dans le navigateur avec Canvas. Rien n'est envoyé. */
export interface ShareImage {
  title: string;
  value: string;
  note?: string;
  /** Répartition : dessinée en barre avec sa légende. */
  split?: { label: string; value: number; display: string; tone: 'green' | 'blue' | 'amber' }[];
  rows?: { label: string; value: string }[];
}

const W = 1080;
const H = 1350;
const PAD = 88;
const INNER = W - PAD * 2;
const COLOR = { bg: '#0f172a', text: '#ffffff', muted: '#cbd5e1', line: '#334155', track: '#1e293b', green: '#10b981', blue: '#3b82f6', amber: '#d97706' };

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const lines: string[] = [];
  let line = '';
  // Les espaces insécables restent soudées : « 1 200 € » n'est jamais coupé.
  for (const word of text.split(/[ \n]+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  return line ? [...lines, line] : lines;
}

function drawLogo(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 32, size / 32);
  ctx.fillStyle = COLOR.track;
  ctx.beginPath();
  ctx.roundRect(0, 0, 32, 32, 7);
  ctx.fill();
  ctx.strokeStyle = COLOR.text;
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke(new Path2D('M10 7v18M22 7 11 16l11 9'));
  ctx.fillStyle = COLOR.green;
  ctx.beginPath();
  ctx.arc(23.5, 16, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export async function renderShareImage(data: ShareImage): Promise<Blob> {
  await document.fonts.ready;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas indisponible');

  const family = getComputedStyle(document.body).fontFamily;
  const font = (weight: number, size: number) => { ctx.font = `${weight} ${size}px ${family}`; };
  /** Réduit la taille jusqu'à tenir en `max` lignes, dessine et renvoie la position suivante. */
  const block = (text: string, y: number, o: { weight: number; size: number; min: number; max: number; color: string }) => {
    let size = o.size;
    let lines: string[];
    do {
      font(o.weight, size);
      lines = wrap(ctx, text, INNER);
      if (lines.length <= o.max && lines.every((l) => ctx.measureText(l).width <= INNER)) break;
      size -= 4;
    } while (size > o.min);
    ctx.fillStyle = o.color;
    for (const l of lines.slice(0, o.max)) {
      y += size;
      ctx.fillText(l, PAD, y, INNER);
      y += size * 0.24;
    }
    return y;
  };

  ctx.fillStyle = COLOR.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = COLOR.green;
  ctx.fillRect(0, 0, W, 14);

  drawLogo(ctx, PAD, 96, 76);
  font(800, 46);
  ctx.fillStyle = COLOR.text;
  ctx.fillText('Kalkulo', PAD + 98, 151);

  let y = block(data.title, 268, { weight: 500, size: 44, min: 30, max: 2, color: COLOR.muted });
  y = block(data.value, y + 18, { weight: 800, size: 128, min: 52, max: 2, color: COLOR.text });
  if (data.note) y = block(data.note, y + 18, { weight: 400, size: 36, min: 28, max: 3, color: COLOR.muted });

  y += 56;
  const total = data.split?.reduce((sum, p) => sum + p.value, 0) ?? 0;
  if (data.split && total > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(PAD, y, INNER, 32, 16);
    ctx.clip();
    ctx.fillStyle = COLOR.track;
    ctx.fillRect(PAD, y, INNER, 32);
    let x = PAD;
    for (const p of data.split.filter((s) => s.value > 0)) {
      const width = (p.value / total) * INNER;
      ctx.fillStyle = COLOR[p.tone];
      ctx.fillRect(x, y, Math.max(width - 5, 3), 32);
      x += width;
    }
    ctx.restore();
    y += 48;
  }

  const rows: { label: string; text: string; color?: string }[] = [
    ...(total > 0 && data.split ? data.split.map((p) => ({ label: p.label, text: p.display, color: COLOR[p.tone] })) : []),
    ...(data.rows ?? []).map((r) => ({ label: r.label, text: r.value })),
  ];
  for (const row of rows) {
    if (y + 76 > H - 220) break;
    y += 76;
    if (row.color) {
      ctx.fillStyle = row.color;
      ctx.beginPath();
      ctx.arc(PAD + 13, y - 38, 13, 0, Math.PI * 2);
      ctx.fill();
    }
    const left = PAD + (row.color ? 42 : 0);
    font(600, 36);
    ctx.fillStyle = COLOR.text;
    ctx.textAlign = 'right';
    ctx.fillText(row.text, W - PAD, y - 26);
    const taken = ctx.measureText(row.text).width;
    ctx.textAlign = 'left';
    font(400, 34);
    ctx.fillStyle = COLOR.muted;
    ctx.fillText(row.label, left, y - 26, W - PAD - taken - 24 - left);
    ctx.fillStyle = COLOR.line;
    ctx.fillRect(PAD, y - 1, INNER, 2);
  }

  font(500, 34);
  ctx.fillStyle = COLOR.muted;
  ctx.fillText('Faites le calcul avec vos chiffres, gratuitement :', PAD, H - 142);
  font(800, 60);
  ctx.fillStyle = COLOR.green;
  ctx.fillText('monkalkulo.com', PAD, H - 72);

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Image vide'))), 'image/png'),
  );
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
