"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api, supabase } from "../../lib/supabase";

export default function ListingsPage() {
  const [listings, setListings] = useState(null);
  const [error, setError] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);

  async function load() {
    setListings(null);
    setError("");
    try {
      const res = await api("/listings/");
      if (!res.ok) throw new Error(`Server returned ${res.status}`);
      // works with both a plain list and a paginated { results: [...] } reply
      setListings(Array.isArray(res.body) ? res.body : res.body.results);
    } catch (e) {
      setError(e.message || "Could not reach the server.");
    }
  }

  useEffect(() => {
    load();
    supabase.auth.getSession().then(({ data }) => setLoggedIn(!!data.session));
  }, []);

  async function logout() {
    await supabase.auth.signOut();
    window.location.href = "/login";
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-gray-900 to-black">
      {/* Top bar */}
      <header className="sticky top-0 z-10 backdrop-blur bg-black/40 border-b border-white/10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/listings" className="text-xl font-bold">🏡 Homestays</Link>
          <nav className="flex items-center gap-3 text-sm">
            <Link href="/listings/new"
              className="rounded-lg bg-emerald-600 hover:bg-emerald-500 transition px-4 py-2 font-semibold">
              + Add listing
            </Link>
            {loggedIn ? (
              <button onClick={logout}
                className="rounded-lg border border-white/20 hover:bg-white/10 transition px-4 py-2">
                Log out
              </button>
            ) : (
              <Link href="/login"
                className="rounded-lg border border-white/20 hover:bg-white/10 transition px-4 py-2">
                Log in
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold mb-1">Find your stay</h1>
        <p className="text-gray-400 mb-8">Cozy places hosted by real people.</p>

        {/* Error state */}
        {error && (
          <div className="rounded-xl border border-red-500/50 bg-red-500/10 p-6 text-center">
            <p className="mb-3 text-red-300">Something went wrong: {error}</p>
            <button onClick={load}
              className="rounded-lg bg-red-500 hover:bg-red-400 transition px-4 py-2 font-semibold">
              Try again
            </button>
          </div>
        )}

        {/* Loading state: skeleton cards */}
        {!error && listings === null && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="rounded-2xl bg-white/5 animate-pulse h-72" />
            ))}
          </div>
        )}

        {/* Empty state */}
        {!error && listings && listings.length === 0 && (
          <div className="rounded-xl border border-white/10 bg-white/5 p-10 text-center">
            <p className="text-4xl mb-2">🏠</p>
            <p className="mb-4">No listings yet. Be the first to add one.</p>
            <Link href="/listings/new"
              className="rounded-lg bg-emerald-600 hover:bg-emerald-500 transition px-4 py-2 font-semibold">
              Add a listing
            </Link>
          </div>
        )}

        {/* Listing cards */}
        {listings && listings.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((l) => (
              <Link key={l.id} href={`/listings/${l.id}`}
                className="group rounded-2xl overflow-hidden bg-white/5 border border-white/10 hover:border-emerald-500/60 hover:-translate-y-1 transition">
                <div className="relative h-52 overflow-hidden bg-gray-800">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={l.image_url} alt={l.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                  <span className="absolute bottom-3 right-3 rounded-full bg-black/70 px-3 py-1 text-sm font-semibold">
                    ${l.price} <span className="text-gray-300 font-normal">/ night</span>
                  </span>
                </div>
                <div className="p-4">
                  <h2 className="font-semibold text-lg">{l.title}</h2>
                  <p className="text-sm text-emerald-400 mt-1">View details &rarr;</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}