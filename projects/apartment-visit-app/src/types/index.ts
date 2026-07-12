// ============================================================
// Types principaux de l'application VisiteAppart
// ============================================================

export type ApartmentStatus =
  | 'À visiter'
  | 'Visité'
  | 'Dossier déposé'
  | 'Non retenu';

export interface AgentContact {
  name: string;
  phone: string;
  email: string;
  agency: string;
}

export interface MediaItem {
  uri: string;
  type: 'photo' | 'video';
  notionBlockId?: string;
  notionUrl?: string;
  uploadedAt?: string;
}

export interface RoomVisit {
  id: string;
  name: string;
  icon: string;
  media: MediaItem[];
}

export interface Apartment {
  id: string; // Notion page ID
  name: string;
  address?: string;
  price?: number;
  surface?: number;
  rooms?: number;
  floor?: number;
  status: ApartmentStatus;
  visitDate?: string;
  listingUrl?: string;
  notes?: string;
  agent?: Partial<AgentContact>;
  dossierSubmitted?: boolean;
  coverImage?: string;
}

// Définition des pièces d'un appartement
export const DEFAULT_ROOMS: Omit<RoomVisit, 'media'>[] = [
  { id: 'entree', name: 'Entrée', icon: '🚪' },
  { id: 'salon', name: 'Salon / Séjour', icon: '🛋️' },
  { id: 'cuisine', name: 'Cuisine', icon: '🍳' },
  { id: 'chambre1', name: 'Chambre principale', icon: '🛏️' },
  { id: 'chambre2', name: 'Chambre 2', icon: '🛏️' },
  { id: 'sdb', name: 'Salle de bain', icon: '🚿' },
  { id: 'wc', name: 'WC', icon: '🚽' },
  { id: 'balcon', name: 'Balcon / Terrasse', icon: '🌿' },
  { id: 'cave', name: 'Cave / Parking', icon: '🅿️' },
  { id: 'autres', name: 'Autres', icon: '📷' },
];

// Thème couleurs de l'app
export const COLORS = {
  primary: '#5C6BC0',
  primaryLight: '#7986CB',
  primaryDark: '#3949AB',
  background: '#F0F2F5',
  surface: '#FFFFFF',
  textPrimary: '#1A1A2E',
  textSecondary: '#6B7280',
  textMuted: '#9CA3AF',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  border: '#E5E7EB',
  statusColors: {
    'À visiter': '#3B82F6',
    'Visité': '#8B5CF6',
    'Dossier déposé': '#10B981',
    'Non retenu': '#EF4444',
  } as Record<ApartmentStatus, string>,
};

// Navigation
export type RootStackParamList = {
  Setup: undefined;
  Home: undefined;
  ApartmentDetail: { apartment: Apartment };
  Visit: { apartment: Apartment };
  Dossier: { apartment: Apartment; rooms: RoomVisit[] };
};
