
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

type SellerReview = {
  id: number;
  reviewer_id: string;
  nombre?: string;
  rating: number;
  comment: string;
  created_at: string;
};

function SellerPageContent() {  const params = useParams();
  const sellerId = String(params.id);

  const [reviews, setReviews] = useState<SellerReview[]>([]);
  const [averageRating, setAverageRating] = useState(0);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadReviews() {
      const { data: authData } = await supabase.auth.getUser();
      setCurrentUserId(authData.user?.id ?? null);

      const { data, error } = await supabase
        .from("seller_reviews")
        .select("*")
        .eq("seller_id", sellerId)
        .order("created_at", { ascending: false });

      if (error) {
        setMessage("No se pudieron cargar las reseñas.");
        console.error(error);
      } else {
        const loadedReviews = (data ?? []) as SellerReview[];

const reviewerIds = [
  ...new Set(loadedReviews.map((review) => review.reviewer_id)),
];

let profilesById: Record<string, string> = {};

if (reviewerIds.length > 0) {
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, nombre")
    .in("id", reviewerIds);

  profilesById = Object.fromEntries(
    (profiles ?? []).map((profile) => [
      profile.id,
      profile.nombre || "Usuario de VendeYa",
    ])
  );
}

const reviewsWithNames = loadedReviews.map((review) => ({
  ...review,
  nombre: profilesById[review.reviewer_id] || "Usuario de VendeYa",
}));

setReviews(reviewsWithNames);
        const average = loadedReviews.length
          ? loadedReviews.reduce((sum, review) => sum + review.rating, 0) /
            loadedReviews.length
          : 0;

        setAverageRating(average);
      }

      setLoading(false);
    }

    if (sellerId) loadReviews();
  }, [sellerId]);

  async function submitReview() {
    if (!currentUserId) {
      setMessage("Debes iniciar sesión para calificar al vendedor.");
      return;
    }

    if (currentUserId === sellerId) {
      setMessage("No puedes calificarte a ti mismo.");
      return;
    }

    if (comment.trim().length < 3) {
      setMessage("Escribe un comentario de al menos 3 caracteres.");
      return;
    }

    setSaving(true);
    setMessage("");

    const { error } = await supabase.from("seller_reviews").insert({
      seller_id: sellerId,
      reviewer_id: currentUserId,
      rating,
      comment: comment.trim(),
    });

    if (error) {
      setMessage(
        error.code === "23505"
          ? "Ya has dejado una reseña para este vendedor."
          : "No se pudo publicar la reseña: " + error.message
      );
      console.error(error);
    } else {
      setComment("");
      setRating(5);
      setMessage("¡Tu reseña se publicó correctamente!");

      const { data } = await supabase
        .from("seller_reviews")
        .select("*")
        .eq("seller_id", sellerId)
        .order("created_at", { ascending: false });

      const updatedReviews = (data ?? []) as SellerReview[];
      setReviews(updatedReviews);

      const average = updatedReviews.length
        ? updatedReviews.reduce((sum, review) => sum + review.rating, 0) /
          updatedReviews.length
        : 0;

      setAverageRating(average);
    }

    setSaving(false);
  }

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-3xl">
        <button
          onClick={() => {
            window.location.href = "/";
          }}
          className="mb-6 rounded-lg bg-blue-950 px-5 py-3 font-bold text-white"
        >
          ← Volver a VendeYa
        </button>

        <section className="rounded-2xl bg-white p-6 shadow-lg">
          <h1 className="text-3xl font-black text-blue-950">
            Perfil del vendedor
          </h1>

          <p className="mt-2 break-all text-sm text-gray-500">
            ID: {sellerId}
          </p>

          <div className="mt-6 rounded-xl bg-gray-50 p-5">
            <p className="text-3xl font-black text-yellow-500">
              ⭐ {averageRating.toFixed(1)} / 5
            </p>
            <p className="mt-1 text-gray-600">
              {reviews.length} opiniones
            </p>
          </div>

          {currentUserId && currentUserId !== sellerId && (
            <div className="mt-8 rounded-xl border p-5">
              <h2 className="text-xl font-bold text-blue-950">
                Calificar a este vendedor
              </h2>

              <div className="mt-3 flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={`text-3xl ${
                      star <= rating ? "text-yellow-400" : "text-gray-300"
                    }`}
                  >
                    ★
                  </button>
                ))}
              </div>

              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Cuéntales a otros usuarios tu experiencia..."
                maxLength={1000}
                rows={4}
                className="mt-4 w-full rounded-lg border p-3"
              />

              <button
                onClick={submitReview}
                disabled={saving}
                className="mt-4 rounded-lg bg-blue-950 px-6 py-3 font-bold text-white disabled:opacity-50"
              >
                {saving ? "Publicando..." : "Publicar reseña"}
              </button>
            </div>
          )}

          {message && (
            <p className="mt-4 text-sm text-blue-950">{message}</p>
          )}

          <div className="mt-8">
            <h2 className="text-2xl font-bold text-blue-950">
              Opiniones de los compradores
            </h2>

            {loading ? (
              <p className="mt-4 text-gray-500">Cargando opiniones...</p>
            ) : reviews.length === 0 ? (
              <p className="mt-4 text-gray-500">
                Este vendedor todavía no tiene reseñas.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {reviews.map((review) => (
                  <article
                    key={review.id}
                    className="rounded-xl border border-gray-200 p-4"
                  >
                    <p className="text-xl text-yellow-400">
                      {"★".repeat(review.rating)}
                      <p className="font-bold text-blue-950">
  {review.nombre || "Usuario de VendeYa"}
</p>
                      <span className="text-gray-300">
                        {"★".repeat(5 - review.rating)}
                      </span>
                    </p>

                    <p className="mt-2 whitespace-pre-wrap text-gray-700">
                      {review.comment}
                    </p>

                    <p className="mt-3 text-xs text-gray-400">
                      {new Date(review.created_at).toLocaleDateString("es-PA")}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
    );
}

export default function SellerPage() {
  return (
    <Suspense fallback={<p className="p-6">Cargando perfil del vendedor...</p>}>
      <SellerPageContent />
    </Suspense>
  );
}