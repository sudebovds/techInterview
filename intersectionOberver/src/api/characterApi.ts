import type { Character, CharacterApiResponse, Episode, EpisodeApiResponse, Location, LocationApiResponse, Filters } from '../types';

const BASE_URL = 'https://rickandmortyapi.com/api';

export const buildCharacterUrl = (page: number, filters: Filters): string => {
  const params = new URLSearchParams();
  params.set('page', page.toString());
  
  if (filters.name) params.set('name', filters.name);
  if (filters.status) params.set('status', filters.status);
  if (filters.species) params.set('species', filters.species);
  if (filters.gender) params.set('gender', filters.gender);
  
  return `${BASE_URL}/character?${params.toString()}`;
};

export const fetchCharacters = async (
  page: number,
  filters: Filters,
  signal?: AbortSignal
): Promise<CharacterApiResponse> => {
  const url = buildCharacterUrl(page, filters);
  const response = await fetch(url, { signal });
  
  if (!response.ok) {
    if (response.status === 404) {
      return { info: { count: 0, pages: 0, next: null, prev: null }, results: [] };
    }
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  return response.json();
};

export const fetchCharacterById = async (id: number, signal?: AbortSignal): Promise<Character> => {
  const response = await fetch(`${BASE_URL}/character/${id}`, { signal });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  return response.json();
};

export const fetchEpisodeById = async (id: number, signal?: AbortSignal): Promise<Episode> => {
  const response = await fetch(`${BASE_URL}/episode/${id}`, { signal });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  return response.json();
};

export const fetchEpisodesByIds = async (ids: number[], signal?: AbortSignal): Promise<Episode[]> => {
  if (ids.length === 0) return [];
  
  const idsString = ids.join(',');
  const response = await fetch(`${BASE_URL}/episode/${idsString}`, { signal });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  const data = await response.json();
  return Array.isArray(data) ? data : [data];
};

export const fetchAllEpisodes = async (signal?: AbortSignal): Promise<Episode[]> => {
  const allEpisodes: Episode[] = [];
  let nextUrl: string | null = `${BASE_URL}/episode`;
  
  while (nextUrl) {
    const response = await fetch(nextUrl, { signal });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    
    const data: EpisodeApiResponse = await response.json();
    allEpisodes.push(...data.results);
    nextUrl = data.info.next;
  }
  
  return allEpisodes;
};

export const fetchAllLocations = async (signal?: AbortSignal): Promise<Location[]> => {
  const allLocations: Location[] = [];
  let nextUrl: string | null = `${BASE_URL}/location`;
  
  while (nextUrl) {
    const response = await fetch(nextUrl, { signal });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    
    const data: LocationApiResponse = await response.json();
    allLocations.push(...data.results);
    nextUrl = data.info.next;
  }
  
  return allLocations;
};

export const fetchLocationById = async (id: number, signal?: AbortSignal): Promise<Location> => {
  const response = await fetch(`${BASE_URL}/location/${id}`, { signal });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  return response.json();
};

export const extractIdFromUrl = (url: string): number => {
  const match = url.match(/\/(\d+)$/);
  return match ? parseInt(match[1], 10) : 0;
};
