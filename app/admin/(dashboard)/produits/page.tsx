import { createClient } from "@/lib/supabase/server";
import {
  createProduct,
  toggleProductActive,
  deleteProduct,
  addProductImage,
  deleteProductImage,
  replaceProductImage,
} from "./actions";
import ImageUploadField from "@/components/admin/ImageUploadField";
import HelpTip from "@/components/admin/HelpTip";
import ReframeButton from "@/components/admin/ReframeButton";

export default async function ProduitsPage() {
  const supabase = createClient();

  const [{ data: products }, { data: categories }] = await Promise.all([
    supabase
      .from("products")
      .select(
        "id, name, base_price, fabrication_days, is_active, categories(name), product_images(id, url, position), product_sizes(id, name, price_delta)"
      )
      .order("created_at", { ascending: false }),
    supabase.from("categories").select("id, name").order("name"),
  ]);

  return (
    <div>
      <h1 className="font-display text-2xl">Produits</h1>

      <form
        action={createProduct}
        className="mt-6 grid gap-3 rounded-2xl border border-ink/10 bg-card p-5 sm:grid-cols-2 md:grid-cols-5"
      >
        <input
          name="name"
          placeholder="Nom du modèle"
          required
          className="rounded-lg border border-ink/15 bg-linen px-3 py-2 text-sm"
        />
        <select
          name="category_id"
          className="rounded-lg border border-ink/15 bg-linen px-3 py-2 text-sm"
        >
          <option value="">Catégorie</option>
          {(categories || []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <input
          name="base_price"
          type="number"
          step="0.01"
          placeholder="Prix de base (DH)"
          required
          className="rounded-lg border border-ink/15 bg-linen px-3 py-2 text-sm"
        />
        <input
          name="fabrication_days"
          type="number"
          placeholder="Délai (jours)"
          defaultValue={10}
          className="rounded-lg border border-ink/15 bg-linen px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-lg bg-clay px-4 py-2 text-sm text-card hover:bg-ink transition-colors"
        >
          Ajouter
        </button>
        <textarea
          name="description"
          placeholder="Description (optionnel)"
          className="col-span-full rounded-lg border border-ink/15 bg-linen px-3 py-2 text-sm"
          rows={2}
        />
        <div className="col-span-full">
          <ImageUploadField name="images_url" folder="products" label="Photos (plusieurs possibles)" multiple aspect={1} />
        </div>

        {/* Tailles (optionnel à la création, jusqu'à 4 — modifiable ensuite dans /admin/prix) */}
        <div className="col-span-full">
          <label className="text-sm text-ink/70">
            Tailles proposées (optionnel — laisse vide si taille unique)
          </label>
          <div className="mt-2 grid gap-2 sm:grid-cols-2 md:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  name="size_name"
                  placeholder={
                    i === 0 ? "Petit" : i === 1 ? "Moyen" : i === 2 ? "Grand" : "Taille"
                  }
                  className="w-1/2 rounded-lg border border-ink/15 bg-linen px-2 py-1.5 text-sm"
                />
                <input
                  name="size_delta"
                  type="number"
                  step="0.01"
                  placeholder="+DH"
                  defaultValue={0}
                  className="w-1/2 rounded-lg border border-ink/15 bg-linen px-2 py-1.5 text-sm"
                />
              </div>
            ))}
          </div>
          <p className="mt-1 text-xs text-ink/40">
            Laisse le nom vide pour ignorer une ligne. D'autres tailles peuvent être
            ajoutées plus tard depuis l'onglet Prix.
          </p>
        </div>
      </form>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-ink/10 bg-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink/10 text-left text-ink/50">
              <th className="px-4 py-3">Photos</th>
              <th className="px-4 py-3">Modèle</th>
              <th className="px-4 py-3">Catégorie</th>
              <th className="px-4 py-3">Prix base</th>
              <th className="px-4 py-3">Tailles</th>
              <th className="px-4 py-3">Délai</th>
              <th className="px-4 py-3">Statut</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {(products || []).map((p: any) => {
              const images = (p.product_images || []).sort(
                (a: any, b: any) => a.position - b.position
              );
              return (
                <tr key={p.id} className="border-b border-ink/5 last:border-0 align-top">
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      {images.map((img: any) => (
                        <div key={img.id} className="flex flex-col items-center gap-0.5">
                        <div className="group relative">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={img.url}
                            alt=""
                            className="h-12 w-12 rounded-lg object-cover"
                          />
                          <form
                            action={deleteProductImage.bind(null, img.id, img.url)}
                            className="absolute -right-1 -top-1"
                          >
                            <button
                              type="submit"
                              className="hidden h-4 w-4 items-center justify-center rounded-full bg-ink text-[10px] text-linen group-hover:flex"
                              title="Supprimer cette photo"
                            >
                              ✕
                            </button>
                          </form>
                        </div>
                        <ReframeButton
                          url={img.url}
                          aspect={1}
                          folder="products"
                          prefix={p.id}
                          onSave={replaceProductImage.bind(null, img.id, img.url)}
                          className="text-[10px] text-ink/40 hover:text-clay transition-colors"
                        />
                        </div>
                      ))}
                      <form action={addProductImage.bind(null, p.id)} className="flex items-end gap-1">
                        <div className="w-32">
                          <ImageUploadField
                            name="image_url"
                            folder="products"
                            prefix={p.id}
                            label=""
                            aspect={1}
                          />
                        </div>
                        <button
                          type="submit"
                          className="shrink-0 rounded-full border border-ink/15 px-2 py-1 text-[10px] text-ink/50 hover:border-clay hover:text-clay"
                        >
                          Envoyer
                        </button>
                      </form>
                    </div>
                  </td>
                  <td className="px-4 py-3">{p.name}</td>
                  <td className="px-4 py-3 text-ink/60">{p.categories?.name || "—"}</td>
                  <td className="px-4 py-3">{Number(p.base_price).toFixed(0)} DH</td>
                  <td className="px-4 py-3 text-ink/60">
                    {(p.product_sizes || []).length > 0 ? (
                      <ul className="space-y-0.5">
                        {p.product_sizes.map((s: any) => (
                          <li key={s.id}>
                            {s.name}
                            {Number(s.price_delta) > 0
                              ? ` (+${Number(s.price_delta).toFixed(0)} DH)`
                              : ""}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <span className="text-ink/40">Taille unique</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-ink/60">{p.fabrication_days} j</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <form action={toggleProductActive.bind(null, p.id, !p.is_active)}>
                        <button
                          type="submit"
                          className={`rounded-full px-3 py-1 text-xs ${
                            p.is_active
                              ? "bg-moss/15 text-moss"
                              : "bg-ink/10 text-ink/50"
                          }`}
                        >
                          {p.is_active ? "Actif" : "Masqué"}
                        </button>
                      </form>
                      <HelpTip text="Actif : le produit est visible et achetable sur le site. Masqué : il reste ici dans l'admin mais disparaît du site." />
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <form action={deleteProduct.bind(null, p.id)}>
                        <button
                          type="submit"
                          className="text-xs text-ink/40 hover:text-red-700"
                        >
                          Supprimer
                        </button>
                      </form>
                      <HelpTip text="Supprime définitivement ce produit et ses photos. Cette action ne peut pas être annulée." />
                    </div>
                  </td>
                </tr>
              );
            })}
            {(products || []).length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-6 text-center text-ink/40">
                  Aucun produit pour le moment.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
