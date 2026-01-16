export interface Character {
  id: number;
  name: string;
  status: 'Alive' | 'Dead' | 'unknown';
  species: string;
  type: string;
  gender: 'Female' | 'Male' | 'Genderless' | 'unknown';
  origin: {
    name: string;
    url: string;
  };
  location: {
    name: string;
    url: string;
  };
  image: string;
  episode: string[];
  url: string;
  created: string;
}

export interface Episode {
  id: number;
  name: string;
  air_date: string;
  episode: string;
  characters: string[];
  url: string;
  created: string;
}

export interface Location {
  id: number;
  name: string;
  type: string;
  dimension: string;
  residents: string[];
  url: string;
  created: string;
}

export interface ApiInfo {
  count: number;
  pages: number;
  next: string | null;
  prev: string | null;
}

export interface CharacterApiResponse {
  info: ApiInfo;
  results: Character[];
}

export interface EpisodeApiResponse {
  info: ApiInfo;
  results: Episode[];
}

export interface LocationApiResponse {
  info: ApiInfo;
  results: Location[];
}

export interface Filters {
  name: string;
  status: string;
  species: string;
  gender: string;
  origin: string;
  location: string;
  episode: string;
}

export const INITIAL_FILTERS: Filters = {
  name: '',
  status: '',
  species: '',
  gender: '',
  origin: '',
  location: '',
  episode: '',
};

export const STATUS_OPTIONS = ['', 'Alive', 'Dead', 'unknown'] as const;
export const GENDER_OPTIONS = ['', 'Female', 'Male', 'Genderless', 'unknown'] as const;
