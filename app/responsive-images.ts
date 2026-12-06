/** Lossless layout metadata; derived WebP files never replace original uploads. */
const images:Record<string,{width:number;height:number;srcSet:string}>={
  "/images/clinic-welcome-v4.webp": {
    "width": 1100,
    "height": 1375,
    "srcSet": "/responsive/clinic-welcome-v4-480.webp 480w, /responsive/clinic-welcome-v4-800.webp 800w, /images/clinic-welcome-v4.webp 1100w"
  },
  "/images/equipment.jpg": {
    "width": 1122,
    "height": 1402,
    "srcSet": "/responsive/equipment-480.webp 480w, /responsive/equipment-800.webp 800w, /images/equipment.jpg 1122w"
  },
  "/images/hero.jpg": {
    "width": 1536,
    "height": 1024,
    "srcSet": "/responsive/hero-480.webp 480w, /responsive/hero-800.webp 800w, /responsive/hero-1200.webp 1200w, /images/hero.jpg 1536w"
  },
  "/images/product-dew.jpg": {
    "width": 1122,
    "height": 1402,
    "srcSet": "/responsive/product-dew-480.webp 480w, /responsive/product-dew-800.webp 800w, /images/product-dew.jpg 1122w"
  },
  "/images/product-root.jpg": {
    "width": 1122,
    "height": 1402,
    "srcSet": "/responsive/product-root-480.webp 480w, /responsive/product-root-800.webp 800w, /images/product-root.jpg 1122w"
  },
  "/images/product-veil.jpg": {
    "width": 1122,
    "height": 1402,
    "srcSet": "/responsive/product-veil-480.webp 480w, /responsive/product-veil-800.webp 800w, /images/product-veil.jpg 1122w"
  },
  "/images/ritual.jpg": {
    "width": 1122,
    "height": 1402,
    "srcSet": "/responsive/ritual-480.webp 480w, /responsive/ritual-800.webp 800w, /images/ritual.jpg 1122w"
  }
};
export function responsiveImageProps(src:string|undefined,sizes="100vw"){const image=src?images[src]:undefined;return image?{...image,sizes}:{};}
