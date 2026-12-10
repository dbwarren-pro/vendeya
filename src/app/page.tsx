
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
  is_featured?: boolean;
};

const initialProducts: Product[] = [
  { id: 1, name: "iPhone 13", price: 350, category: "Tecnología", emoji: "📱", description: "Buen estado, funciona perfectamente." },
  { id: 2, name: "Zapatillas Nike", price: 65, category: "Ropa", emoji: "👟", description: "Zapatillas deportivas." },
  { id: 3, name: "PlayStation 5", price: 450, category: "Tecnología", emoji: "🎮", description: "Con mando incluido." },
  { id: 4, name: "Bicicleta", price: 120, category: "Deportes", emoji: "🚲", description: "Ideal para paseos." },
  { id: 5, name: "Reloj elegante", price: 45, category: "Accesorios", emoji: "⌚", description: "Diseño moderno." },
  { id: 6, name: "Sofá moderno", price: 220, category: "Hogar", emoji: "🛋️", description: "Cómodo y espacioso." },
];

const categories = ["Todos", "Tecnología", "Ropa", "Deportes", "Accesorios", "Hogar", "Comida", "Juguetes", "Libros y más", "Otros"
];

export default function Home() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Todos");
  const [minPrice, setMinPrice] = useState("");
const [maxPrice, setMaxPrice] = useState("");
const [sortOrder, setSortOrder] = useState("default");
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isFeatured, setIsFeatured] = useState(false);
  const [newCategory, setNewCategory] = useState("Tecnología");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Cargar productos desde Supabase
  useEffect(() => {
    async function loadProducts() {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        setMessage("No se pudieron cargar los productos: " + error.message);
        return;
      }

      if (data && data.length > 0) {
        setProducts(data as Product[]);
      }
    }

    loadProducts();
  }, []);

  
  // Publicar producto en Supabase
  async function publishProduct(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    // Comprobar quién inició sesión
    const { data: authData, error: authError } =
      await supabase.auth.getUser();

    if (authError || !authData.user) {
      setLoading(false);
      setMessage("Debes iniciar sesión para publicar productos.");
      return;
    }

let imageUrl = "";

if (imageFile) {
  const fileName = `${authData.user.id}/${Date.now()}-${imageFile.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;

  const { error: uploadError } = await supabase.storage
    .from("product-images")
    .upload(fileName, imageFile);

  if (uploadError) {
    setLoading(false);
    setMessage("Error al subir la fotografía: " + uploadError.message);
    return;
  }

  const { data: publicUrlData } = supabase.storage
    .from("product-images")
    .getPublicUrl(fileName);

  imageUrl = publicUrlData.publicUrl;
}

    // Guardar el producto asociado al vendedor
    const { data, error } = await supabase
      .from("products")
      .insert([
        {
          name,
          price: Number(price),
          category: newCategory,
          emoji: "📦",
          description,
          image_url: imageUrl,
          user_id: authData.user.id,
         is_featured: isFeatured,
        },
      ])
      .select()
      .single();

    setLoading(false);

    if (error) {
      setMessage("Error al publicar: " + error.message);
      return;
    }

    setProducts((current) => [data as Product, ...current]);

    setName("");
    setPrice("");
    setDescription("");
    setImageFile(null);
    setIsFeatured(false);
    setCategory("Todos");
    setShowForm(false);
    setMessage("¡Producto publicado correctamente!");
  }


  const filteredProducts = products
  .filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "Todos" || product.category === category;

    const matchesMinPrice =
      minPrice === "" || Number(product.price) >= Number(minPrice);

    const matchesMaxPrice =
      maxPrice === "" || Number(product.price) <= Number(maxPrice);

    return (
      matchesSearch &&
      matchesCategory &&
      matchesMinPrice &&
      matchesMaxPrice
    );
  })
  .sort((a, b) => {
    if (sortOrder === "low") {
      return Number(a.price) - Number(b.price);
    }

    if (sortOrder === "high") {
      return Number(b.price) - Number(a.price);
    }

    return 0;
  });

  return (
    <main className="min-h-screen bg-gray-100 text-gray-900">
      <header className="bg-yellow-400 shadow-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">
          <h1 className="text-3xl font-black text-blue-950">VendeYa</h1>
          <p className="font-medium text-blue-950">
            Tu mercado, tus oportunidades.
          </p>
          <button
  onClick={async () => {
    const { data } = await supabase.auth.getUser();

    if (!data.user) {
      window.location.href = "/login";
      return;
    }

    setShowForm(true);
  }}
  className="rounded-lg bg-blue-950 px-5 py-3 font-bold text-white hover:bg-blue-800"
>
 
+ Vender
</button>

<button
  onClick={() => {
    window.location.href = "/mis-productos";
  }}
  className="rounded-lg bg-yellow-400 px-5 py-3 font-bold text-blue-950 hover:bg-yellow-300"
>
  Mis productos
</button>
<button
  onClick={() => {
    window.location.href = "/perfil";
  }}
  className="rounded-lg bg-blue-600 px-5 py-3 font-bold text-white hover:bg-blue-700"
>
  Mi perfil
</button>
<button
  onClick={async () => {
    await supabase.auth.signOut();
    window.location.href = "/login";
  }}
  className="rounded-lg bg-red-600 px-5 py-3 font-bold text-white hover:bg-red-700"
>
  Cerrar sesión
</button>

        </div>
      </header>

      <section className="bg-blue-950 px-6 py-16 text-center text-white">
        <h2 className="mb-4 text-4xl font-black md:text-5xl">
          Encuentra lo que buscas.
        </h2>
        <p className="mb-8 text-lg text-blue-100">
          Compra y vende fácilmente en VendeYa.
        </p>
       
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="¿Qué producto estás buscando?"
          className="w-full max-w-2xl rounded-xl bg-white px-6 py-4 text-gray-900 outline-none"
        />
      </section>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <section className="mx-auto max-w-7xl px-6 py-8">
  <h2 className="mb-4 text-2xl font-bold">
    Filtrar productos
  </h2>

  <div className="grid gap-4 rounded-xl bg-white p-5 shadow sm:grid-cols-2 lg:grid-cols-3">
    <div>
      <label className="mb-2 block font-semibold">
        Precio mínimo ($)
      </label>
      <input
        type="number"
        min="0"
        placeholder="Ej. 10"
        value={minPrice}
        onChange={(e) => setMinPrice(e.target.value)}
        className="w-full rounded-lg border p-3"
      />
    </div>

    <div>
      <label className="mb-2 block font-semibold">
        Precio máximo ($)
      </label>
      <input
        type="number"
        min="0"
        placeholder="Ej. 100"
        value={maxPrice}
        onChange={(e) => setMaxPrice(e.target.value)}
        className="w-full rounded-lg border p-3"
      />
    </div>

    <div>
      <label className="mb-2 block font-semibold">
        Ordenar por precio
      </label>
      <select
        value={sortOrder}
        onChange={(e) => setSortOrder(e.target.value)}
        className="w-full rounded-lg border p-3"
      >
        <option value="default">Más relevantes</option>
        <option value="low">Menor precio</option>
        <option value="high">Mayor precio</option>
      </select>
    </div>
  </div>
  <button
  onClick={() => {
    setSearch("");
    setCategory("Todos");
    setMinPrice("");
    setMaxPrice("");
    setSortOrder("default");
  }}
  className="mt-4 rounded-lg bg-blue-950 px-6 py-3 font-bold text-white hover:bg-blue-800"
>
  Limpiar filtros
</button>
</section>
        <h2 className="mb-5 text-2xl font-bold">Categorías</h2>
        <div className="flex flex-wrap gap-3">
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className={`rounded-full px-5 py-3 font-semibold ${
                category === item
                  ? "bg-blue-950 text-white"
                  : "bg-white text-gray-700 hover:bg-yellow-200"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-16">
        <h2 className="mb-6 text-2xl font-bold">Productos destacados</h2>

        {message && (
          <p className="mb-5 rounded-lg bg-white p-4 text-gray-800">
            {message}
          </p>
        )}

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <article
              key={product.id}
              className="overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex h-48 items-center justify-center bg-gray-200">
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
              <div className="p-5">
                {product.is_featured && (
  <span className="mb-3 inline-block rounded-full bg-yellow-400 px-3 py-1 text-sm font-black text-blue-950">
    ⭐ DESTACADO
  </span>
)}
                <p className="text-sm text-gray-500">{product.category}</p>
                <h3 className="mt-1 text-xl font-bold">{product.name}</h3>
                <p className="mt-2 text-2xl font-black text-blue-950">
                  ${Number(product.price).toFixed(2)}
                </p>
                <p className="mt-2 text-sm text-gray-600">
                  {product.description}
                </p>
                <button
  onClick={() => {
    window.location.href = `/producto/${product.id}`;
  }}
  className="mt-5 w-full rounded-lg bg-yellow-400 py-3 font-bold hover:bg-yellow-500"
>
  Ver detalles
</button>
              </div>
            </article>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <p className="py-12 text-center text-gray-500">
            No encontramos productos. Intenta otra búsqueda.
          </p>
        )}
      </section>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4">
          <form
            onSubmit={publishProduct}
            className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-black">Publicar producto</h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="text-2xl text-gray-500"
              >
                ×
              </button>
            </div>

            <label className="mb-2 block font-semibold">
              Nombre del producto
            </label>
            <input
              required
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Laptop HP"
              className="mb-4 w-full rounded-lg border p-3"
            />

            <label className="mb-2 block font-semibold">
              Precio en dólares ($)
            </label>
            <input
              required
              type="number"
              min="0.01"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Ej. 250"
              className="mb-4 w-full rounded-lg border p-3"
            />

            <label className="mb-2 block font-semibold">Categoría</label>
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="mb-4 w-full rounded-lg border p-3"
            >
              {categories
                .filter((item) => item !== "Todos")
                .map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
            </select>

            
<label className="mb-2 block font-semibold">
  Fotografía del producto
</label>

<input
  type="file"
  accept="image/*"
  onChange={(e) => {
    setImageFile(e.target.files?.[0] || null);
  }}
  className="mb-4 w-full rounded-lg border p-3"
/>

<p className="mb-4 text-sm text-gray-500">
  Selecciona una fotografía de tu producto.
</p>
<label className="mb-6 flex items-center gap-3 rounded-lg bg-yellow-50 p-4">
  <input
    type="checkbox"
    checked={isFeatured}
    onChange={(e) => setIsFeatured(e.target.checked)}
    className="h-5 w-5"
  />
  <span className="font-semibold text-blue-950">
    ⭐ Quiero destacar este producto
  </span>
</label>
            <label className="mb-2 block font-semibold">Descripción</label>
            <textarea
              required
              maxLength={500}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe tu producto..."
              className="mb-6 w-full rounded-lg border p-3"
              rows={4}
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-yellow-400 py-4 font-black hover:bg-yellow-500 disabled:opacity-50"
            >
              {loading ? "Publicando..." : "Publicar producto"}
            </button>
          </form>
        </div>
      )}

      <footer className="bg-blue-950 px-6 py-8 text-center text-white">
        <p className="font-bold">VendeYa © 2026</p>
        <p className="mt-2 text-sm text-blue-200">
          Tu mercado, tus oportunidades.
        </p>
      </footer>
    </main>
  );
}
