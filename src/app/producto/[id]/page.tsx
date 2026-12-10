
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

function ProductDetailsContent() {
  const params = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [sellerWhatsapp, setSellerWhatsapp] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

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

setProduct(data as Product);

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