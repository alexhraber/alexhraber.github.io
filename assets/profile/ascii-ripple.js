const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function textPaint(context, styles, width, height, padding) {
  if (styles.backgroundClip !== 'text') return styles.color;

  const angle = parseFloat(styles.getPropertyValue('--portrait-angle')) * Math.PI / 180;
  const dx = Math.sin(angle);
  const dy = -Math.cos(angle);
  const halfLength = (Math.abs(width * dx) + Math.abs(height * dy)) / 2;
  const x = padding + width / 2;
  const y = padding + height / 2;
  const gradient = context.createLinearGradient(
    x - dx * halfLength, y - dy * halfLength,
    x + dx * halfLength, y + dy * halfLength,
  );
  for (const [offset, token] of [
    [0, '--portrait-highlight'],
    [0.33, '--accent-bright'],
    [0.65, '--accent'],
    [1, '--portrait-lowlight'],
  ]) {
    gradient.addColorStop(offset, styles.getPropertyValue(token).trim());
  }
  return gradient;
}

function createOverlay(panel, text) {
  const bounds = text.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return null;

  const styles = getComputedStyle(text);
  const fontSize = parseFloat(styles.fontSize);
  const lineHeight = parseFloat(styles.lineHeight);
  const padding = Math.ceil(fontSize);
  const width = bounds.width + padding * 2;
  const height = bounds.height + padding * 2;
  const scale = Math.min(devicePixelRatio, 2);
  const canvas = document.createElement('canvas');
  canvas.className = 'ascii-ripple';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.width = Math.ceil(width * scale);
  canvas.height = Math.ceil(height * scale);
  const context = canvas.getContext('2d');
  if (!context) return null;

  const panelBounds = panel.getBoundingClientRect();
  Object.assign(canvas.style, {
    left: `${bounds.left - panelBounds.left - panel.clientLeft + panel.scrollLeft - padding}px`,
    top: `${bounds.top - panelBounds.top - panel.clientTop + panel.scrollTop - padding}px`,
    width: `${width}px`,
    height: `${height}px`,
  });

  context.scale(scale, scale);
  context.font = `${styles.fontWeight} ${styles.fontSize} ${styles.fontFamily}`;
  const metrics = context.measureText('M');
  const ascent = metrics.fontBoundingBoxAscent ?? fontSize * 0.8;
  const descent = metrics.fontBoundingBoxDescent ?? fontSize * 0.2;
  const baseline = (lineHeight + ascent - descent) / 2;
  context.fillStyle = textPaint(context, styles, bounds.width, bounds.height, padding);
  const glyphs = [];
  text.textContent.split('\n').forEach((line, row) => {
    Array.from(line).forEach((character, column) => {
      if (character === ' ') return;
      glyphs.push({
        character,
        x: padding + column * metrics.width,
        y: padding + row * lineHeight,
      });
    });
  });

  panel.append(canvas);
  return {
    canvas, context, glyphs, width, height, baseline,
    radius: Math.min(156, Math.max(80, panel.clientWidth * 0.3)),
    amplitude: Math.min(7, fontSize * 0.48),
  };
}

for (const panel of document.querySelectorAll('.portrait, .ascii-scroll')) {
  const text = panel.querySelector('pre');
  if (!text) continue;

  let overlay;
  let pointer;
  let position;
  let frame = 0;
  let previousTime = 0;
  let strength = 0;

  function stop() {
    cancelAnimationFrame(frame);
    overlay?.canvas.remove();
    text.classList.remove('ascii-ripple-source');
    overlay = pointer = position = null;
    frame = previousTime = strength = 0;
  }

  function draw(now) {
    const elapsed = previousTime ? Math.min(now - previousTime, 50) : 16;
    previousTime = now;
    const easing = 1 - Math.exp(-elapsed / 80);
    strength += ((pointer ? 1 : 0) - strength) * easing;
    if (!pointer && strength < 0.01) {
      stop();
      return;
    }
    if (pointer) {
      position.x += (pointer.x - position.x) * easing;
      position.y += (pointer.y - position.y) * easing;
    }

    const { context, width, height, glyphs, baseline, radius, amplitude } = overlay;
    const radiusSquared = radius * radius;
    context.clearRect(0, 0, width, height);
    for (const glyph of glyphs) {
      const dx = glyph.x - position.x;
      const dy = glyph.y - position.y;
      const distanceSquared = dx * dx + dy * dy;
      let x = glyph.x;
      let y = glyph.y + baseline;
      if (distanceSquared < radiusSquared) {
        const distance = Math.sqrt(distanceSquared);
        const edge = 1 - distance / radius;
        const sway = strength * amplitude * edge * edge * (3 - 2 * edge);
        const wave = distance / 16 - now / 115;
        // Nearby glyphs drift together, including the ones directly under the pointer.
        x += Math.sin(wave + glyph.y / 46) * sway * 0.68;
        y += Math.cos(wave - glyph.x / 66) * sway;
      }
      context.fillText(glyph.character, x, y);
    }
    text.classList.add('ascii-ripple-source');
    frame = requestAnimationFrame(draw);
  }

  function point(event) {
    if (reducedMotion.matches || event.pointerType === 'touch' || event.buttons) return;
    const selection = getSelection();
    if (selection?.type === 'Range' && selection.containsNode(text, true)) return;
    overlay ??= createOverlay(panel, text);
    if (!overlay) return;

    const bounds = overlay.canvas.getBoundingClientRect();
    pointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    position ??= { ...pointer };
    if (!frame) frame = requestAnimationFrame(draw);
  }

  panel.addEventListener('pointerenter', point);
  panel.addEventListener('pointermove', point);
  panel.addEventListener('pointerleave', () => { pointer = null; });
  panel.addEventListener('pointerdown', stop);
  panel.addEventListener('pointercancel', stop);
  panel.addEventListener('scroll', stop, { passive: true });
  panel.closest('details')?.addEventListener('toggle', stop);
  window.addEventListener('resize', stop);
  window.addEventListener('blur', stop);
  reducedMotion.addEventListener('change', stop);
  document.fonts.addEventListener('loadingdone', stop);
}
