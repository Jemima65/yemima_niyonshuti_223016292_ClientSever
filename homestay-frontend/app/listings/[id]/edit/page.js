"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "../../../../lib/supabase";

export default function EditListing() {
  const { id } = useParams();
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ text: "", ok: false });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api(`/listings/${id}/`).then((res) => {
      if (res.ok) {
        setTitle(res.body.title);
        setPrice(res.body.price);
        setImage(res.body.image_url);
      } else {
        setMsg({ text: "Could not load this listing.", ok: false });
      }
      setLoading(false);
    });
  }, [id]);

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setMsg({ text: "", ok: false });
    const res = await api(`/listings/${id}/`, {
      method: "PATCH",
      body: JSON.stringify({ title, price }),
    });
    if (res.ok) {
      router.push(`/listings/${id}`);
    } else {
      const b = res.body || {};
      setMsg({
        text:
          b.detail ||
          (b.title && `Title: ${b.title[0]}`) ||
          (b.price && `Price: ${b.price[0]}`) ||
          `Something went wrong (${res.status}).`,
        ok: false,
      });
    }
    setBusy(false);
  }

  async function remove() {
    if (!confirm("Delete this listing? This cannot be undone.")) return;
    const res = await api(`/listings/${id}/`, { method: "DELETE" });
    if (res.ok) router.push("/listings");
    else setMsg({ text: (res.body && res.body.detail) || `Delete failed (${res.status}).`, ok: false });
  }

  const input =
    "w-full rounded-lg border border-gray-600 bg-transparent px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30";

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-gray-900 to-black">
      <header className="sticky top-0 z-10 backdrop-blur bg-black/40 border-b border-white/10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/listings" className="text-xl font-bold">🏡 Homestays</Link>
          <Link href={`/listings/${id}`}
            className="text-sm rounded-lg border border-white/20 hover:bg-white/10 transition px-4 py-2">
            &larr; Back to listing
          </Link>
        </div>
      </header>

      <main className="flex justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl bg-white/5 backdrop-blur border border-white/10 p-8 shadow-2xl">
          <h1 className="text-2xl font-bold">Edit listing</h1>
          <p className="text-sm text-gray-400 mt-1 mb-6">Only the host who owns it can save changes.</p>

          {loading ? (
            <div className="space-y-4">
              <div className="h-12 rounded-lg bg-white/10 animate-pulse" />
              <div className="h-12 rounded-lg bg-white/10 animate-pulse" />
            </div>
          ) : (
            <form onSubmit={save} className="flex flex-col gap-4">
              {image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={image} alt={title} className="w-full h-44 object-cover rounded-lg bg-gray-800" />
              )}
              <input className={input} value={title} placeholder="Title"
                onChange={(e) => setTitle(e.target.value)} required />
              <input className={input} type="number" step="0.01" min="0.01" value={price}
                placeholder="Price per night ($)" onChange={(e) => setPrice(e.target.value)} required />
              <button disabled={busy}
                className="rounded-lg bg-emerald-600 hover:bg-emerald-500 transition py-3 font-semibold disabled:opacity-50">
                {busy ? "Saving..." : "Save changes"}
              </button>
              <button type="button" onClick={remove}
                className="rounded-lg border border-red-500/60 text-red-400 hover:bg-red-500/10 transition py-3 font-semibold">
                Delete listing
              </button>
              {msg.text && (
                <p className={`text-sm text-center ${msg.ok ? "text-emerald-400" : "text-red-400"}`}>{msg.text}</p>
              )}
            </form>
          )}
        </div>
      </main>
    </div>
  );
}