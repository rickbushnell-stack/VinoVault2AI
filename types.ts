
export enum WineType {
  RED = 'Red',
  WHITE = 'White',
  ROSE = 'Rosé',
  SPARKLING = 'Sparkling',
  DESSERT = 'Dessert'
}

export interface TastingProfile {
  primary: string[];   // Fruit, floral, herbal (from grapes)
  secondary: string[]; // Oak, yeast, butter (from winemaking)
  tertiary: string[];  // Leather, forest floor, nut (from aging)
}

export interface Wine {
  id: string;
  name: string;
  winery: string;
  vintage: number;
  region: string;
  country: string;
  type: WineType;
  varietal: string;
  price: number;
  marketPrice?: number;
  marketUrl?: string;
  quantity: number;
  rating: number; // Professional rating (100pt scale)
  personalRating: number; // User rating (5-star scale)
  notes: string;
  personalNotes?: string;
  tastingProfile: TastingProfile;
  imageUrl?: string;
  location?: string;
  servingTemp?: string;
  agingPotential?: string;
  vineyardLocation?: {
    name: string;
    address?: string;
    lat?: number;
    lng?: number;
    mapUrl?: string;
  };
  addedAt: number;
}

export interface CellarStats {
  totalBottles: number;
  totalValue: number;
  marketValue: number;
  averageRating: number;
  typeDistribution: { name: string; value: number }[];
}
