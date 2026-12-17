export type ComplaintStatus =
  | 'New'
  | 'Contacted'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled';

export interface BookingRecord {
  id: string;
  customerName: string;
  phone: string;
  area: string;
  brand: string;
  serviceTitle: string;
  faultNote: string;
  status: ComplaintStatus;
  technician: string;
  createdAt: string;
}

export interface ReviewRecord {
  id: string;
  customerName: string;
  locality: string;
  brand: string;
  rating: number;
  title: string;
  comment: string;
  photoUrl: string;
  createdAt: string;
}

export interface GalleryItemRecord {
  id: string;
  title: string;
  locality: string;
  brand: string;
  category: 'Panel' | 'Backlight' | 'Motherboard' | 'Wall Mount';
  caption: string;
  imageUrl: string;
  mediaType?: 'image' | 'video';
  createdAt: string;
}

export interface BusinessSettings {
  yearsInLucknow: string;
  tvsRepaired: string;
  warrantyDays: string;
  responseTime: string;
  visitCharge: number;
  partServiceCharge: number;
  timings: string;
}
