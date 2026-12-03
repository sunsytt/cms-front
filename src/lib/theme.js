// Traduce una plantilla del CMS a las mismas variables CSS (--a-*) que escribe el Builder en el <article>.
const BLOCKS = ['nota', 'consejo', 'advertencia', 'cita']

export function themeVars(template, fonts = []) {
  if (!template) return {}
  const { tokens: t, blocks: b } = template
  const stack = (name) => fonts.find((f) => f.name === name)?.stack || 'system-ui, sans-serif'
  const vars = {
    '--a-bg': t.background, '--a-surface': t.surface, '--a-text': t.text, '--a-muted': t.muted,
    '--a-accent': t.accent, '--a-link': t.link, '--a-border': t.border,
    '--a-heading': stack(t.heading_font), '--a-body': stack(t.body_font),
    '--a-size': `${t.base_size}px`, '--a-lh': String(t.line_height), '--a-width': `${t.content_width}ch`,
    '--a-radius': `${t.radius}px`,
  }
  for (const k of BLOCKS) {
    vars[`--a-${k}-bg`] = b[k].bg
    vars[`--a-${k}-border`] = b[k].border
  }
  return vars
}

export const HEX = /^#[0-9A-Fa-f]{6}$/
