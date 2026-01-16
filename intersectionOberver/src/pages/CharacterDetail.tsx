import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import type { Character, Episode } from '../types';
import { fetchCharacterById, fetchEpisodesByIds, extractIdFromUrl } from '../api/characterApi';

export function CharacterDetail() {
  const { id } = useParams<{ id: string }>();
  const [character, setCharacter] = useState<Character | null>(null);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      if (!id) return;

      setLoading(true);
      setError(null);

      try {
        const charData = await fetchCharacterById(parseInt(id), controller.signal);
        setCharacter(charData);

        // Fetch all episodes for this character
        const episodeIds = charData.episode.map(ep => extractIdFromUrl(ep));
        const episodesData = await fetchEpisodesByIds(episodeIds, controller.signal);
        setEpisodes(episodesData);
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
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading character...</div>
      </div>
    );
  }

  if (error || !character) {
    return (
      <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center gap-4">
        <div className="text-red-500 text-xl">
          {error || 'Character not found'}
        </div>
        <Link
          to="/"
          className="text-blue-400 hover:text-blue-300 transition-colors"
        >
          ← Back to characters
        </Link>
      </div>
    );
  }

  const statusColor = {
    Alive: 'bg-green-500',
    Dead: 'bg-red-500',
    unknown: 'bg-gray-500',
  }[character.status];

  return (
    <div className="min-h-screen bg-gray-900 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Back button */}
        <Link
          to="/"
          className="inline-flex items-center text-blue-400 hover:text-blue-300 transition-colors mb-6"
        >
          <svg
            className="w-5 h-5 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back to characters
        </Link>

        {/* Character Info Card */}
        <div className="bg-gray-800 rounded-lg overflow-hidden shadow-xl">
          <div className="md:flex">
            {/* Image */}
            <div className="md:w-1/3">
              <img
                src={character.image}
                alt={character.name}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Details */}
            <div className="md:w-2/3 p-6">
              <div className="flex items-center gap-3 mb-4">
                <h1 className="text-3xl font-bold text-white">{character.name}</h1>
                <div className="flex items-center gap-1 bg-gray-700 px-3 py-1 rounded-full">
                  <span className={`w-3 h-3 rounded-full ${statusColor}`}></span>
                  <span className="text-sm text-white">{character.status}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InfoItem label="Species" value={character.species} />
                <InfoItem label="Gender" value={character.gender} />
                <InfoItem label="Type" value={character.type || 'N/A'} />
                <InfoItem label="Origin" value={character.origin.name} />
                <InfoItem label="Location" value={character.location.name} />
                <InfoItem 
                  label="Episodes" 
                  value={`Appeared in ${character.episode.length} episodes`} 
                />
                <InfoItem 
                  label="Created" 
                  value={new Date(character.created).toLocaleDateString()} 
                />
              </div>
            </div>
          </div>
        </div>

        {/* Episodes List */}
        <div className="mt-8">
          <h2 className="text-2xl font-bold text-white mb-4">
            Episode Appearances ({episodes.length})
          </h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {episodes.map((episode) => (
              <div
                key={episode.id}
                className="bg-gray-800 rounded-lg p-4 hover:bg-gray-700 transition-colors"
              >
                <div className="text-blue-400 font-semibold text-sm">
                  {episode.episode}
                </div>
                <div className="text-white font-medium mt-1">
                  {episode.name}
                </div>
                <div className="text-gray-400 text-sm mt-1">
                  {episode.air_date}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

interface InfoItemProps {
  label: string;
  value: string;
}

function InfoItem({ label, value }: InfoItemProps) {
  return (
    <div>
      <dt className="text-gray-400 text-sm">{label}</dt>
      <dd className="text-white font-medium">{value}</dd>
    </div>
  );
}
