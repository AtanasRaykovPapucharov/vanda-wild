// Pencil grades, from hard (light, thin, clean) to soft (dark, wide, grainy).
// Shared by the course lesson "Pencils" and the sketchbook.
export const GRADE_NAMES = ['6H', '4H', '2H', 'H', 'F', 'HB', 'B', '2B', '3B', '4B', '6B', '7B', '8B', '9B']

export function gradeInfo (name) {
  const i = GRADE_NAMES.indexOf(name)
  if (i < 0) return null
  const soft = i / (GRADE_NAMES.length - 1)
  // graphite: a cool grey with a faint sheen, darker as the lead gets softer
  const v = Math.round(168 - soft * 138)
  const hex = (x) => Math.max(0, Math.min(255, x)).toString(16).padStart(2, '0')
  return { name, soft, color: '#' + hex(v) + hex(v) + hex(v + 8), size: Math.round(2 + soft * 11) }
}

/** grainy graphite between points a and b; `soft` 0..1 (0 = 6H, 1 = 9B) */
export function pencilStroke (ctx, a, b, size, soft, color) {
  ctx.fillStyle = color
  const d = Math.hypot(b.x - a.x, b.y - a.y)
  const step = Math.max(0.8, size * 0.25)
  const steps = Math.max(1, Math.ceil(d / step))
  const dots = Math.ceil(size * 1.2)
  const dot = 1 + soft * 0.9
  for (let k = 0; k <= steps; k++) {
    const x = a.x + (b.x - a.x) * k / steps
    const y = a.y + (b.y - a.y) * k / steps
    for (let i = 0; i < dots; i++) {
      const r = Math.random() * size * 0.5
      const an = Math.random() * Math.PI * 2
      ctx.globalAlpha = 0.12 + soft * 0.38 + Math.random() * (0.15 + soft * 0.25)
      ctx.fillRect(x + Math.cos(an) * r, y + Math.sin(an) * r, dot, dot)
    }
  }
  ctx.globalAlpha = 1
}
