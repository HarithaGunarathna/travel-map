import { useState, type MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useMapsStore } from '../../store/mapsStore';
import type { TravelMap } from '../../types/map';

function formatMonthYear(iso: string): string {
  return new Date(iso).toLocaleString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

export default function MapCard({ map }: { map: TravelMap }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const deleteMap = useMapsStore((s) => s.deleteMap);

  const [deleting, setDeleting] = useState(false);
  const isOwner = user?.id === map.ownerId;

  const handleDelete = async (e: MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm(`Delete "${map.name}"? This cannot be undone.`)) return;
    setDeleting(true);
    try {
      await deleteMap(map.id);
    } catch {
      setDeleting(false);
    }
  };

  return (
    <button
      type="button"
      onClick={() => navigate(`/map/${map.id}`)}
      className="group flex w-full flex-col rounded-2xl border border-stone-200 bg-white p-5 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-semibold text-stone-800 group-hover:text-amber-800">
          {map.name}
        </h3>
        {isOwner && (
          <span
            role="button"
            tabIndex={0}
            aria-label={`Delete ${map.name}`}
            onClick={handleDelete}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                handleDelete(e as unknown as MouseEvent);
              }
            }}
            className="shrink-0 rounded-md px-2 py-1 text-xs font-medium text-stone-400 transition hover:bg-red-50 hover:text-red-600"
          >
            {deleting ? '…' : 'Delete'}
          </span>
        )}
      </div>

      <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm text-stone-500">
        {map.description || 'No description yet.'}
      </p>

      <div className="mt-4 flex items-center justify-between">
        <span className="text-xs text-stone-400">
          {formatMonthYear(map.createdAt)}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
          {map.collaboratorCount}{' '}
          {map.collaboratorCount === 1 ? 'collaborator' : 'collaborators'}
        </span>
      </div>
    </button>
  );
}
