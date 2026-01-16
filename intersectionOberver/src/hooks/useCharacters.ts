import { useState, useEffect, useCallback, useRef } from 'react';
import type { Character, Filters, Episode, Location } from '../types';
import { INITIAL_FILTERS } from '../types';
import { 
  fetchCharacters, 
  fetchAllEpisodes, 
  fetchAllLocations,
  extractIdFromUrl 
} from '../api/characterApi';
import { useDebouncedThrottledSearch } from './useSearch';

interface UseCharactersReturn {
  characters: Character[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  loadMore: () => void;
  filters: Filters;
  setFilters: React.Dispatch<React.SetStateAction<Filters>>;
  resetFilters: () => void;
  episodes: Episode[];
  locations: Location[];
  episodeMap: Map<number, Episode>;
  firstEpisodeMap: Map<number, Episode>;
}

export function useCharacters(): UseCharactersReturn {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [filters, setFilters] = useState<Filters>(INITIAL_FILTERS);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [episodeMap, setEpisodeMap] = useState<Map<number, Episode>>(new Map());
  const [firstEpisodeMap, setFirstEpisodeMap] = useState<Map<number, Episode>>(new Map());
  
  const debouncedSearchName = useDebouncedThrottledSearch(filters.name, 300, 500);
  const isInitialMount = useRef(true);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Fetch episodes and locations for filter dropdowns
  useEffect(() => {
    const controller = new AbortController();
    
    const fetchFilterData = async () => {
      try {
        const [episodesData, locationsData] = await Promise.all([
          fetchAllEpisodes(controller.signal),
          fetchAllLocations(controller.signal),
        ]);
        setEpisodes(episodesData);
        setLocations(locationsData);
        
        const epMap = new Map<number, Episode>();
        episodesData.forEach(ep => epMap.set(ep.id, ep));
        setEpisodeMap(epMap);
      } catch (err) {
        if (err instanceof Error && err.name !== 'AbortError') {
          console.error('Error fetching filter data:', err);
        }
      }
    };
    
    fetchFilterData();
    
    return () => controller.abort();
  }, []);

  // Fetch first episodes for displayed characters
  useEffect(() => {
    if (characters.length === 0 || episodeMap.size === 0) return;
    
    const firstEpIds = new Set<number>();
    characters.forEach(char => {
      if (char.episode.length > 0) {
        const epId = extractIdFromUrl(char.episode[0]);
        if (epId && !firstEpisodeMap.has(char.id)) {
          firstEpIds.add(epId);
        }
      }
    });

    if (firstEpIds.size === 0) return;

    const newFirstEpMap = new Map(firstEpisodeMap);
    characters.forEach(char => {
      if (char.episode.length > 0) {
        const epId = extractIdFromUrl(char.episode[0]);
        const episode = episodeMap.get(epId);
        if (episode) {
          newFirstEpMap.set(char.id, episode);
        }
      }
    });
    
    setFirstEpisodeMap(newFirstEpMap);
  }, [characters, episodeMap]);

  // Fetch characters when filters change (reset to page 1)
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    setPage(1);
    setCharacters([]);
    setHasMore(true);
    setFirstEpisodeMap(new Map());
  }, [debouncedSearchName, filters.status, filters.species, filters.gender, filters.origin, filters.location, filters.episode]);

  // Fetch characters
  useEffect(() => {
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        const filtersWithDebouncedName = {
          ...filters,
          name: debouncedSearchName,
        };

        const data = await fetchCharacters(page, filtersWithDebouncedName, controller.signal);
        
        let filteredResults = data.results;

        // Client-side filtering for origin and location (API doesn't support these filters)
        if (filters.origin) {
          filteredResults = filteredResults.filter(char => 
            char.origin.name.toLowerCase().includes(filters.origin.toLowerCase())
          );
        }
        
        if (filters.location) {
          filteredResults = filteredResults.filter(char => 
            char.location.name.toLowerCase().includes(filters.location.toLowerCase())
          );
        }

        // Client-side filtering for episode
        if (filters.episode) {
          const episodeId = parseInt(filters.episode);
          if (!isNaN(episodeId)) {
            filteredResults = filteredResults.filter(char => 
              char.episode.some(ep => extractIdFromUrl(ep) === episodeId)
            );
          }
        }

        if (page === 1) {
          setCharacters(filteredResults);
        } else {
          setCharacters(prev => [...prev, ...filteredResults]);
        }

        setHasMore(data.info.next !== null);
      } catch (err) {
        if (err instanceof Error && err.name !== 'AbortError') {
          console.error('Fetch error:', err);
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    return () => controller.abort();
  }, [page, debouncedSearchName, filters.status, filters.species, filters.gender, filters.origin, filters.location, filters.episode]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      setPage(prev => prev + 1);
    }
  }, [loading, hasMore]);

  const resetFilters = useCallback(() => {
    setFilters(INITIAL_FILTERS);
  }, []);

  return {
    characters,
    loading,
    error,
    hasMore,
    loadMore,
    filters,
    setFilters,
    resetFilters,
    episodes,
    locations,
    episodeMap,
    firstEpisodeMap,
  };
}
