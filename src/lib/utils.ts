// Utilidades compartidas para evitar duplicación de código
// Estas funciones se usan en múltiples páginas

export const STATUS_LABEL: Record<string, string> = {
  pendiente: 'Pendiente',
  preparando: 'Preparando',
  listo: 'Listo',
  entregado: 'Entregado',
  cancelado: 'Cancelado'
};

export const STATUS_COLOR: Record<string, string> = {
  pendiente: '#D97706',
  preparando: '#2563EB',
  listo: '#7C3AED',
  entregado: '#15803D',
  cancelado: '#B91C1C'
};

export const STATUS_BG: Record<string, string> = {
  pendiente: '#FEF3C7',
  preparando: '#EFF6FF',
  listo: '#F5F3FF',
  entregado: '#F0FDF4',
  cancelado: '#FEF2F2'
};

export const DELIVERY_COLOR: Record<string, string> = {
  asignado: '#D97706',
  en_camino: '#2563EB',
  entregado: '#15803D'
};

export const DELIVERY_BG: Record<string, string> = {
  asignado: '#FEF3C7',
  en_camino: '#EFF6FF',
  entregado: '#F0FDF4'
};

// Funciones de formato
export function formatCurrency(n: number): string {
  return new Intl.NumberFormat('es-MX', { 
    style: 'currency', 
    currency: 'MXN' 
  }).format(n);
}

export function shortId(id: string): string {
  return id.slice(0, 8).toUpperCase();
}

export function getFirstName(fullName: string = ''): string {
  return (fullName ?? '').split(' ')[0] || 'Usuario';
}

export function getGreeting(): string {
  const hora = new Date().getHours();
  if (hora < 12) return 'Buenos días';
  if (hora < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

// Validaciones comúnes
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidPhone(phone: string): boolean {
  return /^\d{10}$/.test(phone.replace(/\D/g, ''));
}

// Cache simple para resultados
export class SimpleCache<T> {
  private data: Map<string, { value: T; timestamp: number }> = new Map();
  private ttl: number;

  constructor(ttlSeconds: number = 300) {
    this.ttl = ttlSeconds * 1000;
  }

  set(key: string, value: T): void {
    this.data.set(key, { value, timestamp: Date.now() });
  }

  get(key: string): T | null {
    const item = this.data.get(key);
    if (!item) return null;
    
    if (Date.now() - item.timestamp > this.ttl) {
      this.data.delete(key);
      return null;
    }
    
    return item.value;
  }

  clear(): void {
    this.data.clear();
  }
}
