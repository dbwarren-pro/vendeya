
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Product = {
  id: number;
  name: string;
  price: number;
  category: string;
  emoji: string;
  description: string;
  image_url?: string | null;
};

export default function MisProductos() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
const [editingProduct, setEditingProduct] = useState<Product | null>(null);
const [saving, setSaving] = useState(false);
const [newImageFile, setNewImageFile] = useState<File | null>(null);
async function updateProduct(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault();

  if (!editingProduct) return;

  setSaving(true);
  setMessage("");

  const { data: authData } = await supabase.auth.getUser();

  if (!authData.user) {
    window.location.href = "/login";
    return;
  }
  let imageUrl = editingProduct.image_url || "";

  if (newImageFile) {
    const fileName = `${authData.user.id}/${Date.now()}-${newImageFile.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;

    const { error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(fileName, newImageFile);

    if (uploadError) {
      setSaving(false);
      setMessage("Error al subir la fotografía: " + uploadError.message);
      return;
    }

    const { data: publicUrlData } = supabase.storage
      .from("product-images")
      .getPublicUrl(fileName);

    imageUrl = publicUrlData.publicUrl;
  }
  const { error } = await supabase
    .from("products")
    .update({
      name: editingProduct.name,
      price: Number(editingProduct.price),
      category: editingProduct.category,
      description: editingProduct.description,
      image_url: imageUrl,
    })
    .eq("id", editingProduct.id)
    .eq("user_id", authData.user.id);

  setSaving(false);

  if (error) {
    setMessage("Error al actualizar: " + error.message);
    return;
  }

 setProducts((current) =>
  current.map((product) =>
    product.id === editingProduct.id
      ? { ...editingProduct, image_url: imageUrl }
      : product
  )
);

  setEditingProduct(null);
  setNewImageFile(null);
  setMessage("¡Producto actualizado correctamente!");
}

async function deleteProduct(productId: number) {
  const confirmed = window.confirm(
    "¿Estás seguro de que quieres eliminar este producto?"
  );

  if (!confirmed) return;

  const { data: authData, error: authError } =
    await supabase.auth.getUser();

  if (authError || !authData.user) {
    window.location.href = "/login";
    return;
  }

  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", productId)
    .eq("user_id", authData.user.id);

  if (error) {
    setMessage("Error al eliminar: " + error.message);
    return;
  }

  setProducts((current) =>
    current.filter((product) => product.id !== productId)
  );

  setMessage("¡Producto eliminado correctamente!");
}

  useEffect(() => {
    async function loadMyProducts() {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !authData.user) {
        window.location.href = "/login";
        return;
      }

      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("user_id", authData.user.id)
        .order("created_at", { ascending: false });

      if (error) {
        setMessage("No se pudieron cargar tus productos: " + error.message);
      } else {
        setProducts((data || []) as Product[]);
      }

      setLoading(false);
    }

    loadMyProducts();
  }, []);

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-5xl">
        <button
          onClick={() => {
            window.location.href = "/";
          }}
          className="mb-6 rounded-lg bg-blue-950 px-5 py-3 font-bold text-white"
        >
          ← Volver a VendeYa
        </button>

        <h1 className="mb-6 text-3xl font-bold text-blue-950">
          Mis productos
        </h1>

        {loading && <p>Cargando tus productos...</p>}

{editingProduct && (
  <form
    onSubmit={updateProduct}
    className="mb-8 rounded-xl bg-white p-6 shadow"
  >
    <h2 className="mb-4 text-xl font-bold text-blue-950">
      Editar producto
    </h2>

    <label className="mb-2 block font-semibold">Nombre</label>
    <input
      className="mb-4 w-full rounded-lg border p-3"
      value={editingProduct.name}
      onChange={(e) =>
        setEditingProduct({
          ...editingProduct,
          name: e.target.value,
        })
      }
      required
    />

    <label className="mb-2 block font-semibold">Precio</label>
    <input
      type="number"
      step="0.01"
      min="0"
      className="mb-4 w-full rounded-lg border p-3"
      value={editingProduct.price}
      onChange={(e) =>
        setEditingProduct({
          ...editingProduct,
          price: Number(e.target.value),
        })
      }
      required
    />

    <label className="mb-2 block font-semibold">Categoría</label>
    <input
      className="mb-4 w-full rounded-lg border p-3"
      value={editingProduct.category}
      onChange={(e) =>
        setEditingProduct({
          ...editingProduct,
          category: e.target.value,
        })
      }
      required
    />
<label className="mb-2 block font-semibold">
  Cambiar fotografía del producto
</label>

<input
  type="file"
  accept="image/*"
  onChange={(e) =>
    setNewImageFile(e.target.files?.[0] || null)
  }
  className="mb-4 w-full rounded-lg border p-3"
/>

<p className="mb-4 text-sm text-gray-500">
  Selecciona una nueva fotografía si deseas reemplazar la actual.
</p>
    <label className="mb-2 block font-semibold">Descripción</label>
    <textarea
      className="mb-4 w-full rounded-lg border p-3"
      value={editingProduct.description}
      onChange={(e) =>
        setEditingProduct({
          ...editingProduct,
          description: e.target.value,
        })
      }
      rows={4}
    />

    <div className="flex gap-3">
      <button
        type="submit"
        disabled={saving}
        className="rounded-lg bg-blue-950 px-5 py-3 font-bold text-white"
      >
        {saving ? "Guardando..." : "Guardar cambios"}
      </button>

      <button
        type="button"
        onClick={() => setEditingProduct(null)}
        className="rounded-lg bg-gray-200 px-5 py-3 font-bold"
      >
        Cancelar
      </button>
    </div>
  </form>
)}


        {!loading && message && (
          <p className="text-red-600">{message}</p>
        )}

        {!loading && !message && products.length === 0 && (
          <p className="rounded-lg bg-white p-6">
            Todavía no has publicado ningún producto.
          </p>
        )}

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <div
              key={product.id}
              className="rounded-xl bg-white p-5 shadow"
            >
             <div className="mb-4 flex h-48 items-center justify-center overflow-hidden rounded-lg bg-gray-200">
  {product.image_url ? (
    <img
      src={product.image_url}
      alt={product.name}
      className="h-full w-full object-cover"
    />
  ) : (
    <span className="text-7xl">{product.emoji}</span>
  )}
</div>

              <h2 className="text-xl font-bold text-blue-950">
                {product.name}
              </h2>

              <p className="mt-2 font-bold text-green-700">
                ${Number(product.price).toFixed(2)}
              </p>

              <p className="mt-2 text-sm text-gray-600">
                Categoría: {product.category}
              </p>

              <p className="mt-2 text-gray-700">
                {product.description}
              </p>

<button
  onClick={() => setEditingProduct(product)}
  className="mt-4 w-full rounded-lg bg-yellow-400 px-4 py-3 font-bold text-blue-950 hover:bg-yellow-300"
>
  Editar producto
</button>

<button
  onClick={() => deleteProduct(product.id)}
  className="mt-3 w-full rounded-lg bg-red-600 px-4 py-3 font-bold text-white hover:bg-red-700"
>
  Eliminar producto
</button>

            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
