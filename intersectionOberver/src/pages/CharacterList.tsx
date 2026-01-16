import { useRef, useEffect, useCallback } from 'react';
import { CharacterCard } from '../components/CharacterCard';
import { CharacterFilters } from '../components/CharacterFilters';
import { SearchBar } from '../components/SearchBar';
import { useCharacters } from '../hooks/useCharacters';

export function CharacterList() {
  const {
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
    firstEpisodeMap,
  } = useCharacters();

  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  
  // Use refs to access current values in observer callback without re-creating observer
  const loadingRef = useRef(loading);
  const hasMoreRef = useRef(hasMore);
  const loadMoreFnRef = useRef(loadMore);
  
  // Keep refs in sync with current values
  useEffect(() => {
    loadingRef.current = loading;
    hasMoreRef.current = hasMore;
    loadMoreFnRef.current = loadMore;
  }, [loading, hasMore, loadMore]);

  // Stable callback that reads from refs
  const handleIntersection = useCallback((entries: IntersectionObserverEntry[]) => {
    const [entry] = entries;
    if (entry.isIntersecting && !loadingRef.current && hasMoreRef.current) {
      loadMoreFnRef.current();
    }
  }, []);

  // Set up intersection observer for infinite scroll
  // Re-run when characters change to ensure we observe the sentinel element
  useEffect(() => {
    const element = loadMoreRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(handleIntersection, {
      threshold: 0.1,
      rootMargin: '200px',
    });

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [handleIntersection, characters.length]); // Re-run when characters load to attach to sentinel

  const handleSearchChange = (value: string) => {
    setFilters(prev => ({ ...prev, name: value }));
  };

  return (
    <div className="min-h-screen bg-gray-900 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            Rick and Morty Characters
          </h1>
          <p className="text-gray-400">
            Browse and filter through all characters from the show
          </p>
        </div>

        {/* Search Bar */}
        <div className="flex justify-center mb-6">
          <SearchBar
            value={filters.name}
            onChange={handleSearchChange}
            placeholder="Search characters by name..."
          />
        </div>

        {/* Filters */}
        <CharacterFilters
          filters={filters}
          setFilters={setFilters}
          onReset={resetFilters}
          episodes={episodes}
          locations={locations}
        />

        {/* Results count */}
        {characters.length > 0 && (
          <p className="text-gray-400 mb-4">
            Showing {characters.length} characters
          </p>
        )}

        {/* Error state */}
        {error && characters.length === 0 && (
          <div className="text-center py-12">
            <p className="text-red-500 text-lg">Error: {error}</p>
            <button
              onClick={resetFilters}
              className="mt-4 text-blue-400 hover:text-blue-300"
            >
              Reset filters and try again
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && characters.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-400 text-lg">No characters found</p>
            <p className="text-gray-500 mt-2">
              Try adjusting your filters or search term
            </p>
            <button
              onClick={resetFilters}
              className="mt-4 text-blue-400 hover:text-blue-300"
            >
              Reset filters
            </button>
          </div>
        )}

        {/* Character Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {characters.map((character) => (
            <CharacterCard
              key={character.id}
              character={character}
              firstEpisode={firstEpisodeMap.get(character.id)}
            />
          ))}
        </div>

        {/* Loading indicator for initial load */}
        {loading && characters.length === 0 && (
          <div className="flex justify-center py-12">
            <div className="flex items-center gap-3 text-white">
              <svg
                className="animate-spin h-6 w-6 text-blue-500"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              <span>Loading characters...</span>
            </div>
          </div>
        )}

        {/* Infinite scroll trigger */}
        {characters.length > 0 && (
          <div ref={loadMoreRef} className="py-8 flex justify-center">
            {loading && (
              <div className="flex items-center gap-3 text-white">
                <svg
                  className="animate-spin h-5 w-5 text-blue-500"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                <span>Loading more...</span>
              </div>
            )}
            {!hasMore && !loading && (
              <p className="text-gray-500">No more characters to load</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
