/**
 * Làm mờ sẵn các bức tranh dùng làm nền (rule/06: không dùng CSS blur trên ảnh lớn).
 * Chạy lại mỗi khi thêm tranh mới vào public/paintings/:
 *   npm run paintings:blur
 */
import { mkdir, readdir } from 'node:fs/promises'
import { extname, join, basename } from 'node:path'
import sharp from 'sharp'

const SOURCE_DIR = 'public/paintings'
const OUTPUT_DIR = join(SOURCE_DIR, 'blur')
const WIDTH = 1440
const BLUR_SIGMA = 2.5
const IMAGE_EXTENSIONS = new Set(['.webp', '.png', '.jpg', '.jpeg'])

await mkdir(OUTPUT_DIR, { recursive: true })

const files = (await readdir(SOURCE_DIR, { withFileTypes: true }))
  .filter(entry => entry.isFile() && IMAGE_EXTENSIONS.has(extname(entry.name).toLowerCase()))
  .map(entry => entry.name)

for (const file of files) {
  const output = join(OUTPUT_DIR, `${basename(file, extname(file))}.webp`)
  await sharp(join(SOURCE_DIR, file))
    .resize({ width: WIDTH })
    .blur(BLUR_SIGMA)
    .webp({ quality: 82 })
    .toFile(output)
  console.log(`blurred ${file} -> ${output}`)
}
