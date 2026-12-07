/**
 * Chuyển đổi 5 khung tranh khắc cổ điển từ public/picture-frame/*.jpg
 * sang WebP nền trong suốt, mực sepia đậm (#241911) tại public/picture-frame/processed/*.webp.
 * Riêng khung 4.jpg có nền caro xám trắng nướng sẵn nên dùng ngưỡng luminance chặt hơn.
 *
 * Chạy lại khi thay đổi ảnh gốc:
 *   npm run frames:process
 */
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'

const SOURCE_DIR = 'public/picture-frame'
const OUTPUT_DIR = join(SOURCE_DIR, 'processed')
const MAX_WIDTH = 1200

const INK_RGB = { r: 36, g: 25, b: 17 }

const FRAME_CONFIGS = [
  { file: '1.jpg', out: '1.webp', whiteCutoff: 232, inkFloor: 48, trim: false },
  { file: '2.jpg', out: '2.webp', whiteCutoff: 228, inkFloor: 48, trim: false },
  { file: '3.jpg', out: '3.webp', whiteCutoff: 232, inkFloor: 48, trim: true },
  // 4.jpg có nền caro xám ~204 và trắng 255 nên cắt từ 168 để tách sạch hoàn toàn caro.
  { file: '4.jpg', out: '4.webp', whiteCutoff: 168, inkFloor: 45, trim: true },
  { file: '5.jpg', out: '5.webp', whiteCutoff: 230, inkFloor: 48, trim: true },
  { file: '6.jpg', out: '6.webp', whiteCutoff: 232, inkFloor: 48, trim: true },
  { file: '7.jpg', out: '7.webp', whiteCutoff: 232, inkFloor: 48, trim: true },
]

await mkdir(OUTPUT_DIR, { recursive: true })

for (const cfg of FRAME_CONFIGS) {
  const inputPath = join(SOURCE_DIR, cfg.file)
  const outputPath = join(OUTPUT_DIR, cfg.out)

  let pipeline = sharp(inputPath)
  if (cfg.trim) {
    pipeline = pipeline.trim({ threshold: 24 })
  }

  const { data, info } = await pipeline
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })

  const { width, height, channels } = info
  const span = Math.max(1, cfg.whiteCutoff - cfg.inkFloor)

  for (let i = 0; i < data.length; i += channels) {
    const r = data[i] ?? 255
    const g = data[i + 1] ?? 255
    const b = data[i + 2] ?? 255
    const lum = 0.299 * r + 0.587 * g + 0.114 * b

    let alpha = 0
    if (lum <= cfg.inkFloor) {
      alpha = 255
    }
    else if (lum < cfg.whiteCutoff) {
      const normalized = (cfg.whiteCutoff - lum) / span
      alpha = Math.round(Math.min(255, Math.max(0, Math.pow(normalized, 0.85) * 255)))
    }

    data[i] = INK_RGB.r
    data[i + 1] = INK_RGB.g
    data[i + 2] = INK_RGB.b
    data[i + 3] = alpha
  }

  await sharp(data, { raw: { width, height, channels } })
    .webp({ quality: 92, alphaQuality: 100 })
    .toFile(outputPath)

  console.log(`processed ${cfg.file} -> ${outputPath} (${width}x${height})`)
}
