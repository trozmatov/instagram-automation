import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
import { loadFonts } from './fonts.js';

export async function renderVNodeToJpeg(vnode: any): Promise<Buffer> {
  const fonts = await loadFonts();

  // 1. Satori: VNode -> SVG
  const svg = await satori(vnode, {
    width: 1080,
    height: 1350,
    fonts,
  });

  // 2. Resvg: SVG -> PNG
  const resvg = new Resvg(svg, {
    fitTo: {
      mode: 'width',
      value: 1080,
    },
  });
  const pngData = resvg.render();
  const pngBuffer = pngData.asPng();

  // 3. Sharp: PNG -> JPEG (quality 90, mozjpeg)
  const jpegBuffer = await sharp(pngBuffer)
    .jpeg({
      quality: 90,
      mozjpeg: true,
      chromaSubsampling: '4:4:4',
    })
    .toBuffer();

  return jpegBuffer;
}
