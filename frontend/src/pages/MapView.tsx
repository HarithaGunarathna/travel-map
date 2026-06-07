import { Link, useParams } from 'react-router-dom';

export default function MapView() {
  const { id } = useParams<{ id: string }>();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 bg-stone-100 px-4">
      <h1 className="text-2xl font-bold text-stone-800">Map editor</h1>
      <p className="text-stone-500">
        Coming soon — map <code className="text-amber-800">{id}</code>
      </p>
      <Link
        to="/"
        className="rounded-lg bg-amber-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-amber-800"
      >
        Back to dashboard
      </Link>
    </main>
  );
}
