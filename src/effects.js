export function createEffects(canvas) {
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const effects = [];
  let width = 0;
  let height = 0;

  new ResizeObserver(() => {
    const box = canvas.getBoundingClientRect();
    const scale = Math.min(devicePixelRatio || 1, 2);
    width = box.width;
    height = box.height;
    canvas.width = width * scale;
    canvas.height = height * scale;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }).observe(canvas);

  const point = ([x, y]) => [x * width, y * height];
  const now = () => performance.now();
  function add(type, start, end, color, label = '', style = 'beam') {
    if (reduced.matches) return;
    const sparks = Array.from({ length: type === 'evolve' ? 27 : 13 }, () => ({
      angle: Math.random() * Math.PI * 2, speed: 24 + Math.random() * 96,
    }));
    effects.push({ type, start, end, color, label, style, sparks, born: now() });
  }

  function render() {
    if (!width || !height) return;
    ctx.clearRect(0, 0, width, height);
    const time = now();
    for (let i = effects.length - 1; i >= 0; i--) {
      const effect = effects[i];
      const { type, start, end, color, label, sparks, style } = effect;
      const progress = (time - effect.born) / (type === 'evolve' ? 930 : 690);
      if (progress >= 1) {
        effects.splice(i, 1);
        continue;
      }
      const [x1, y1] = point(start);
      const [x2, y2] = point(end);
      const fade = 1 - progress;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.shadowColor = color;

      if (['hit', 'special', 'clash'].includes(type) && progress < 0.54) {
        const strong = type !== 'hit';
        const burst = type === 'special' && style === 'burst';
        const slash = type === 'special' && style === 'slash';
        ctx.globalAlpha = (0.54 - progress) * 1.7;
        ctx.shadowBlur = strong ? 23 : 11;
        ctx.lineCap = 'round';
        ctx.lineWidth = strong ? (slash ? 16 : 10) : 3;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        if (slash) ctx.quadraticCurveTo((x1 + x2) / 2, y2 - 70, x2, y2);
        else if (burst) ctx.quadraticCurveTo((x1 + x2) / 2, y2 + 35, x2, y2);
        else ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.lineWidth = strong ? 4 : 1;
        ctx.strokeStyle = '#f4fffa';
        ctx.stroke();
      }

      ctx.strokeStyle = color;
      ctx.globalAlpha = fade * fade;
      ctx.lineWidth = type === 'evolve' ? 2.5 : 1.5;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      const radius = (type === 'evolve' || style === 'burst' && type === 'special' ? 105 : 55) * progress + 11;
      ctx.arc(x2, y2, radius, 0, Math.PI * 2);
      ctx.stroke();

      for (const { angle, speed } of sparks) {
        const x = x2 + Math.cos(angle) * speed * progress;
        const y = y2 + Math.sin(angle) * speed * progress;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(angle) * 10 * fade, y + Math.sin(angle) * 10 * fade);
        ctx.stroke();
      }
      if (label) {
        ctx.globalAlpha = Math.min(1, fade * 2);
        ctx.fillStyle = '#f7fff9';
        ctx.strokeStyle = '#111520';
        ctx.lineWidth = 4;
        ctx.font = '800 23px Barlow, sans-serif';
        ctx.textAlign = 'center';
        const labelX = Math.min(width - 43, Math.max(43, x2));
        const labelY = Math.max(27, y2 + 8 - 87 * progress);
        ctx.strokeText(label, labelX, labelY);
        ctx.fillText(label, labelX, labelY);
      }
      ctx.restore();
    }
  }

  return { add, render, clear: () => { effects.length = 0; } };
}
