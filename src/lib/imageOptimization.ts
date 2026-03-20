// Utilidades para optimización de imágenes
// Genera atributos `loading` lazy y srcset responsivos

export interface ImageOptimizationOptions {
  width?: number;
  height?: number;
  lazy?: boolean;
  sizes?: string;
}

export function getImageAttributes(
  src: string,
  alt: string,
  options: ImageOptimizationOptions = {}
): Record<string, any> {
  const {
    width,
    height,
    lazy = true,
    sizes = '(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw'
  } = options;

  const attrs: Record<string, any> = {
    src,
    alt,
    decoding: 'async'
  };

  if (lazy) {
    attrs.loading = 'lazy';
  }

  if (width) {
    attrs.width = width;
  }

  if (height) {
    attrs.height = height;
  }

  // Para imágenes responsivas
  if (sizes) {
    attrs.sizes = sizes;
  }

  return attrs;
}

// Generar srcset para imágenes responsivas
export function generateSrcSet(baseUrl: string, formats: Array<{ width: number; descriptor?: string }>): string {
  return formats
    .map(({ width, descriptor }) => {
      const descriptor_str = descriptor ? ` ${descriptor}` : ` ${width}w`;
      // Si la URL contiene parámetros, agregar width parameter
      return `${baseUrl}?w=${width}${descriptor_str}`;
    })
    .join(', ');
}

// Placeholder de baja resolución para LQIP (Low Quality Image Placeholder)
export function getLQIPDataUrl(color: string = '#e5e5e5'): string {
  return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'%3E%3Crect fill='${encodeURIComponent(color)}' width='400' height='300'/%3E%3C/svg%3E`;
}
