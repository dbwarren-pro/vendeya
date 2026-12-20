
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Product = {
  id: number;
  name: string;
  price: number;
  category: string;
  emoji: string;
  description: string;
  user_id: string;
  image_url?: string | null;
};
type ProductReview = {
  id: number;
  product_id: number;
  reviewer_id: string;
  nombre?: string;
  rating: number;
  comment: string;
  created_at: string;
};
function ProductDetailsContent() {
  const params = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [sellerWhatsapp, setSellerWhatsapp] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
const [reviews, setReviews] = useState<ProductReview[]>([]);
const [averageRating, setAverageRating] = useState(0);
const [reviewRating, setReviewRating] = useState(5);
const [reviewComment, setReviewComment] = useState("");
const [reviewMessage, setReviewMessage] = useState("");
const [submittingReview, setSubmittingReview] = useState(false);
const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  useEffect(() => {
    async function loadProduct() {
      const productId = Number(params.id);

      if (!Number.isInteger(productId) || productId <= 0) {
        setMessage("El identificador del producto no es válido.");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", productId)
        .single();

      if (error) {
        setMessage("No se pudo encontrar este producto.");
      } else {
        
setProduct(data as Product);

// Identificar al usuario que inició sesión
const { data: { user } } = await supabase.auth.getUser();
setCurrentUserId(user?.id ?? null);

// Cargar reseñas del producto
const { data: reviewData, error: reviewError } = await supabase
  .from("product_reviews")
  .select("*")
  .eq("product_id", productId)
  .order("created_at", { ascending: false });

if (reviewError) {
  console.error("Error al cargar reseñas:", reviewError.message);
} else {
  const loadedReviews = (reviewData ?? []) as ProductReview[];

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
    ? loadedReviews.reduce((sum, review) => sum + review.rating, 0) / loadedReviews.length
    : 0;

  setAverageRating(average);
}

const { data: profile, error: profileError } = await supabase
  .from("profiles")
  .select("whatsapp")
  .eq("id", data.user_id)
  .maybeSingle();

if (profileError) {
  console.error("Error al cargar WhatsApp:", profileError.message);
} else if (profile?.whatsapp) {
  setSellerWhatsapp(profile.whatsapp);
}

      }

      setLoading(false);
    }

    loadProduct();
  }, [params.id]);

async function submitReview() {
  if (!currentUserId) {
    setReviewMessage("Debes iniciar sesión para dejar una reseña.");
    return;
  }

  if (!product) return;

  if (reviewComment.trim().length < 3) {
    setReviewMessage("Escribe un comentario de al menos 3 caracteres.");
    return;
  }

  setSubmittingReview(true);
  setReviewMessage("");

  const { error } = await supabase
    .from("product_reviews")
    .insert({
      product_id: product.id,
      reviewer_id: currentUserId,
      rating: reviewRating,
      comment: reviewComment.trim(),
    });

  if (error) {
    if (error.code === "23505") {
      setReviewMessage("Ya has dejado una reseña para este producto.");
    } else {
      setReviewMessage(`Error: ${error.message} | Código: ${error.code}`);
      console.error(error);
    }
  } else {
    setReviewComment("");
    setReviewRating(5);
    setReviewMessage("¡Tu reseña se publicó correctamente!");

    const { data } = await supabase
      .from("product_reviews")
      .select("*")
      .eq("product_id", product.id)
      .order("created_at", { ascending: false });

    const updatedReviews = (data ?? []) as ProductReview[];
    setReviews(updatedReviews);

    const average = updatedReviews.length
      ? updatedReviews.reduce((sum, review) => sum + review.rating, 0) / updatedReviews.length
      : 0;

    setAverageRating(average);
  }

  setSubmittingReview(false);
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

        {loading && <p>Cargando producto...</p>}

        {!loading && message && (
          <p className="rounded-lg bg-white p-6 text-red-600">
            {message}
          </p>
        )}

        {!loading && product && (
          <article className="overflow-hidden rounded-2xl bg-white shadow-lg">
            <div className="flex h-64 items-center justify-center bg-gray-200">
  {product.image_url ? (
    <img
      src={product.image_url}
      alt={product.name}
      className="h-full w-full object-cover"
    />
  ) : (
    <span className="text-8xl">{product.emoji}</span>
  )}
</div>

            <div className="p-6">
              <p className="text-sm text-gray-500">
                {product.category}
              </p>

              <h1 className="mt-2 text-3xl font-black text-blue-950">
                {product.name}
              </h1>

              <p className="mt-4 text-3xl font-black text-green-700">
                ${Number(product.price).toFixed(2)}
              </p>

              <h2 className="mt-8 text-xl font-bold">
                Descripción
              </h2>

              <p className="mt-2 whitespace-pre-wrap text-gray-700">
                {product.description}
              </p>

{sellerWhatsapp ? (
  <a
    href={`https://wa.me/${sellerWhatsapp}`}
    target="_blank"
    rel="noopener noreferrer"
    className="mt-6 block w-full rounded-lg bg-green-600 py-3 text-center font-bold text-white hover:bg-green-700"
  >
    Contactar por WhatsApp
  </a>
) : (
  <p className="mt-6 text-center text-gray-500">
    El vendedor todavía no ha configurado su WhatsApp.
  </p>
)}

<a
  href={`/vendedor/${product.user_id}`}
  className="mt-4 block w-full rounded-lg border-2 border-blue-950 py-3 text-center font-bold text-blue-950 hover:bg-blue-50"
>
  Ver perfil y reseñas del vendedor
</a>

{/* SECCIÓN DE RESEÑAS */}
<section className="mt-10 border-t border-gray-200 pt-8">
  <h2 className="text-2xl font-black text-blue-950">
    Reseñas del producto
  </h2>

  <div className="mt-3">
    <p className="text-lg font-bold text-gray-800">
      ⭐ {averageRating.toFixed(1)} / 5
    </p>
    <p className="text-sm text-gray-500">
      {reviews.length} reseñas
    </p>
  </div>

  <div className="mt-6 rounded-xl bg-gray-50 p-5">
    <h3 className="font-bold text-blue-950">
      Deja tu opinión
    </h3>

    <p className="mt-3 text-sm text-gray-600">
      Selecciona tu calificación:
    </p>

    <div className="mt-2 flex gap-2">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => setReviewRating(star)}
          className={`text-3xl ${
            star <= reviewRating
              ? "text-yellow-400"
              : "text-gray-300"
          }`}
        >
          ★
        </button>
      ))}
    </div>

    <textarea
      value={reviewComment}
      onChange={(e) => setReviewComment(e.target.value)}
      placeholder="¿Qué opinas de este producto?"
      maxLength={1000}
      className="mt-4 w-full rounded-lg border border-gray-300 p-3 text-gray-800"
      rows={4}
    />

    <button
      type="button"
      onClick={submitReview}
      disabled={submittingReview}
      className="mt-4 rounded-lg bg-blue-950 px-6 py-3 font-bold text-white disabled:opacity-50"
    >
      {submittingReview ? "Publicando..." : "Publicar reseña"}
    </button>

    {reviewMessage && (
      <p className="mt-3 text-sm text-blue-950">
        {reviewMessage}
      </p>
    )}
  </div>

  <div className="mt-6 space-y-4">
    {reviews.length === 0 ? (
      <p className="text-gray-500">
        Todavía no hay reseñas. ¡Sé el primero en opinar!
      </p>
    ) : (
      reviews.map((review) => (
        <article
          key={review.id}
          className="rounded-xl border border-gray-200 p-4"
        ><p className="font-bold text-blue-950">
  {review.nombre || "Usuario de VendeYa"}
</p>
          <p className="text-xl text-yellow-400">
            {"★".repeat(review.rating)}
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
      ))
    )}
  </div>
</section>

            </div>
          </article>
        )}
      </div>
    </main>
  );
}
export default function ProductDetails() {
  return (
    <Suspense fallback={<p className="p-6">Cargando producto...</p>}>
      <ProductDetailsContent />
    </Suspense>
  );
}