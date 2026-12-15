// Photos d'exemple libres de droit (Pexels), affichées tant qu'aucune photo
// n'a été envoyée depuis l'admin. Elles sont facultatives : dès qu'une photo
// est ajoutée dans Contenu Home ou Catégories, elle prend automatiquement
// la place de la photo d'exemple. Crédits : public/exemples/CREDITS.md.
export const FALLBACK_IMAGES: Record<string, string> = {
  hero: "/exemples/hero-1.jpg",
  hero_2: "/exemples/hero-2.jpg",
  hero_3: "/exemples/hero-3.jpg",
  hero_4: "/exemples/hero-4.jpg",
  philosophie: "/exemples/philosophie.jpg",
  creez_produit_vierge: "/exemples/creez-vierge.jpg",
  creez_personnalisation: "/exemples/creez-perso.jpg",
  creez_creation_finale: "/exemples/creez-finale.jpg",
  histoire: "/exemples/histoire.jpg",
  situation_look_1: "/exemples/look-1.jpg",
  situation_look_2: "/exemples/look-2.jpg",
  situation_look_3: "/exemples/look-3.jpg",
  situation_look_4: "/exemples/look-4.jpg",
  apercu_avant: "/exemples/apercu-avant.jpg",
  apercu_apres: "/exemples/apercu-apres.jpg",
};

// Catégories créées sans photo : on pioche dans cette liste, dans l'ordre.
export const FALLBACK_COLLECTION_IMAGES = [
  "/exemples/collection-1.jpg",
  "/exemples/collection-2.jpg",
  "/exemples/collection-3.jpg",
  "/exemples/collection-4.jpg",
  "/exemples/collection-5.jpg",
];

export function withFallbackCategories<T extends { image_url: string | null }>(
  categories: T[]
): T[] {
  let i = 0;
  return categories.map((c) =>
    c.image_url
      ? c
      : {
          ...c,
          image_url:
            FALLBACK_COLLECTION_IMAGES[i++ % FALLBACK_COLLECTION_IMAGES.length],
        }
  );
}
