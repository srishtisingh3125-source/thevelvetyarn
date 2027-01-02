"use client";
import { X } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export default function AuthModal() {
  const { authModalOpen, authReason, closeAuthModal, signInWithGoogle } = useStore();
  if (!authModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-sm p-6 relative shadow-xl">
        <button onClick={closeAuthModal} className="absolute top-4 right-4 hover:opacity-75 transition">
          <X className="w-5 h-5 text-[#8c5a3c]" strokeWidth={1.9} />
        </button>
        <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center font-serif font-bold text-lg mb-4">
          VY
        </div>
        <h3 className="text-xl font-serif font-bold text-zinc-900">Welcome to The Velvet Yarn</h3>
        <p className="text-sm text-zinc-600 mt-1">{authReason}</p>
        <button
          onClick={signInWithGoogle}
          className="mt-6 w-full py-3 rounded-2xl bg-zinc-900 text-white font-semibold text-sm flex items-center justify-center gap-2 hover:bg-zinc-800 transition"
        >
          Continue with Google (Gmail)
        </button>
        <p className="text-[11px] text-zinc-400 text-center mt-4">
          Secure sign-in powered by Google. Questions? support@thevelvetyarn.com
        </p>
      </div>
    </div>
  );
}
