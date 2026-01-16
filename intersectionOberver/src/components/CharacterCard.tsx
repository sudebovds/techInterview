import { Link } from 'react-router-dom';
import type { Character, Episode } from '../types';

interface CharacterCardProps {
  character: Character;
  firstEpisode?: Episode;
}

export function CharacterCard({ character, firstEpisode }: CharacterCardProps) {
  const statusColor = {
    Alive: 'bg-green-500',
    Dead: 'bg-red-500',
    unknown: 'bg-gray-500',
  }[character.status];

  return (
    <Link
      to={`/character/${character.id}`}
      className="group bg-gray-800 rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 hover:ring-2 hover:ring-blue-500"
    >
      <div className="relative">
        <img
          src={character.image}
          alt={character.name}
          className="w-full h-48 object-cover"
          loading="lazy"
        />
        <div className="absolute top-2 right-2 flex items-center gap-1 bg-black/70 px-2 py-1 rounded-full">
          <span className={`w-2 h-2 rounded-full ${statusColor}`}></span>
          <span className="text-xs text-white">{character.status}</span>
        </div>
      </div>
      
      <div className="p-4">
        <h2 className="text-lg font-bold text-white truncate group-hover:text-blue-400 transition-colors">
          {character.name}
        </h2>
        
        <div className="mt-2 space-y-1">
          <p className="text-sm text-gray-400">
            <span className="text-gray-500">Species:</span> {character.species}
          </p>
          
          {firstEpisode && (
            <div className="text-sm text-gray-400">
              <span className="text-gray-500">First seen in:</span>
              <p className="text-blue-400 truncate" title={firstEpisode.name}>
                {firstEpisode.episode} - {firstEpisode.name}
              </p>
            </div>
          )}
          
          <p className="text-sm text-gray-400">
            <span className="text-gray-500">Location:</span>
            <span className="block truncate" title={character.location.name}>
              {character.location.name}
            </span>
          </p>
        </div>
      </div>
    </Link>
  );
}
