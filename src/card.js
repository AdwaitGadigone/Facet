// This file draws the results card you can save as a picture!
// It only uses the mesh, so your actual face is never in it.

import { GROUPS, OVERALL_STATS, getOverall, getStrongest, getFaceShapes, calculatePercentile } from './metrics.js';

const WIDTH = 1080;
const HEIGHT = 1350;

// Draws the face mesh in the middle of a box, no matter where the face was in the video
function drawMesh(ctx, landmarks, [w, h], boxX, boxY, boxSize) {
    const xs = landmarks.map(dot => (1 - dot.x) * w); // 1 - x flips it like a mirror, same as the video
    const ys = landmarks.map(dot => dot.y * h);
    const left = Math.min(...xs);
    const top = Math.min(...ys);
    const faceW = Math.max(...xs) - left;
    const faceH = Math.max(...ys) - top;
    const scale = boxSize / Math.max(faceW, faceH);
    const place = i => [boxX + (boxSize - faceW * scale) / 2 + (xs[i] - left) * scale, boxY + (boxSize - faceH * scale) / 2 + (ys[i] - top) * scale];

    ctx.strokeStyle = 'rgba(0, 255, 136, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    window.FACEMESH_TESSELATION.forEach(([a, b]) => {
        ctx.moveTo(...place(a));
        ctx.lineTo(...place(b));
    });
    ctx.stroke();
}

// Puts the whole card together
export function drawCard(values, landmarks, size) {
    const canvas = document.createElement('canvas');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const ctx = canvas.getContext('2d');
    const { overall, groups } = getOverall(values);

    // Dark background with a soft green glow
    ctx.fillStyle = '#0d0d0d';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    const glow = ctx.createRadialGradient(WIDTH / 2, 380, 40, WIDTH / 2, 380, 620);
    glow.addColorStop(0, 'rgba(0, 255, 136, 0.14)');
    glow.addColorStop(1, 'rgba(0, 255, 136, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    drawMesh(ctx, landmarks, size, 290, 130, 500);

    // Helper to write text
    const write = (text, x, y, font, color, align = 'left') => {
        ctx.font = font;
        ctx.fillStyle = color;
        ctx.textAlign = align;
        ctx.fillText(text, x, y);
    };
    const mono = 'JetBrains Mono, monospace';
    const sans = 'Inter, sans-serif';

    write('Facet', 80, 105, `700 40px ${mono}`, '#ffffff');
    write(`Face shape: ${getFaceShapes(values)[0].name}`, WIDTH - 80, 105, `600 32px ${sans}`, '#a0a0a0', 'right');
    write(`${Math.round(overall)}%`, WIDTH / 2, 800, `700 150px ${mono}`, '#00ff88', 'center');
    write(`Higher than ${calculatePercentile(OVERALL_STATS, overall)}% of faces`, WIDTH / 2, 855, `600 32px ${sans}`, '#a0a0a0', 'center');

    // One bar for every group
    Object.entries(GROUPS).forEach(([key, group], i) => {
        const y = 935 + i * 62;
        write(group.label, 80, y, `600 30px ${sans}`, '#ffffff');
        write(`${Math.round(groups[key])}%`, WIDTH - 80, y, `700 30px ${mono}`, '#ffffff', 'right');
        ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.fillRect(380, y - 16, 500, 10);
        ctx.fillStyle = groups[key] >= 80 ? '#00ff88' : groups[key] >= 50 ? '#ffcc00' : '#ff8a5c';
        ctx.fillRect(380, y - 16, 5 * groups[key], 10);
    });

    write('Strongest: ' + getStrongest(values).map(metric => metric.label).join(', '), 80, 1275, `600 28px ${sans}`, '#a0a0a0');
    return canvas;
}

// Downloads the card as a picture
export async function saveCard(values, landmarks, size) {
    await document.fonts.ready; // Wait for our fonts, or the text looks wrong
    drawCard(values, landmarks, size).toBlob(blob => {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'facet.png';
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    });
}
