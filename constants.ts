
import { Wine, WineType } from './types';

export const TASTING_CHARACTERISTICS: Record<string, { primary: string[], secondary: string[], tertiary: string[] }> = {
  [WineType.RED]: {
    primary: ['Red Cherry', 'Blackberry', 'Plum', 'Raspberry', 'Blackcurrant', 'Violets', 'Black Pepper', 'Eucalyptus', 'Mint'],
    secondary: ['Vanilla', 'Cedar', 'Clove', 'Chocolate', 'Coffee', 'Smoke', 'Oak'],
    tertiary: ['Leather', 'Forest Floor', 'Tobacco', 'Prune', 'Dried Fig', 'Meat', 'Truffle']
  },
  [WineType.WHITE]: {
    primary: ['Lemon', 'Grapefruit', 'Green Apple', 'Pear', 'Peach', 'Apricot', 'Pineapple', 'Melon', 'Elderflower', 'Wet Stone'],
    secondary: ['Butter', 'Cream', 'Bread', 'Brioche', 'Toast', 'Vanilla', 'Yeast'],
    tertiary: ['Honey', 'Hazelnut', 'Almond', 'Petrol', 'Ginger', 'Marmalade', 'Mushroom']
  },
  [WineType.ROSE]: {
    primary: ['Strawberry', 'Raspberry', 'Watermelon', 'Rose Petal', 'Grapefruit', 'Rhubarb'],
    secondary: ['Cream', 'Yeast'],
    tertiary: ['Dried Herbs', 'Orange Peel']
  },
  [WineType.SPARKLING]: {
    primary: ['Green Apple', 'Lemon', 'Pear', 'Quince'],
    secondary: ['Brioche', 'Toast', 'Biscuit', 'Almond', 'Pastry'],
    tertiary: ['Honey', 'Roasted Nut', 'Dried Apricot']
  },
  [WineType.DESSERT]: {
    primary: ['Honey', 'Dried Apricot', 'Orange Marmalade', 'Peach', 'Mango'],
    secondary: ['Vanilla', 'Caramel'],
    tertiary: ['Nutty', 'Ginger', 'Mushroom', 'Coffee']
  }
};

export const INITIAL_WINES: Wine[] = [
  {
    id: '1',
    name: 'Opus One',
    winery: 'Opus One Winery',
    vintage: 2018,
    region: 'Napa Valley',
    country: 'USA',
    type: WineType.RED,
    varietal: 'Cabernet Sauvignon Blend',
    price: 350,
    marketPrice: 415,
    quantity: 3,
    rating: 98,
    personalRating: 5,
    notes: 'Exceptional structure and depth. Dark fruit, espresso, and spice.',
    tastingProfile: {
      primary: ['Blackcurrant', 'Black Pepper'],
      secondary: ['Oak', 'Coffee'],
      tertiary: ['Tobacco', 'Cedar']
    },
    imageUrl: 'https://images.vivino.com/thumbs/L_7_V859ST_S_X6r9f4yLg_pb_x600.png',
    agingPotential: 'Peak: 2028 - 2048',
    servingTemp: '18°C (64°F)',
    vineyardLocation: {
      name: 'Opus One Estate',
      address: 'Oakville, California, USA',
      lat: 38.4326,
      lng: -122.3875,
      mapUrl: 'https://www.google.com/maps?q=38.4326,-122.3875'
    },
    addedAt: Date.now() - 10000000
  }
];

export const COLORS = ['#ef4444', '#fde047', '#f472b6', '#38bdf8', '#fbbf24'];
