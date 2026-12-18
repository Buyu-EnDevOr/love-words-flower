// Finale: every sentence leaves the flower and takes a place inside the
// letters of ANA JÚLIA. Targets are sampled from the filled pixels of the
// name rendered on an offscreen canvas, so the phrases themselves draw it.

export function buildNameTargets(count, rnd, text = 'ANA JÚLIA') {
  const W = 1800, H = 420
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  let px = 300
  ctx.font = `700 ${px}px Georgia, 'Times New Roman', serif`
  const w = ctx.measureText(text).width
  if (w > W * 0.94) {
    px = Math.floor(px * (W * 0.94) / w)
    ctx.font = `700 ${px}px Georgia, 'Times New Roman', serif`
  }
  ctx.fillText(text, W / 2, H / 2)

  const img = ctx.getImageData(0, 0, W, H).data
  const pts = []
  const step = 3
  for (let y = 0; y < H; y += step) {
    for (let x = 0; x < W; x += step) {
      if (img[(y * W + x) * 4 + 3] > 128) pts.push([x, y])
    }
  }
  // shuffle sample points
  for (let i = pts.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[pts[i], pts[j]] = [pts[j], pts[i]]
  }

  // world placement: wide name floating where the bloom was, facing +z
  const worldW = 15.5
  const worldH = worldW * (H / W)
  const cy = 5.7
  const out = new Float32Array(count * 4)
  for (let i = 0; i < count; i++) {
    const [x, y] = pts[i % pts.length]
    const jx = (rnd() - 0.5) * 0.05
    const jy = (rnd() - 0.5) * 0.05
    out[i * 4] = (x / W - 0.5) * worldW + jx
    out[i * 4 + 1] = cy + (0.5 - y / H) * worldH + jy
    out[i * 4 + 2] = (rnd() - 0.5) * 0.35
    out[i * 4 + 3] = 0.75 + rnd() * 0.55 // per-sentence scale jitter
  }
  return out
}
