import Image from 'next/image';
import type { EditorialArt } from '@/content/editorial-art';

export const cardImageSizes = '(max-width: 767px) 100vw, (max-width: 950px) 50vw, 440px';
export const wideImageSizes = '(max-width: 1376px) 100vw, 1312px';

export function EditorialImage({ art, className = 'editorial-card-art', sizes = cardImageSizes }: {
  art: EditorialArt;
  className?: string;
  sizes?: string;
}) {
  return <div className={className}>
    <Image src={art.src} alt={art.alt} width={art.width} height={art.height} sizes={sizes} />
  </div>;
}
