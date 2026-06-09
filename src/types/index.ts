export interface Coords {
  lat: number;
  lon: number;
}

export interface CurrentWeather {
  city: string;
  country: string;
  temp: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  description: string;
  icon: string;
  dt: number;
}

export interface HourlyItem {
  dt: number;
  temp: number;
  pop: number;        // precipitation probability 0-1
  icon: string;
  description: string;
}

export interface DailyItem {
  dt: number;
  tempMin: number;
  tempMax: number;
  pop: number;
  icon: string;
  description: string;
}

export interface AQIData {
  aqi: number;        // 1–5 (WHO scale)
  pm2_5: number;
  pm10: number;
  label: string;      // "Good" | "Fair" | "Moderate" | "Poor" | "Very Poor"
}

export interface TravelScore {
  total: number;      // 0–100
  weatherScore: number;
  aqiScore: number;
  rainScore: number;
}

export interface FavoriteCity {
  id: string;
  name: string;
  country: string;
  lat: number;
  lon: number;
}

export interface WeatherAlert {
  id: string;
  cityId: string;
  cityName: string;
  type: 'temp_high' | 'temp_low' | 'rain' | 'aqi';
  threshold: number;
  enabled: boolean;
}