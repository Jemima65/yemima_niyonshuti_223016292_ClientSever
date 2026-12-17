"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { api } from "../../../lib/supabase";

export default function ListingDetail() {
  const { id } = useParams();
  const [listing, setListing] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [formMsg, setFormMsg] = useState({ text: "", ok: false });
  const [submitting, setSubmitting] = useState(false);
  const [active, setActive] = useState(0);
  const [stayDate, setStayDate] = useState("");
  const [bookMsg, setBookMsg] = useState({ text: "", ok: false });
  const [booking, setBooking] = useState(false);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const l = await api(`/listings/${id}/`);
      if (l.status === 404) throw new Error("This listing does not exist.");
      if (!l.ok) throw new Error(`Server returned ${l.status}`);
      setListing(l.body);
      const r = await api(`/listings/${id}/reviews/`);
      if (r.ok) setReviews(r.body);
    } catch (e) {
      setError(e.message || "Could not reach the server.");
    }
    setLoading(false);
  }

  useEffect(() => { load(); }, [id]);

  async function book(e) {
    e.preventDefault();
    setBooking(true);
    setBookMsg({ text: "", ok: false });
    const res = await api("/bookings/", {
      method: "POST",
      body: JSON.stringify({ listing: Number(id), stay_date: stayDate }),
    });
    if (res.ok) {
      setBookMsg({ text: "Booked! Enjoy your stay.", ok: true });
    } else {
      const b = res.body || {};
      setBookMsg({
        text:
          b.detail ||
          (b.stay_date && `Date: ${b.stay_date[0]}`) ||
          (b.listing && b.listing[0]) ||
          `Something went wrong (${res.status}).`,
        ok: false,
      });
    }
    setBooking(false);
  }

  async function submitReview(e) {
    e.preventDefault();
    setSubmitting(true);
    setFormMsg({ text: "", ok: false });
    const res = await api("/reviews/", {
      method: "POST",
      body: JSON.stringify({ listing: Number(id), rating: Number(rating) }),
    });
    if (res.ok) {
      setFormMsg({ text: "Thanks! Your review was added.", ok: true });
      load();
    } else {
      const b = res.body || {};
      const text =
        b.detail ||
        (b.rating && b.rating[0]) ||
        (b.listing && b.listing[0]) ||
        `Something went wrong (${res.status}).`;
      setFormMsg({ text, ok: false });
    }
    setSubmitting(false);
  }

  const shell = "min-h-screen bg-gradient-to-br from-emerald-900 via-gray-900 to-black";

  if (loading)
    return (
      <div className={shell}>
        <main className="max-w-5xl mx-auto px-6 py-10">
          <div className="h-8 w-48 rounded bg-white/10 animate-pulse mb-6" />
          <div className="h-96 rounded-2xl bg-white/5 animate-pulse" />
        </main>
      </div>
    );

  if (error)
    return (
      <div className={shell}>
        <main className="max-w-xl mx-auto px-6 py-16 text-center">
          <div className="rounded-xl border border-red-500/50 bg-red-500/10 p-6">
            <p className="mb-4 text-red-300">Something went wrong: {error}</p>
            <button onClick={load}
              className="rounded-lg bg-red-500 hover:bg-red-400 transition px-4 py-2 font-semibold mr-3">
              Try again
            </button>
            <Link href="/listings" className="underline">Back to listings</Link>
          </div>
        </main>
      </div>
    );

  const avg = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  // Gallery: uses the listing image. Add more URLs to this array later.
  const images = [listing.image_url];

  const field =
    "rounded-lg border border-gray-600 bg-transparent px-4 py-3 text-sm outline-none focus:border-emerald-500";

  return (
    <div className={shell}>
      <header className="sticky top-0 z-10 backdrop-blur bg-black/40 border-b border-white/10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/listings" className="text-xl font-bold">🏡 Homestays</Link>
          <Link href="/listings" className="text-sm rounded-lg border border-white/20 hover:bg-white/10 transition px-4 py-2">
            &larr; All listings
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10 grid gap-10 lg:grid-cols-3">
        {/* Left: gallery + reviews */}
        <section className="lg:col-span-2">
          <div className="rounded-2xl overflow-hidden bg-gray-800 border border-white/10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={images[active]} alt={listing.title}
              className="w-full h-80 sm:h-96 object-cover" />
          </div>
          <div className="flex gap-3 mt-3">
            {images.map((src, i) => (
              <button key={i} onClick={() => setActive(i)}
                className={`h-16 w-24 rounded-lg overflow-hidden border-2 transition ${
                  i === active ? "border-emerald-500" : "border-transparent opacity-70 hover:opacity-100"
                }`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>

          <h2 className="text-2xl font-semibold mt-10 mb-4 flex items-center gap-3">
            Reviews
            {avg && (
              <span className="text-sm rounded-full bg-emerald-500/20 text-emerald-300 px-3 py-1">
                ★ {avg} / 5 ({reviews.length})
              </span>
            )}
          </h2>
          {reviews.length === 0 ? (
            <p className="rounded-xl border border-white/10 bg-white/5 p-6 text-gray-400">
              No reviews yet. Be the first after your stay.
            </p>
          ) : (
            <ul className="grid gap-3">
              {reviews.map((r) => (
                <li key={r.id} className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                  <span className="text-amber-400">{"★".repeat(r.rating)}</span>
                  <span className="text-gray-600">{"★".repeat(5 - r.rating)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Right: info + booking + review forms */}
        <aside className="lg:col-span-1">
          <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur p-6 sticky top-24">
            <h1 className="text-2xl font-bold">{listing.title}</h1>
            <p className="text-3xl font-semibold text-emerald-400 mt-2">
              ${listing.price} <span className="text-base text-gray-400 font-normal">/ night</span>
            </p>
            <Link href={`/listings/${id}/edit`}
              className="inline-block mt-4 text-sm underline text-gray-300 hover:text-white">
              Edit this listing
            </Link>

            <hr className="my-6 border-white/10" />

            {/* Book this stay */}
            <form onSubmit={book} className="flex flex-col gap-3">
              <h3 className="font-semibold">Book this stay</h3>
              <input type="date" value={stayDate}
                onChange={(e) => setStayDate(e.target.value)}
                className={field} required />
              <button disabled={booking}
                className="rounded-lg bg-emerald-600 hover:bg-emerald-500 transition py-3 font-semibold disabled:opacity-50">
                {booking ? "Booking..." : "Book now"}
              </button>
              {bookMsg.text && (
                <p className={`text-sm ${bookMsg.ok ? "text-emerald-400" : "text-red-400"}`}>
                  {bookMsg.text}
                </p>
              )}
            </form>

            <hr className="my-6 border-white/10" />

            {/* Write a review */}
            <form onSubmit={submitReview} className="flex flex-col gap-3">
              <h3 className="font-semibold">Write a review</h3>
              <select value={rating} onChange={(e) => setRating(e.target.value)}
                className={field}>
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n} className="text-black">{n} star{n > 1 ? "s" : ""}</option>
                ))}
              </select>
              <button disabled={submitting}
                className="rounded-lg bg-emerald-600 hover:bg-emerald-500 transition py-3 font-semibold disabled:opacity-50">
                {submitting ? "Sending..." : "Submit review"}
              </button>
              {formMsg.text && (
                <p className={`text-sm ${formMsg.ok ? "text-emerald-400" : "text-red-400"}`}>
                  {formMsg.text}
                </p>
              )}
            </form>
          </div>
        </aside>
      </main>
    </div>
  );
}