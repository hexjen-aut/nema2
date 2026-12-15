import { createClient } from "@/lib/supabase/server";
import { updateSiteContent, removeSiteContent, setSiteContentImage } from "./actions";
import { CONTENT_KEYS } from "./content-keys";
import ImageUploadField from "@/components/admin/ImageUploadField";
import HelpTip from "@/components/admin/HelpTip";
import ReframeButton from "@/components/admin/ReframeButton";

export default async function ContenuPage() {
  const supabase = createClient();

  const { data: rows } = await supabase.from("settings").select("key, value");
  const imageByKey = new Map<string, string>(
    (rows || []).map((r: any) => [r.key, r.value?.image_url || null])
  );

  const sections = Array.from(new Set(CONTENT_KEYS.map((c) => c.section)));

  return (
    <div>
      <h1 className="font-display text-2xl">Contenu Home</h1>
      <p className="mt-1 text-sm text-ink/60">
        Les visuels éditoriaux affichés sur la page d'accueil (Hero, Créez,
        Histoire, NEMA en situation, Aperçu IA). Tant qu'une image n'est pas
        ajoutée ici, un emplacement réservé s'affiche à la place sur le site.
      </p>

      {sections.map((section) => (
        <div key={section} className="mt-8">
          <p className="text-xs tracking-widest text-ink/40">{section.toUpperCase()}</p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CONTENT_KEYS.filter((c) => c.section === section).map((c) => {
              const imageUrl = imageByKey.get(c.key);
              return (
                <div key={c.key} className="rounded-2xl border border-ink/10 bg-card p-4">
                  <div className="mb-3 aspect-[4/3] overflow-hidden rounded-xl bg-linen">
                    {imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={imageUrl} alt={c.label} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-ink/40">
                        Pas d'image — placeholder affiché sur le site
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm">{c.label}</p>
                    <HelpTip text="Cette photo s'affiche à cet endroit précis sur la page d'accueil du site. Choisissez un fichier, attendez la barre de progression, puis cliquez sur Envoyer." />
                  </div>

                  <form action={updateSiteContent.bind(null, c.key)} className="mt-3 flex items-end gap-2">
                    <div className="flex-1">
                      <ImageUploadField
                        name="image_url"
                        folder="site-content"
                        prefix={c.key}
                        label=""
                        aspect={c.aspect}
                      />
                    </div>
                    <button
                      type="submit"
                      className="shrink-0 rounded-full bg-clay px-3 py-1.5 text-xs text-card hover:bg-ink transition-colors"
                    >
                      Envoyer
                    </button>
                  </form>

                  {imageUrl && (
                    <div className="mt-2 flex items-center gap-4">
                    <ReframeButton
                      url={imageUrl}
                      aspect={c.aspect}
                      folder="site-content"
                      prefix={c.key}
                      onSave={setSiteContentImage.bind(null, c.key)}
                    />
                    <form action={removeSiteContent.bind(null, c.key)} className="flex items-center gap-1.5">
                      <button type="submit" className="text-xs text-ink/40 hover:text-red-700">
                        Retirer l'image
                      </button>
                      <HelpTip text="Supprime la photo actuelle. Le site affichera un emplacement réservé à la place, tant qu'aucune nouvelle photo n'est envoyée." />
                    </form>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
