"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api, supabase } from "../../../lib/supabase";

export default function NewListing() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  function pickFile(e) {
    const f = e.target.files[0];
    setFile(f || null);
    setPreview(f ? URL.createObjectURL(f) : "");
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setMsg("");

    if (!file) {
      setMsg("Please choose an image.");
      setBusy(false);
      return;
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = `${Date.now()}_${safeName}`;
    const { error: upErr } = await supabase.storage.from("listing_images").upload(path, file);
    if (upErr) {
      setMsg(`Image upload failed: ${upErr.message}`);
      setBusy(false);
      return;
    }
    const { data } = supabase.storage.from("listing_images").getPublicUrl(path);

    const res = await api("/listings/", {
      method: "POST",
      body: JSON.stringify({ title, price, image_url: data.publicUrl }),
    });

    if (res.ok) {
      router.push(`/listings/${res.body.id}`);
    } else {
      const b = res.body || {};
      setMsg(
        b.detail ||
          (b.title && `Title: ${b.title[0]}`) ||
          (b.price && `Price: ${b.price[0]}`) ||
          (b.image_url && `Image: ${b.image_url[0]}`) ||
          `Something went wrong (${res.status}).`
      );
    }
    setBusy(false);
  }

  const input =
    "w-full rounded-lg border border-gray-600 bg-transparent px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30";

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-gray-900 to-black">
      <header className="sticky top-0 z-10 backdrop-blur bg-black/40 border-b border-white/10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/listings" className="text-xl font-bold">🏡 Homestays</Link>
          <Link href="/listings"
            className="text-sm rounded-lg border border-white/20 hover:bg-white/10 transition px-4 py-2">
            &larr; All listings
          </Link>
        </div>
      </header>

      <main className="flex justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl bg-white/5 backdrop-blur border border-white/10 p-8 shadow-2xl">
          <h1 className="text-2xl font-bold">Add a listing</h1>
          <p className="text-sm text-gray-400 mt-1 mb-6">Hosts only. Share your place with guests.</p>

          <form onSubmit={submit} className="flex flex-col gap-4">
            <input className={input} placeholder="Title (e.g. Cozy Lakeside Cabin)"
              value={title} onChange={(e) => setTitle(e.target.value)} required />
            <input className={input} type="number" step="0.01" min="0.01"
              placeholder="Price per night ($)" value={price}
              onChange={(e) => setPrice(e.target.value)} required />

            <label className="cursor-pointer rounded-lg border-2 border-dashed border-gray-600 hover:border-emerald-500 transition p-4 text-center text-sm text-gray-400">
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="Preview" className="w-full h-44 object-cover rounded-lg" />
              ) : (
                <span>📷 Click to choose a photo</span>
              )}
              <input type="file" accept="image/*" onChange={pickFile} className="hidden" />
            </label>

            <button disabled={busy}
              className="rounded-lg bg-emerald-600 hover:bg-emerald-500 transition py-3 font-semibold disabled:opacity-50">
              {busy ? "Saving..." : "Create listing"}
            </button>
            {msg && <p className="text-sm text-red-400 text-center">{msg}</p>}
          </form>
        </div>
      </main>
    </div>
  );
}