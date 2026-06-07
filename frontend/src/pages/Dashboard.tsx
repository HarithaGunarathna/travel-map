import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useMapsStore } from '../store/mapsStore';
import MapCard from '../components/Maps/MapCard';
import CreateMapModal from '../components/Maps/CreateMapModal';

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const maps = useMapsStore((s) => s.maps);
  const loading = useMapsStore((s) => s.loading);
  const error = useMapsStore((s) => s.error);
  const fetchMaps = useMapsStore((s) => s.fetchMaps);

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    fetchMaps();
  }, [fetchMaps]);

  const filteredMaps = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return maps;
    return maps.filter((m) => m.name.toLowerCase().includes(q));
  }, [maps, search]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-stone-100">
      <header className="border-b border-stone-200 bg-stone-50/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-stone-800">
              Travel Diary
            </h1>
            <p className="text-xs text-stone-500">{user?.email}</p>
          </div>
          <button
            onClick={handleSignOut}
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-stone-600 transition hover:bg-stone-200"
          >
            Sign out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-stone-800">Your maps</h2>
            <p className="text-sm text-stone-500">
              Map the places you&apos;ve been, and dream where you&apos;re going
              next.
            </p>
          </div>
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-amber-700 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-amber-800"
          >
            <span className="text-base leading-none">+</span> New Map
          </button>
        </div>

        <div className="mb-6">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search maps by name…"
            className="w-full max-w-sm rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
          />
        </div>

        {loading && (
          <p className="py-16 text-center text-stone-400">Loading your maps…</p>
        )}

        {error && !loading && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && filteredMaps.length === 0 && (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-stone-50 px-6 py-16 text-center">
            <p className="text-stone-600">
              {maps.length === 0
                ? 'No maps yet — create your first one.'
                : 'No maps match your search.'}
            </p>
            {maps.length === 0 && (
              <button
                onClick={() => setModalOpen(true)}
                className="mt-4 rounded-lg bg-amber-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-amber-800"
              >
                + New Map
              </button>
            )}
          </div>
        )}

        {!loading && !error && filteredMaps.length > 0 && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredMaps.map((map) => (
              <MapCard key={map.id} map={map} />
            ))}
          </div>
        )}
      </main>

      <CreateMapModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
