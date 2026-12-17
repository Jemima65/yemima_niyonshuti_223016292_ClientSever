"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("guest");
  const [mode, setMode] = useState("login");
  const [message, setMessage] = useState({ text: "", ok: false });
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: "", ok: false });
    let error;
    if (mode === "signup") {
      ({ error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { role } },
      }));
      if (!error) setMessage({ text: "Account created. You can now log in.", ok: true });
    } else {
      ({ error } = await supabase.auth.signInWithPassword({ email, password }));
      if (!error) router.push("/listings");
    }
    if (error) setMessage({ text: error.message, ok: false });
    setLoading(false);
  }

  const input =
    "w-full rounded-lg border border-gray-600 bg-transparent px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30";

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-900 via-gray-900 to-black p-4">
      <div className="w-full max-w-md rounded-2xl bg-white/5 backdrop-blur border border-white/10 p-8 shadow-2xl">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">🏡</div>
          <h1 className="text-2xl font-bold">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            {mode === "login"
              ? "Log in to find or manage homestays"
              : "Join as a guest or a host"}
          </p>
        </div>

        <form onSubmit={submit} className="flex flex-col gap-4">
          <input className={input} type="email" placeholder="Email address"
            value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input className={input} type="password" placeholder="Password (8+ characters)"
            value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required />

          {mode === "signup" && (
            <div className="grid grid-cols-2 gap-3">
              {["guest", "host"].map((r) => (
                <button type="button" key={r} onClick={() => setRole(r)}
                  className={`rounded-lg border px-4 py-3 text-sm capitalize transition ${
                    role === r
                      ? "border-emerald-500 bg-emerald-500/20 text-emerald-300"
                      : "border-gray-600 text-gray-400 hover:border-gray-400"
                  }`}>
                  {r === "guest" ? "🧳 Guest" : "🔑 Host"}
                </button>
              ))}
            </div>
          )}

          <button disabled={loading}
            className="rounded-lg bg-emerald-600 hover:bg-emerald-500 transition py-3 font-semibold disabled:opacity-50">
            {loading ? "Please wait..." : mode === "login" ? "Log in" : "Sign up"}
          </button>
        </form>

        {message.text && (
          <p className={`mt-4 text-sm text-center ${message.ok ? "text-emerald-400" : "text-red-400"}`}>
            {message.text}
          </p>
        )}

        <button className="mt-6 w-full text-center text-sm text-gray-400 hover:text-white underline"
          onClick={() => { setMode(mode === "login" ? "signup" : "login"); setMessage({ text: "", ok: false }); }}>
          {mode === "login" ? "Need an account? Sign up" : "Have an account? Log in"}
        </button>
      </div>
    </main>
  );
}