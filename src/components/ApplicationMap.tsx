import React, { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import * as echarts from 'echarts';
import ReactECharts from 'echarts-for-react';
import { JobApplication } from '../types';
import { MapPin, Building2, Info, Loader2, Plus, Minus, RotateCcw } from 'lucide-react';

interface ApplicationMapProps {
  applications: JobApplication[];
  isDemo?: boolean;
  onLocationSelect?: (country: string) => void;
}

export interface GeoLocationMatch {
  city: string;
  country: string;
  coords: [number, number]; // [lng, lat]
}

const COUNTRY_FLAGS: Record<string, string> = {
  'Luxembourg': '🇱🇺',
  'Sweden': '🇸🇪',
  'Germany': '🇩🇪',
  'Austria': '🇦🇹',
  'Switzerland': '🇨🇭',
  'United Kingdom': '🇬🇧',
  'UK': '🇬🇧',
  'Ireland': '🇮🇪',
  'France': '🇫🇷',
  'Spain': '🇪🇸',
  'Italy': '🇮🇹',
  'Portugal': '🇵🇹',
  'Denmark': '🇩🇰',
  'Norway': '🇳🇴',
  'Finland': '🇫🇮',
  'Netherlands': '🇳🇱',
  'Belgium': '🇧🇪',
  'Poland': '🇵🇱',
  'Czechia': '🇨🇿',
  'Czech Republic': '🇨🇿',
  'Hungary': '🇭🇺',
  'Romania': '🇷🇴',
  'Greece': '🇬🇷',
  'Estonia': '🇪🇪',
  'Latvia': '🇱🇻',
  'Lithuania': '🇱🇹',
  'Croatia': '🇭🇷',
  'Slovenia': '🇸🇮',
  'Serbia': '🇷🇸',
  'Slovakia': '🇸🇰',
  'Bulgaria': '🇧🇬',
  'Iceland': '🇮🇸',
  'Malta': '🇲🇹',
  'Cyprus': '🇨🇾',
  'United States of America': '🇺🇸',
  'United States': '🇺🇸',
  'USA': '🇺🇸',
  'Canada': '🇨🇦',
  'Japan': '🇯🇵',
  'Singapore': '🇸🇬',
  'Australia': '🇦🇺',
  'New Zealand': '🇳🇿',
  'India': '🇮🇳',
  'China': '🇨🇳',
  'Taiwan': '🇹🇼',
  'South Korea': '🇰🇷',
  'Korea': '🇰🇷',
  'Israel': '🇮🇱',
  'United Arab Emirates': '🇦🇪',
  'UAE': '🇦🇪',
  'Brazil': '🇧🇷',
  'Mexico': '🇲🇽',
  'Argentina': '🇦🇷',
  'Chile': '🇨🇱',
  'Colombia': '🇨🇴',
  'South Africa': '🇿🇦',
  'Egypt': '🇪🇬',
  'Turkey': '🇹🇷',
  'Thailand': '🇹🇭',
  'Vietnam': '🇻🇳',
  'Indonesia': '🇮🇩',
  'Malaysia': '🇲🇾',
  'Philippines': '🇵🇭'
};

export function getCountryFlagEmoji(countryName?: string): string {
  if (!countryName) return '📍';
  if (COUNTRY_FLAGS[countryName]) return COUNTRY_FLAGS[countryName];
  
  const lower = countryName.toLowerCase();
  for (const [key, flag] of Object.entries(COUNTRY_FLAGS)) {
    if (key.toLowerCase() === lower) return flag;
  }

  if (countryName.length === 2) {
    const code = countryName.toUpperCase();
    return code.replace(/./g, char => String.fromCodePoint(char.charCodeAt(0) + 127397));
  }

  return '📍';
}

const CITY_COORDINATES: Record<string, { city: string; country: string; coords: [number, number] }> = {
  // Luxembourg
  'luxembourg': { city: 'Luxembourg', country: 'Luxembourg', coords: [6.1319, 49.6116] },
  'luxembourg city': { city: 'Luxembourg', country: 'Luxembourg', coords: [6.1319, 49.6116] },
  'kirchberg': { city: 'Luxembourg', country: 'Luxembourg', coords: [6.1550, 49.6275] },
  'esch-sur-alzette': { city: 'Esch-sur-Alzette', country: 'Luxembourg', coords: [5.9806, 49.4958] },
  'esch': { city: 'Esch-sur-Alzette', country: 'Luxembourg', coords: [5.9806, 49.4958] },
  'strassen': { city: 'Strassen', country: 'Luxembourg', coords: [6.0736, 49.6208] },
  'bertrange': { city: 'Bertrange', country: 'Luxembourg', coords: [6.0489, 49.6111] },

  // Sweden / Stockholm Region
  'solna': { city: 'Stockholm', country: 'Sweden', coords: [18.0686, 59.3293] },
  'kista': { city: 'Stockholm', country: 'Sweden', coords: [18.0686, 59.3293] },
  'sundbyberg': { city: 'Stockholm', country: 'Sweden', coords: [18.0686, 59.3293] },
  'täby': { city: 'Stockholm', country: 'Sweden', coords: [18.0686, 59.3293] },
  'taby': { city: 'Stockholm', country: 'Sweden', coords: [18.0686, 59.3293] },
  'nacka': { city: 'Stockholm', country: 'Sweden', coords: [18.0686, 59.3293] },
  'huddinge': { city: 'Stockholm', country: 'Sweden', coords: [18.0686, 59.3293] },
  'bromma': { city: 'Stockholm', country: 'Sweden', coords: [18.0686, 59.3293] },
  'danderyd': { city: 'Stockholm', country: 'Sweden', coords: [18.0686, 59.3293] },
  'sollentuna': { city: 'Stockholm', country: 'Sweden', coords: [18.0686, 59.3293] },
  'stockholm': { city: 'Stockholm', country: 'Sweden', coords: [18.0686, 59.3293] },
  'gothenburg': { city: 'Gothenburg', country: 'Sweden', coords: [11.9745, 57.7088] },
  'göteborg': { city: 'Gothenburg', country: 'Sweden', coords: [11.9745, 57.7088] },
  'malmö': { city: 'Malmö', country: 'Sweden', coords: [13.0038, 55.6050] },
  'malmo': { city: 'Malmö', country: 'Sweden', coords: [13.0038, 55.6050] },
  'uppsala': { city: 'Uppsala', country: 'Sweden', coords: [17.6389, 59.8588] },
  'lund': { city: 'Lund', country: 'Sweden', coords: [13.1910, 55.7047] },

  // Germany & DACH
  'berlin': { city: 'Berlin', country: 'Germany', coords: [13.4050, 52.5200] },
  'kreuzberg': { city: 'Berlin', country: 'Germany', coords: [13.4050, 52.5200] },
  'mitte': { city: 'Berlin', country: 'Germany', coords: [13.4050, 52.5200] },
  'neukölln': { city: 'Berlin', country: 'Germany', coords: [13.4050, 52.5200] },
  'munich': { city: 'Munich', country: 'Germany', coords: [11.5820, 48.1351] },
  'münchen': { city: 'Munich', country: 'Germany', coords: [11.5820, 48.1351] },
  'hamburg': { city: 'Hamburg', country: 'Germany', coords: [9.9937, 53.5511] },
  'frankfurt': { city: 'Frankfurt', country: 'Germany', coords: [8.6821, 50.1109] },
  'cologne': { city: 'Cologne', country: 'Germany', coords: [6.9603, 50.9375] },
  'köln': { city: 'Cologne', country: 'Germany', coords: [6.9603, 50.9375] },
  'stuttgart': { city: 'Stuttgart', country: 'Germany', coords: [9.1829, 48.7758] },
  'düsseldorf': { city: 'Düsseldorf', country: 'Germany', coords: [6.7735, 51.2277] },
  'dusseldorf': { city: 'Düsseldorf', country: 'Germany', coords: [6.7735, 51.2277] },
  'leipzig': { city: 'Leipzig', country: 'Germany', coords: [12.3731, 51.3397] },
  'dresden': { city: 'Dresden', country: 'Germany', coords: [13.7373, 51.0509] },
  'nuremberg': { city: 'Nuremberg', country: 'Germany', coords: [11.0767, 49.4521] },
  'nürnberg': { city: 'Nuremberg', country: 'Germany', coords: [11.0767, 49.4521] },
  'bonn': { city: 'Bonn', country: 'Germany', coords: [7.0982, 50.7374] },
  'vienna': { city: 'Vienna', country: 'Austria', coords: [16.3738, 48.2082] },
  'wien': { city: 'Vienna', country: 'Austria', coords: [16.3738, 48.2082] },
  'graz': { city: 'Graz', country: 'Austria', coords: [15.4395, 47.0707] },
  'zurich': { city: 'Zurich', country: 'Switzerland', coords: [8.5417, 47.3769] },
  'zürich': { city: 'Zurich', country: 'Switzerland', coords: [8.5417, 47.3769] },
  'geneva': { city: 'Geneva', country: 'Switzerland', coords: [6.1432, 46.2044] },
  'genève': { city: 'Geneva', country: 'Switzerland', coords: [6.1432, 46.2044] },
  'basel': { city: 'Basel', country: 'Switzerland', coords: [7.5886, 47.5596] },

  // UK & Ireland
  'london': { city: 'London', country: 'United Kingdom', coords: [-0.1276, 51.5074] },
  'canary wharf': { city: 'London', country: 'United Kingdom', coords: [-0.1276, 51.5074] },
  'manchester': { city: 'Manchester', country: 'United Kingdom', coords: [-2.2426, 53.4808] },
  'birmingham': { city: 'Birmingham', country: 'United Kingdom', coords: [-1.8904, 52.4862] },
  'edinburgh': { city: 'Edinburgh', country: 'United Kingdom', coords: [-3.1883, 55.9533] },
  'glasgow': { city: 'Glasgow', country: 'United Kingdom', coords: [-4.2518, 55.8642] },
  'bristol': { city: 'Bristol', country: 'United Kingdom', coords: [-2.5879, 51.4545] },
  'leeds': { city: 'Leeds', country: 'United Kingdom', coords: [-1.5491, 53.8008] },
  'cambridge': { city: 'Cambridge', country: 'United Kingdom', coords: [0.1218, 52.2053] },
  'oxford': { city: 'Oxford', country: 'United Kingdom', coords: [-1.2577, 51.7520] },
  'dublin': { city: 'Dublin', country: 'Ireland', coords: [-6.2603, 53.3498] },
  'cork': { city: 'Cork', country: 'Ireland', coords: [-8.4756, 51.8985] },

  // France & Western Europe
  'paris': { city: 'Paris', country: 'France', coords: [2.3522, 48.8566] },
  'lyon': { city: 'Lyon', country: 'France', coords: [4.8357, 45.7640] },
  'marseille': { city: 'Marseille', country: 'France', coords: [5.3698, 43.2965] },
  'toulouse': { city: 'Toulouse', country: 'France', coords: [1.4442, 43.6047] },
  'nice': { city: 'Nice', country: 'France', coords: [7.2620, 43.7102] },
  'bordeaux': { city: 'Bordeaux', country: 'France', coords: [-0.5792, 44.8378] },
  'lille': { city: 'Lille', country: 'France', coords: [3.0573, 50.6292] },
  'madrid': { city: 'Madrid', country: 'Spain', coords: [-3.7038, 40.4168] },
  'barcelona': { city: 'Barcelona', country: 'Spain', coords: [2.1734, 41.3851] },
  'valencia': { city: 'Valencia', country: 'Spain', coords: [-0.3763, 39.4699] },
  'seville': { city: 'Seville', country: 'Spain', coords: [-5.9845, 37.3891] },
  'sevilla': { city: 'Seville', country: 'Spain', coords: [-5.9845, 37.3891] },
  'malaga': { city: 'Malaga', country: 'Spain', coords: [-4.4214, 36.7213] },
  'málaga': { city: 'Malaga', country: 'Spain', coords: [-4.4214, 36.7213] },
  'milan': { city: 'Milan', country: 'Italy', coords: [9.1900, 45.4642] },
  'milano': { city: 'Milan', country: 'Italy', coords: [9.1900, 45.4642] },
  'rome': { city: 'Rome', country: 'Italy', coords: [12.4964, 41.9028] },
  'roma': { city: 'Rome', country: 'Italy', coords: [12.4964, 41.9028] },
  'turin': { city: 'Turin', country: 'Italy', coords: [7.6869, 45.0703] },
  'torino': { city: 'Turin', country: 'Italy', coords: [7.6869, 45.0703] },
  'lisbon': { city: 'Lisbon', country: 'Portugal', coords: [-9.1393, 38.7223] },
  'lisboa': { city: 'Lisbon', country: 'Portugal', coords: [-9.1393, 38.7223] },
  'porto': { city: 'Porto', country: 'Portugal', coords: [-8.6291, 41.1579] },
  'copenhagen': { city: 'Copenhagen', country: 'Denmark', coords: [12.5683, 55.6761] },
  'københavn': { city: 'Copenhagen', country: 'Denmark', coords: [12.5683, 55.6761] },
  'oslo': { city: 'Oslo', country: 'Norway', coords: [10.7522, 59.9139] },
  'bergen': { city: 'Bergen', country: 'Norway', coords: [5.3221, 60.3913] },
  'helsinki': { city: 'Helsinki', country: 'Finland', coords: [24.9384, 60.1699] },
  'amsterdam': { city: 'Amsterdam', country: 'Netherlands', coords: [4.9041, 52.3676] },
  'schiphol': { city: 'Amsterdam', country: 'Netherlands', coords: [4.9041, 52.3676] },
  'rotterdam': { city: 'Rotterdam', country: 'Netherlands', coords: [4.4777, 51.9244] },
  'the hague': { city: 'The Hague', country: 'Netherlands', coords: [4.3007, 52.0705] },
  'den haag': { city: 'The Hague', country: 'Netherlands', coords: [4.3007, 52.0705] },
  'utrecht': { city: 'Utrecht', country: 'Netherlands', coords: [5.1214, 52.0907] },
  'eindhoven': { city: 'Eindhoven', country: 'Netherlands', coords: [5.4697, 51.4416] },
  'brussels': { city: 'Brussels', country: 'Belgium', coords: [4.3517, 50.8503] },
  'bruxelles': { city: 'Brussels', country: 'Belgium', coords: [4.3517, 50.8503] },
  'antwerp': { city: 'Antwerp', country: 'Belgium', coords: [4.4025, 51.2194] },
  'warsaw': { city: 'Warsaw', country: 'Poland', coords: [21.0122, 52.2297] },
  'warszawa': { city: 'Warsaw', country: 'Poland', coords: [21.0122, 52.2297] },
  'krakow': { city: 'Krakow', country: 'Poland', coords: [19.9450, 50.0647] },
  'kraków': { city: 'Krakow', country: 'Poland', coords: [19.9450, 50.0647] },
  'wroclaw': { city: 'Wroclaw', country: 'Poland', coords: [17.0385, 51.1100] },
  'prague': { city: 'Prague', country: 'Czechia', coords: [14.4378, 50.0755] },
  'praha': { city: 'Prague', country: 'Czechia', coords: [14.4378, 50.0755] },
  'budapest': { city: 'Budapest', country: 'Hungary', coords: [19.0402, 47.4979] },
  'bucharest': { city: 'Bucharest', country: 'Romania', coords: [26.1025, 44.4323] },
  'athens': { city: 'Athens', country: 'Greece', coords: [23.7275, 37.9838] },
  'tallinn': { city: 'Tallinn', country: 'Estonia', coords: [24.7535, 59.4370] },
  'riga': { city: 'Riga', country: 'Latvia', coords: [24.1052, 56.9496] },
  'vilnius': { city: 'Vilnius', country: 'Lithuania', coords: [25.2797, 54.6872] },
  'zagreb': { city: 'Zagreb', country: 'Croatia', coords: [15.9819, 45.8150] },
  'split': { city: 'Split', country: 'Croatia', coords: [16.4402, 43.5081] },
  'dubrovnik': { city: 'Dubrovnik', country: 'Croatia', coords: [18.0944, 42.6507] },
  'rijeka': { city: 'Rijeka', country: 'Croatia', coords: [14.4422, 45.3271] },
  'ghent': { city: 'Ghent', country: 'Belgium', coords: [3.7174, 51.0543] },
  'bruges': { city: 'Bruges', country: 'Belgium', coords: [3.2247, 51.2093] },
  'leuven': { city: 'Leuven', country: 'Belgium', coords: [4.7009, 50.8798] },
  'liege': { city: 'Liège', country: 'Belgium', coords: [5.5797, 50.6326] },
  'bratislava': { city: 'Bratislava', country: 'Slovakia', coords: [17.1077, 48.1486] },
  'ljubljana': { city: 'Ljubljana', country: 'Slovenia', coords: [14.5058, 46.0569] },
  'belgrade': { city: 'Belgrade', country: 'Serbia', coords: [20.4489, 44.7866] },
  'sofia': { city: 'Sofia', country: 'Bulgaria', coords: [23.3219, 42.6977] },
  'reykjavik': { city: 'Reykjavik', country: 'Iceland', coords: [-21.9426, 64.1466] },
  'nicosia': { city: 'Nicosia', country: 'Cyprus', coords: [33.3823, 35.1856] },
  'valletta': { city: 'Valletta', country: 'Malta', coords: [14.5141, 35.8989] },
  'kyiv': { city: 'Kyiv', country: 'Ukraine', coords: [30.5234, 50.4501] },
  'kiev': { city: 'Kyiv', country: 'Ukraine', coords: [30.5234, 50.4501] },

  // US & Canada
  'san francisco': { city: 'San Francisco', country: 'United States of America', coords: [-122.4194, 37.7749] },
  'sf': { city: 'San Francisco', country: 'United States of America', coords: [-122.4194, 37.7749] },
  'palo alto': { city: 'San Francisco', country: 'United States of America', coords: [-122.4194, 37.7749] },
  'mountain view': { city: 'San Francisco', country: 'United States of America', coords: [-122.4194, 37.7749] },
  'sunnyvale': { city: 'San Francisco', country: 'United States of America', coords: [-122.4194, 37.7749] },
  'cupertino': { city: 'San Francisco', country: 'United States of America', coords: [-122.4194, 37.7749] },
  'san jose': { city: 'San Francisco', country: 'United States of America', coords: [-122.4194, 37.7749] },
  'silicon valley': { city: 'San Francisco', country: 'United States of America', coords: [-122.4194, 37.7749] },
  'menlo park': { city: 'San Francisco', country: 'United States of America', coords: [-122.4194, 37.7749] },
  'redwood city': { city: 'San Francisco', country: 'United States of America', coords: [-122.4194, 37.7749] },
  'new york': { city: 'New York', country: 'United States of America', coords: [-74.0060, 40.7128] },
  'nyc': { city: 'New York', country: 'United States of America', coords: [-74.0060, 40.7128] },
  'manhattan': { city: 'New York', country: 'United States of America', coords: [-74.0060, 40.7128] },
  'brooklyn': { city: 'New York', country: 'United States of America', coords: [-74.0060, 40.7128] },
  'seattle': { city: 'Seattle', country: 'United States of America', coords: [-122.3321, 47.6062] },
  'redmond': { city: 'Seattle', country: 'United States of America', coords: [-122.3321, 47.6062] },
  'bellevue': { city: 'Seattle', country: 'United States of America', coords: [-122.3321, 47.6062] },
  'austin': { city: 'Austin', country: 'United States of America', coords: [-97.7431, 30.2672] },
  'boston': { city: 'Boston', country: 'United States of America', coords: [-71.0589, 42.3601] },
  'chicago': { city: 'Chicago', country: 'United States of America', coords: [-87.6298, 41.8781] },
  'los angeles': { city: 'Los Angeles', country: 'United States of America', coords: [-118.2437, 34.0522] },
  'la': { city: 'Los Angeles', country: 'United States of America', coords: [-118.2437, 34.0522] },
  'santa monica': { city: 'Los Angeles', country: 'United States of America', coords: [-118.2437, 34.0522] },
  'san diego': { city: 'San Diego', country: 'United States of America', coords: [-117.1611, 32.7157] },
  'denver': { city: 'Denver', country: 'United States of America', coords: [-104.9903, 39.7392] },
  'atlanta': { city: 'Atlanta', country: 'United States of America', coords: [-84.3880, 33.7490] },
  'miami': { city: 'Miami', country: 'United States of America', coords: [-80.1918, 25.7617] },
  'washington': { city: 'Washington D.C.', country: 'United States of America', coords: [-77.0369, 38.9072] },
  'toronto': { city: 'Toronto', country: 'Canada', coords: [-79.3832, 43.6532] },
  'vancouver': { city: 'Vancouver', country: 'Canada', coords: [-123.1207, 49.2827] },
  'montreal': { city: 'Montreal', country: 'Canada', coords: [-73.5673, 45.5017] },
  'montréal': { city: 'Montreal', country: 'Canada', coords: [-73.5673, 45.5017] },

  // Asia / Pacific / Middle East / Latin America / Africa
  'tokyo': { city: 'Tokyo', country: 'Japan', coords: [139.6917, 35.6895] },
  'singapore': { city: 'Singapore', country: 'Singapore', coords: [103.8198, 1.3521] },
  'sydney': { city: 'Sydney', country: 'Australia', coords: [151.2093, -33.8688] },
  'melbourne': { city: 'Melbourne', country: 'Australia', coords: [144.9631, -37.8136] },
  'auckland': { city: 'Auckland', country: 'New Zealand', coords: [174.7633, -36.8485] },
  'bangalore': { city: 'Bangalore', country: 'India', coords: [77.5946, 12.9716] },
  'bengaluru': { city: 'Bangalore', country: 'India', coords: [77.5946, 12.9716] },
  'hyderabad': { city: 'Hyderabad', country: 'India', coords: [78.4867, 17.3850] },
  'mumbai': { city: 'Mumbai', country: 'India', coords: [72.8777, 19.0760] },
  'delhi': { city: 'Delhi', country: 'India', coords: [77.2090, 28.6139] },
  'new delhi': { city: 'Delhi', country: 'India', coords: [77.2090, 28.6139] },
  'gurgaon': { city: 'Delhi', country: 'India', coords: [77.2090, 28.6139] },
  'noida': { city: 'Delhi', country: 'India', coords: [77.2090, 28.6139] },
  'hong kong': { city: 'Hong Kong', country: 'China', coords: [114.1694, 22.3193] },
  'taipei': { city: 'Taipei', country: 'Taiwan', coords: [121.5654, 25.0330] },
  'seoul': { city: 'Seoul', country: 'South Korea', coords: [126.9780, 37.5665] },
  'beijing': { city: 'Beijing', country: 'China', coords: [116.4074, 39.9042] },
  'shanghai': { city: 'Shanghai', country: 'China', coords: [121.4737, 31.2304] },
  'shenzhen': { city: 'Shenzhen', country: 'China', coords: [114.0579, 22.5431] },
  'tel aviv': { city: 'Tel Aviv', country: 'Israel', coords: [34.7818, 32.0853] },
  'dubai': { city: 'Dubai', country: 'United Arab Emirates', coords: [55.2708, 25.2048] },
  'abu dhabi': { city: 'Abu Dhabi', country: 'United Arab Emirates', coords: [54.3773, 24.4539] },
  'sao paulo': { city: 'São Paulo', country: 'Brazil', coords: [-46.6333, -23.5505] },
  'são paulo': { city: 'São Paulo', country: 'Brazil', coords: [-46.6333, -23.5505] },
  'mexico city': { city: 'Mexico City', country: 'Mexico', coords: [-99.1332, 19.4326] },
  'cdmx': { city: 'Mexico City', country: 'Mexico', coords: [-99.1332, 19.4326] },
  'buenos aires': { city: 'Buenos Aires', country: 'Argentina', coords: [-58.3816, -34.6037] },
  'cape town': { city: 'Cape Town', country: 'South Africa', coords: [18.4241, -33.9249] },
  'istanbul': { city: 'Istanbul', country: 'Turkey', coords: [28.9784, 41.0082] },
  'bangkok': { city: 'Bangkok', country: 'Thailand', coords: [100.5018, 13.7563] },
  'kuala lumpur': { city: 'Kuala Lumpur', country: 'Malaysia', coords: [101.6869, 3.1390] },
  'jakarta': { city: 'Jakarta', country: 'Indonesia', coords: [106.8456, -6.2088] },
  'manila': { city: 'Manila', country: 'Philippines', coords: [120.9842, 14.5995] }
};

const COUNTRY_COORDINATES: Record<string, { city: string; country: string; coords: [number, number] }> = {
  'luxembourg': { city: 'Luxembourg', country: 'Luxembourg', coords: [6.1319, 49.6116] },
  'sweden': { city: 'Stockholm', country: 'Sweden', coords: [18.0686, 59.3293] },
  'germany': { city: 'Berlin', country: 'Germany', coords: [13.4050, 52.5200] },
  'france': { city: 'Paris', country: 'France', coords: [2.3522, 48.8566] },
  'united kingdom': { city: 'London', country: 'United Kingdom', coords: [-0.1276, 51.5074] },
  'uk': { city: 'London', country: 'United Kingdom', coords: [-0.1276, 51.5074] },
  'great britain': { city: 'London', country: 'United Kingdom', coords: [-0.1276, 51.5074] },
  'united states': { city: 'Washington D.C.', country: 'United States of America', coords: [-77.0369, 38.9072] },
  'united states of america': { city: 'Washington D.C.', country: 'United States of America', coords: [-77.0369, 38.9072] },
  'usa': { city: 'Washington D.C.', country: 'United States of America', coords: [-77.0369, 38.9072] },
  'us': { city: 'Washington D.C.', country: 'United States of America', coords: [-77.0369, 38.9072] },
  'canada': { city: 'Toronto', country: 'Canada', coords: [-79.3832, 43.6532] },
  'netherlands': { city: 'Amsterdam', country: 'Netherlands', coords: [4.9041, 52.3676] },
  'holland': { city: 'Amsterdam', country: 'Netherlands', coords: [4.9041, 52.3676] },
  'belgium': { city: 'Brussels', country: 'Belgium', coords: [4.3517, 50.8503] },
  'switzerland': { city: 'Zurich', country: 'Switzerland', coords: [8.5417, 47.3769] },
  'austria': { city: 'Vienna', country: 'Austria', coords: [16.3738, 48.2082] },
  'spain': { city: 'Madrid', country: 'Spain', coords: [-3.7038, 40.4168] },
  'italy': { city: 'Rome', country: 'Italy', coords: [12.4964, 41.9028] },
  'portugal': { city: 'Lisbon', country: 'Portugal', coords: [-9.1393, 38.7223] },
  'ireland': { city: 'Dublin', country: 'Ireland', coords: [-6.2603, 53.3498] },
  'denmark': { city: 'Copenhagen', country: 'Denmark', coords: [12.5683, 55.6761] },
  'norway': { city: 'Oslo', country: 'Norway', coords: [10.7522, 59.9139] },
  'finland': { city: 'Helsinki', country: 'Finland', coords: [24.9384, 60.1699] },
  'poland': { city: 'Warsaw', country: 'Poland', coords: [21.0122, 52.2297] },
  'czech republic': { city: 'Prague', country: 'Czechia', coords: [14.4378, 50.0755] },
  'czechia': { city: 'Prague', country: 'Czechia', coords: [14.4378, 50.0755] },
  'hungary': { city: 'Budapest', country: 'Hungary', coords: [19.0402, 47.4979] },
  'romania': { city: 'Bucharest', country: 'Romania', coords: [26.1025, 44.4323] },
  'greece': { city: 'Athens', country: 'Greece', coords: [23.7275, 37.9838] },
  'estonia': { city: 'Tallinn', country: 'Estonia', coords: [24.7535, 59.4370] },
  'latvia': { city: 'Riga', country: 'Latvia', coords: [24.1052, 56.9496] },
  'lithuania': { city: 'Vilnius', country: 'Lithuania', coords: [25.2797, 54.6872] },
  'croatia': { city: 'Zagreb', country: 'Croatia', coords: [15.9819, 45.8150] },
  'slovakia': { city: 'Bratislava', country: 'Slovakia', coords: [17.1077, 48.1486] },
  'slovenia': { city: 'Ljubljana', country: 'Slovenia', coords: [14.5058, 46.0569] },
  'serbia': { city: 'Belgrade', country: 'Serbia', coords: [20.4489, 44.7866] },
  'bulgaria': { city: 'Sofia', country: 'Bulgaria', coords: [23.3219, 42.6977] },
  'iceland': { city: 'Reykjavik', country: 'Iceland', coords: [-21.9426, 64.1466] },
  'cyprus': { city: 'Nicosia', country: 'Cyprus', coords: [33.3823, 35.1856] },
  'malta': { city: 'Valletta', country: 'Malta', coords: [14.5141, 35.8989] },
  'ukraine': { city: 'Kyiv', country: 'Ukraine', coords: [30.5234, 50.4501] },
  'japan': { city: 'Tokyo', country: 'Japan', coords: [139.6917, 35.6895] },
  'singapore': { city: 'Singapore', country: 'Singapore', coords: [103.8198, 1.3521] },
  'australia': { city: 'Sydney', country: 'Australia', coords: [151.2093, -33.8688] },
  'new zealand': { city: 'Auckland', country: 'New Zealand', coords: [174.7633, -36.8485] },
  'india': { city: 'Bangalore', country: 'India', coords: [77.5946, 12.9716] },
  'china': { city: 'Beijing', country: 'China', coords: [116.4074, 39.9042] },
  'taiwan': { city: 'Taipei', country: 'Taiwan', coords: [121.5654, 25.0330] },
  'south korea': { city: 'Seoul', country: 'South Korea', coords: [126.9780, 37.5665] },
  'korea': { city: 'Seoul', country: 'South Korea', coords: [126.9780, 37.5665] },
  'israel': { city: 'Tel Aviv', country: 'Israel', coords: [34.7818, 32.0853] },
  'united arab emirates': { city: 'Dubai', country: 'United Arab Emirates', coords: [55.2708, 25.2048] },
  'uae': { city: 'Dubai', country: 'United Arab Emirates', coords: [55.2708, 25.2048] },
  'brazil': { city: 'São Paulo', country: 'Brazil', coords: [-46.6333, -23.5505] },
  'mexico': { city: 'Mexico City', country: 'Mexico', coords: [-99.1332, 19.4326] },
  'argentina': { city: 'Buenos Aires', country: 'Argentina', coords: [-58.3816, -34.6037] },
  'chile': { city: 'Santiago', country: 'Chile', coords: [-70.6693, -33.4489] },
  'south africa': { city: 'Cape Town', country: 'South Africa', coords: [18.4241, -33.9249] },
  'turkey': { city: 'Istanbul', country: 'Turkey', coords: [28.9784, 41.0082] },
  'thailand': { city: 'Bangkok', country: 'Thailand', coords: [100.5018, 13.7563] },
  'vietnam': { city: 'Ho Chi Minh City', country: 'Vietnam', coords: [106.6297, 10.8231] },
  'indonesia': { city: 'Jakarta', country: 'Indonesia', coords: [106.8456, -6.2088] },
  'malaysia': { city: 'Kuala Lumpur', country: 'Malaysia', coords: [101.6869, 3.1390] }
};

const ECHARTS_COUNTRY_NAMES: Record<string, string[]> = {
  'Luxembourg': ['Luxembourg'],
  'United States': ['United States of America', 'United States'],
  'United States of America': ['United States of America', 'United States'],
  'USA': ['United States of America', 'United States'],
  'UK': ['United Kingdom'],
  'United Kingdom': ['United Kingdom'],
  'Czech Republic': ['Czech Rep.', 'Czechia', 'Czech Republic'],
  'Czechia': ['Czech Rep.', 'Czechia', 'Czech Republic'],
  'South Korea': ['Korea', 'South Korea'],
  'Korea': ['Korea', 'South Korea'],
  'UAE': ['United Arab Emirates'],
  'United Arab Emirates': ['United Arab Emirates']
};

export function matchLocation(locationRaw?: string, notesRaw?: string): GeoLocationMatch | null {
  const combined = `${locationRaw || ''} ${notesRaw || ''}`.toLowerCase();
  
  if (!combined.trim()) return null;

  // 1. Direct city dictionary check against known keywords
  for (const [key, val] of Object.entries(CITY_COORDINATES)) {
    const regex = new RegExp(`\\b${key.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'i');
    if (regex.test(combined)) {
      return val;
    }
  }

  // 2. Direct country dictionary check
  for (const [key, val] of Object.entries(COUNTRY_COORDINATES)) {
    const regex = new RegExp(`\\b${key.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'i');
    if (regex.test(combined)) {
      return val;
    }
  }

  // 3. Fallback: Parse locationRaw clean string if provided
  if (locationRaw) {
    const cleanStr = locationRaw
      .replace(/[\(\[\{](?:On-site|Hybrid|Remote|Full-time|Part-time)[\)\]\}]/gi, '')
      .split(/[\·\•\|,]/)[0]
      .trim();
    if (cleanStr && cleanStr.length >= 2) {
      const cleanLower = cleanStr.toLowerCase();
      if (CITY_COORDINATES[cleanLower]) return CITY_COORDINATES[cleanLower];
      if (COUNTRY_COORDINATES[cleanLower]) return COUNTRY_COORDINATES[cleanLower];

      let hash = 0;
      for (let i = 0; i < cleanStr.length; i++) {
        hash = cleanStr.charCodeAt(i) + ((hash << 5) - hash);
      }
      const lat = ((Math.abs(hash) % 80) / 80) * 80 - 30;
      const lng = ((Math.abs(hash >> 3) % 100) / 100) * 320 - 160;
      return {
        city: cleanStr,
        country: cleanStr,
        coords: [lng, lat]
      };
    }
  }

  return null;
}

// World GeoJSON CDN endpoints with failover
const GEOJSON_URLS = [
  'https://cdn.jsdelivr.net/npm/echarts@4.9.0/map/json/world.json',
  'https://raw.githubusercontent.com/apache/echarts/master/test/data/map/json/world.json'
];

const DEFAULT_MAP_ZOOM = 1.1;
const MIN_MAP_ZOOM = 1.0;
const MAX_MAP_ZOOM = 8.0;
const ZOOM_STEP_FACTOR = 1.5;

export function ApplicationMap({ applications, isDemo = false, onLocationSelect }: ApplicationMapProps) {
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [worldRegionNames, setWorldRegionNames] = useState<string[]>([]);
  const [mapError, setMapError] = useState<string | null>(null);
  const [mapZoom, setMapZoom] = useState<number>(DEFAULT_MAP_ZOOM);
  const [restoreNonce, setRestoreNonce] = useState(0);
  const chartRef = useRef<ReactECharts | null>(null);
  const latestCameraRef = useRef<{ zoom: number; center?: [number, number] }>({
    zoom: DEFAULT_MAP_ZOOM,
    center: undefined
  });

  // Parse applications into location groups
  const locationGroups = useMemo(() => {
    const groups: Record<string, {
      city: string;
      country: string;
      coords: [number, number];
      count: number;
      applications: JobApplication[];
    }> = {};

    applications.forEach(app => {
      const match = matchLocation(app.location, `${app.company || ''} ${app.notes || ''}`);
      if (match) {
        const key = `${match.city}-${match.country}`;
        if (!groups[key]) {
          groups[key] = {
            city: match.city,
            country: match.country,
            coords: match.coords,
            count: 0,
            applications: []
          };
        }
        groups[key].count += 1;
        groups[key].applications.push(app);
      }
    });

    return Object.values(groups);
  }, [applications]);

  // Country aggregations for choropleth map (minimum 1 application)
  const countryData = useMemo(() => {
    const counts: Record<string, number> = {};
    locationGroups.forEach(g => {
      if (g.count >= 1) {
        counts[g.country] = (counts[g.country] || 0) + g.count;
      }
    });
    return Object.entries(counts)
      .filter(([, value]) => value >= 1)
      .map(([name, value]) => ({ name, value }));
  }, [locationGroups]);

  // Lookup map from lowercased ECharts region name (and aliases) -> { country, count } for countries with >= 1 application
  const activeCountryLookup = useMemo(() => {
    const map = new Map<string, { country: string; count: number }>();
    countryData.forEach(({ name, value }) => {
      if (value < 1) return;
      const entry = { country: name, count: value };
      map.set(name.toLowerCase(), entry);
      const aliases = ECHARTS_COUNTRY_NAMES[name] || [];
      aliases.forEach(alias => {
        map.set(alias.toLowerCase(), entry);
      });
    });
    return map;
  }, [countryData]);

  // Scatter data format: [[lng, lat, count, city, country, appNames], ...]
  const scatterData = useMemo(() => {
    return locationGroups.map(g => ({
      name: g.city,
      value: [
        g.coords[0],
        g.coords[1],
        g.count,
        g.city,
        g.country,
        g.applications.map(a => `${a.company} - ${a.position}`).join('<br/>• ')
      ]
    }));
  }, [locationGroups]);

  // Register World Map GeoJSON
  useEffect(() => {
    let isMounted = true;

    const extractRegionNames = (geoJsonObj: any): string[] => {
      const features = geoJsonObj?.features;
      if (!Array.isArray(features)) return [];
      const names = new Set<string>();
      for (const f of features) {
        const n = f?.properties?.name;
        if (typeof n === 'string' && n.trim()) {
          names.add(n);
        }
      }
      return Array.from(names);
    };

    async function loadMap() {
      const existingMap = echarts.getMap('world') as any;
      if (existingMap) {
        if (isMounted) {
          setWorldRegionNames(extractRegionNames(existingMap.geoJSON || existingMap.geoJson));
          setIsMapLoaded(true);
        }
        return;
      }

      for (const url of GEOJSON_URLS) {
        try {
          const response = await fetch(url);
          if (response.ok) {
            const geoJson = await response.json();
            if (isMounted) {
              echarts.registerMap('world', geoJson);
              setWorldRegionNames(extractRegionNames(geoJson));
              setIsMapLoaded(true);
              return;
            }
          }
        } catch (e) {
          console.warn(`Failed to fetch GeoJSON from ${url}`, e);
        }
      }

      if (isMounted) {
        setMapError('Unable to load world map resources.');
      }
    }

    loadMap();

    return () => {
      isMounted = false;
    };
  }, []);

  const option = useMemo<echarts.EChartsOption | null>(() => {
    if (!isMapLoaded) return null;

    const maxVal = Math.max(...scatterData.map(d => (Array.isArray(d.value) ? (d.value[2] as number) : 0)), 1);

    return {
      tooltip: {
        trigger: 'item',
        backgroundColor: '#1e293b',
        borderColor: '#334155',
        borderWidth: 1,
        textStyle: { color: '#f8fafc', fontSize: 12 },
        formatter: (params: any) => {
          if (!params) return '<div></div>';
          
          if (params.seriesType === 'scatter' || (Array.isArray(params.value) && params.value.length >= 3)) {
            const val = Array.isArray(params.value) ? params.value : [];
            const city = val[3] || params.name || 'Location';
            const country = val[4] || '';
            const count = val[2] ?? 0;
            const rolesList = val[5] || '';
            const flag = getCountryFlagEmoji(country);
            return `
              <div style="font-family: sans-serif; padding: 2px;">
                <div style="font-weight: bold; font-size: 13px; color: #38bdf8; margin-bottom: 4px;">
                  ${flag} ${city}${country ? `, ${country}` : ''}
                </div>
                <div style="font-size: 11px; color: #cbd5e1; margin-bottom: 6px;">
                  Total Applications: <strong style="color: #ffffff;">${count}</strong>
                </div>
                ${rolesList ? `<div style="font-size: 11px; color: #94a3b8; border-top: 1px solid #475569; padding-top: 4px; max-height: 120px; overflow-y: auto;">
                  • ${rolesList}
                </div>` : ''}
              </div>
            `;
          }

          if (params.name) {
            const matchedCountry = activeCountryLookup.get(String(params.name).toLowerCase());
            if (!matchedCountry || matchedCountry.count < 1) {
              return '';
            }
            const flag = getCountryFlagEmoji(matchedCountry.country);
            return `
              <div style="font-family: sans-serif; padding: 2px;">
                <div style="font-weight: bold; color: #38bdf8;">${flag} ${matchedCountry.country}</div>
                <div style="font-size: 11px; color: #cbd5e1;">Applications: ${matchedCountry.count}</div>
              </div>
            `;
          }

          return '';
        }
      },
      geo: {
        map: 'world',
        roam: 'move',
        selectedMode: false,
        scaleLimit: {
          min: MIN_MAP_ZOOM,
          max: MAX_MAP_ZOOM
        },
        aspectScale: 0.75,
        zoom: latestCameraRef.current.zoom,
        ...(latestCameraRef.current.center ? { center: latestCameraRef.current.center } : {}),
        tooltip: {
          show: false
        },
        label: {
          show: false
        },
        itemStyle: {
          areaColor: '#f1f5f9',
          borderColor: '#cbd5e1',
          borderWidth: 0.8
        },
        emphasis: {
          disabled: true,
          label: { show: false }
        },
        select: {
          disabled: true
        },
        regions: (() => {
          const configuredNames = new Set<string>();
          const regionList: NonNullable<echarts.GeoComponentOption['regions']> = [];

          // Configure all GeoJSON regions: active (>=1 application) vs silent/inactive (0 applications)
          for (const regionName of worldRegionNames) {
            configuredNames.add(regionName.toLowerCase());
            const isActive = activeCountryLookup.has(regionName.toLowerCase());
            if (isActive) {
              regionList.push({
                name: regionName,
                silent: false,
                tooltip: { show: true },
                itemStyle: {
                  areaColor: '#bfdbfe',
                  borderColor: '#2563eb',
                  borderWidth: 1.2
                },
                emphasis: {
                  disabled: false,
                  label: { show: false },
                  itemStyle: {
                    areaColor: '#93c5fd',
                    borderColor: '#1d4ed8',
                    borderWidth: 1.5
                  }
                }
              });
            } else {
              regionList.push({
                name: regionName,
                silent: true,
                tooltip: { show: false },
                emphasis: { disabled: true },
                select: { disabled: true }
              });
            }
          }

          // Fallback for any active country aliases not yet added via worldRegionNames
          for (const c of countryData) {
            const names = ECHARTS_COUNTRY_NAMES[c.name] || [c.name];
            for (const name of names) {
              if (configuredNames.has(name.toLowerCase())) continue;
              configuredNames.add(name.toLowerCase());
              regionList.push({
                name,
                silent: false,
                tooltip: { show: true },
                itemStyle: {
                  areaColor: '#bfdbfe',
                  borderColor: '#2563eb',
                  borderWidth: 1.2
                },
                emphasis: {
                  disabled: false,
                  label: { show: false },
                  itemStyle: {
                    areaColor: '#93c5fd',
                    borderColor: '#1d4ed8',
                    borderWidth: 1.5
                  }
                }
              });
            }
          }

          return regionList;
        })()
      },
      visualMap: [
        {
          type: 'continuous',
          orient: 'horizontal',
          calculable: true,
          right: 15,
          bottom: 15,
          seriesIndex: 0,
          min: 1,
          max: maxVal,
          dimension: 2,
          text: ['High', 'Low'],
          textStyle: { color: '#64748b', fontSize: 10 },
          inRange: {
            symbolSize: [12, 30],
            color: ['#60a5fa', '#1d4ed8']
          }
        }
      ],
      series: [
        {
          name: 'City Hubs',
          type: 'scatter',
          coordinateSystem: 'geo',
          geoIndex: 0,
          encode: {
            tooltip: 2,
            label: 2
          },
          data: scatterData,
          itemStyle: {
            color: '#2563eb',
            borderWidth: 2,
            borderColor: '#ffffff'
          }
        }
      ]
    };
  }, [isMapLoaded, worldRegionNames, scatterData, countryData, activeCountryLookup, restoreNonce]);

  const applyCameraZoom = useCallback((computeNextZoom: (current: number) => number) => {
    const instance = chartRef.current?.getEchartsInstance();
    const currentGeo = (instance?.getOption()?.geo as Array<{ zoom?: number; center?: [number, number] }> | undefined)?.[0];
    const liveZoom = typeof currentGeo?.zoom === 'number' ? currentGeo.zoom : latestCameraRef.current.zoom;
    const liveCenter = Array.isArray(currentGeo?.center) && currentGeo.center.length === 2
      ? (currentGeo.center as [number, number])
      : latestCameraRef.current.center;

    const nextZoom = Math.min(
      MAX_MAP_ZOOM,
      Math.max(MIN_MAP_ZOOM, Number(computeNextZoom(liveZoom).toFixed(2)))
    );

    latestCameraRef.current = { zoom: nextZoom, center: liveCenter };
    setMapZoom(nextZoom);

    if (instance) {
      instance.setOption({
        geo: {
          zoom: nextZoom,
          ...(liveCenter ? { center: liveCenter } : {})
        }
      });
    }
  }, []);

  const handleZoomIn = useCallback(() => {
    applyCameraZoom((current) => current * ZOOM_STEP_FACTOR);
  }, [applyCameraZoom]);

  const handleZoomOut = useCallback(() => {
    applyCameraZoom((current) => current / ZOOM_STEP_FACTOR);
  }, [applyCameraZoom]);

  const handleRestoreView = useCallback(() => {
    latestCameraRef.current = { zoom: DEFAULT_MAP_ZOOM, center: undefined };
    setMapZoom(DEFAULT_MAP_ZOOM);
    setRestoreNonce((n) => n + 1);
  }, []);

  const isAtMinZoom = mapZoom <= MIN_MAP_ZOOM + 0.01;
  const isAtMaxZoom = mapZoom >= MAX_MAP_ZOOM - 0.01;

  return (
    <div className="relative w-full">
      <div className="flex flex-col gap-2.5 bg-white p-2.5 sm:p-3.5 rounded-xl shadow-2xs border border-[#efefef] w-full">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <h3 className="text-[15px] font-bold text-[#121722] m-0">Global Application Map</h3>
          </div>
          <div className="flex items-center gap-2.5 sm:gap-3 text-xs text-[#777c86] flex-wrap">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#121722] bg-[#faf9f7] px-3 py-1.5 rounded-lg border border-[#efefef] tabular-nums">
              <Building2 size={13} className="text-[#0068f9] shrink-0" />
              {locationGroups.length} Location Hubs
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#121722] bg-[#faf9f7] px-3 py-1.5 rounded-lg border border-[#efefef] tabular-nums">
              <MapPin size={13} className="text-emerald-600 shrink-0" />
              {applications.length} Total Applications
            </span>
          </div>
        </div>

        {!isMapLoaded && !mapError && (
          <div className="h-[600px] w-full flex flex-col items-center justify-center bg-[#faf9f7] rounded-lg border border-dashed border-[#efefef] text-[#777c86] gap-2">
            <Loader2 size={24} className="animate-spin text-[#0068f9]" />
            <span className="text-xs font-medium">Loading World Map resources...</span>
          </div>
        )}

        {mapError && (
          <div className="p-4 bg-amber-50 border border-amber-200 text-amber-800 rounded-lg text-xs flex items-center gap-2">
            <Info size={16} />
            {mapError}
          </div>
        )}

        {isMapLoaded && option && (
          <div className="relative w-full h-[600px]">
            <div
              className="absolute top-3 right-3 z-10 flex flex-col bg-white border border-[#efefef] rounded-xl shadow-2xs overflow-hidden divide-y divide-[#efefef]"
              role="group"
              aria-label="Map camera controls"
            >
              <button
                type="button"
                onClick={handleZoomIn}
                disabled={isAtMaxZoom}
                title="Zoom in"
                aria-label="Zoom in map"
                className="w-9 h-9 flex items-center justify-center text-[#121722] hover:bg-[#faf9f7] active:bg-[#e8f1ff] active:text-[#0068f9] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0068f9]"
              >
                <Plus size={16} strokeWidth={2} />
              </button>
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={isAtMinZoom}
                title="Zoom out"
                aria-label="Zoom out map"
                className="w-9 h-9 flex items-center justify-center text-[#121722] hover:bg-[#faf9f7] active:bg-[#e8f1ff] active:text-[#0068f9] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0068f9]"
              >
                <Minus size={16} strokeWidth={2} />
              </button>
              <button
                type="button"
                onClick={handleRestoreView}
                title="Restore default view"
                aria-label="Restore default map view"
                className="w-9 h-9 flex items-center justify-center text-[#121722] hover:bg-[#faf9f7] hover:text-[#0068f9] active:bg-[#e8f1ff] active:text-[#0068f9] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0068f9]"
              >
                <RotateCcw size={15} strokeWidth={2} />
              </button>
            </div>
            <ReactECharts
              ref={chartRef}
              option={option}
              style={{ height: '100%', width: '100%' }}
              notMerge={true}
              onEvents={{
                'georoam': () => {
                  const instance = chartRef.current?.getEchartsInstance();
                  const currentGeo = (instance?.getOption()?.geo as Array<{ zoom?: number; center?: [number, number] }> | undefined)?.[0];
                  if (currentGeo) {
                    const nextZoom = typeof currentGeo.zoom === 'number' ? currentGeo.zoom : latestCameraRef.current.zoom;
                    const nextCenter = Array.isArray(currentGeo.center) && currentGeo.center.length === 2
                      ? (currentGeo.center as [number, number])
                      : latestCameraRef.current.center;
                    latestCameraRef.current = { zoom: nextZoom, center: nextCenter };
                    setMapZoom(nextZoom);
                  }
                },
                'click': (params: any) => {
                  if (params.seriesType === 'scatter' || params.seriesType === 'effectScatter') {
                    const count = Number(params.value && params.value[2] ? params.value[2] : 0);
                    const country = params.value && params.value[4];
                    if (country && count >= 1) onLocationSelect?.(country);
                  } else if (params.componentType === 'geo' || params.seriesType === 'map') {
                    const echartsName = String(params.name || '');
                    const matched = activeCountryLookup.get(echartsName.toLowerCase());
                    if (matched && matched.count >= 1) {
                      onLocationSelect?.(matched.country);
                    }
                  }
                }
              }}
            />
          </div>
        )}

        {/* Location Pills Breakdown */}
        {locationGroups.length > 0 && (
          <div className="pt-3 border-t border-[#efefef]">
            <div className="text-[11px] font-medium text-[#777c86] mb-2">Locations</div>
            <div className="flex flex-wrap gap-2 max-h-28 overflow-y-auto pr-1">
              {locationGroups.map((g, idx) => (
                <button 
                  key={idx}
                  onClick={() => onLocationSelect?.(g.country)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#faf9f7] hover:bg-white border border-[#efefef] rounded-lg text-xs font-medium text-[#121722] transition-colors cursor-pointer"
                >
                  <span>{getCountryFlagEmoji(g.country)}</span>
                  <span>{g.city}, {g.country}</span>
                  <span className="ml-1 px-1.5 py-0.5 bg-[#0068f9]/10 text-[#0068f9] rounded-[4px] text-[10px] font-semibold tabular-nums">
                    {g.count}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
