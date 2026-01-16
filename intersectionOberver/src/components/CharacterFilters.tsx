import type { Filters, Episode, Location } from '../types';
import { STATUS_OPTIONS, GENDER_OPTIONS } from '../types';

interface FiltersProps {
  filters: Filters;
  setFilters: React.Dispatch<React.SetStateAction<Filters>>;
  onReset: () => void;
  episodes: Episode[];
  locations: Location[];
}

export function CharacterFilters({ filters, setFilters, onReset, episodes, locations }: FiltersProps) {
  const handleChange = (key: keyof Filters) => (
    e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>
  ) => {
    setFilters(prev => ({ ...prev, [key]: e.target.value }));
  };

  // Get unique species from the API (we'll add common ones)
  const speciesOptions = ['', 'Human', 'Alien', 'Humanoid', 'Robot', 'Animal', 'Mythological Creature', 'Disease', 'Cronenberg', 'Poopybutthole', 'unknown'];

  // Get unique origins from locations
  const originOptions = ['', ...new Set(locations.map(loc => loc.name))].slice(0, 50);
  const locationOptions = ['', ...new Set(locations.map(loc => loc.name))].slice(0, 50);

  const hasActiveFilters = Object.values(filters).some(v => v !== '');

  return (
    <div className="bg-gray-800 rounded-lg p-4 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">Filters</h3>
        {hasActiveFilters && (
          <button
            onClick={onReset}
            className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
          >
            Reset all filters
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* Status Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">
            Status
          </label>
          <select
            value={filters.status}
            onChange={handleChange('status')}
            className="w-full bg-gray-700 text-white rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            {STATUS_OPTIONS.map(status => (
              <option key={status || 'all'} value={status}>
                {status || 'All'}
              </option>
            ))}
          </select>
        </div>

        {/* Gender Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">
            Gender
          </label>
          <select
            value={filters.gender}
            onChange={handleChange('gender')}
            className="w-full bg-gray-700 text-white rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            {GENDER_OPTIONS.map(gender => (
              <option key={gender || 'all'} value={gender}>
                {gender || 'All'}
              </option>
            ))}
          </select>
        </div>

        {/* Species Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">
            Species
          </label>
          <select
            value={filters.species}
            onChange={handleChange('species')}
            className="w-full bg-gray-700 text-white rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            {speciesOptions.map(species => (
              <option key={species || 'all'} value={species}>
                {species || 'All'}
              </option>
            ))}
          </select>
        </div>

        {/* Episode Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">
            First Episode
          </label>
          <select
            value={filters.episode}
            onChange={handleChange('episode')}
            className="w-full bg-gray-700 text-white rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            <option value="">All</option>
            {episodes.map(ep => (
              <option key={ep.id} value={ep.id}>
                {ep.episode} - {ep.name}
              </option>
            ))}
          </select>
        </div>

        {/* Origin Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">
            Origin
          </label>
          <select
            value={filters.origin}
            onChange={handleChange('origin')}
            className="w-full bg-gray-700 text-white rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            {originOptions.map(origin => (
              <option key={origin || 'all'} value={origin}>
                {origin || 'All'}
              </option>
            ))}
          </select>
        </div>

        {/* Location Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">
            Location
          </label>
          <select
            value={filters.location}
            onChange={handleChange('location')}
            className="w-full bg-gray-700 text-white rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            {locationOptions.map(location => (
              <option key={location || 'all'} value={location}>
                {location || 'All'}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
