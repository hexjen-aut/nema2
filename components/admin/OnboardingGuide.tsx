"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "nema-admin-tutorial-vu-v2";

const START_STEPS = [
  "Paiement : saisissez le RIB sur lequel les clientes verseront leur acompte.",
  "Livraison : créez vos zones avec leurs frais et leur délai de transport.",
  "Contenu Home et Catégories : ajoutez les photos de la page d'accueil et de chaque catégorie.",
  "Produits : vérifiez les prix et ajoutez plusieurs photos par pièce.",
  "Commandes : c'est ici que vous suivez, encaissez et expédiez chaque commande.",
];

const SECTIONS = [
  {
    title: "Tableau de bord",
    text: "La vue d'ensemble : commandes du jour, chiffre d'affaires, produits les plus vendus.",
  },
  {
    title: "Commandes",
    text: "Chaque commande passée par une cliente. Changez le statut (nouvelle, en cours, fabrication, expédiée...) avec le menu puis \"Mettre à jour\", et échangez des messages avec la cliente en bas de chaque commande.",
  },
  {
    title: "Produits",
    text: "Les créations vendues sur le site : nom, prix, photos, tailles disponibles. \"Actif/Inactif\" décide si le produit apparaît sur le site.",
  },
  {
    title: "Catégories",
    text: "Les grandes familles affichées sur le site (Sacs, Bonnets...), chacune avec sa photo de couverture.",
  },
  {
    title: "Fils, Prix, Couleurs, Options",
    text: "Les choix proposés aux clientes pour personnaliser une pièce, et les suppléments de prix associés.",
  },
  {
    title: "Contenu Home",
    text: "Les photos affichées sur la page d'accueil du site (Hero, Philosophie...). Tant qu'aucune photo n'est ajoutée, une photo d'exemple facultative s'affiche à la place sur le site ; elle disparaît dès que vous envoyez la vôtre.",
  },
  {
    title: "Paiement",
    text: "Le RIB affiché aux clientes qui paient par virement. Elles versent 40 % à la commande (acompte), le solde à la livraison. En paiement à la livraison, tout est réglé à la remise du colis.",
  },
  {
    title: "Livraison",
    text: "Vos zones de livraison : frais, délai (min et max) et seuil de livraison offerte. La cliente choisit sa zone à la commande et les frais s'ajoutent au total.",
  },
  {
    title: "Encaisser et expédier une commande",
    text: "Dans Commandes, cochez \"Acompte reçu\" une fois le virement vérifié, puis \"Solde encaissé\" à la livraison. Quand le colis part, renseignez le transporteur et le numéro de suivi : la cliente peut être prévenue par email.",
  },
  {
    title: "Cadrer une photo",
    text: "À chaque envoi, une fenêtre s'ouvre : glissez l'image pour la positionner et utilisez le curseur pour zoomer, puis \"Valider le cadrage\". Pour modifier une photo déjà en ligne, cliquez sur \"Recadrer\" sous la photo.",
  },
  {
    title: "Clients",
    text: "La liste des personnes inscrites sur le site.",
  },
];

export default function OnboardingGuide() {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const seen = localStorage.getItem(STORAGE_KEY);
      if (!seen) setOpen(true);
    } catch {
      // stockage indisponible — pas grave, le tutoriel reste accessible via le bouton
    }
    setReady(true);
  }, []);

  function close() {
    setOpen(false);
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {}
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="whitespace-nowrap rounded-lg px-3 py-2 text-sm text-ink/60 hover:bg-ivoire hover:text-noir transition-colors"
      >
        Comment ça marche ?
      </button>

      {ready && open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-noir/40 p-6">
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-ink/10 bg-card p-6">
            <p className="font-display text-2xl">Guide du Dashboard</p>
            <p className="mt-1 text-sm text-ink/60">
              Un rappel rapide de ce que fait chaque section.
            </p>

            <div className="mt-5 rounded-xl bg-ivoire p-4">
              <p className="text-sm font-medium text-noir">Pour démarrer, dans cet ordre</p>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-ink/70">
                {START_STEPS.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ol>
            </div>

            <div className="mt-5 space-y-4">
              {SECTIONS.map((s) => (
                <div key={s.title}>
                  <p className="text-sm font-medium text-noir">{s.title}</p>
                  <p className="mt-0.5 text-sm text-ink/70">{s.text}</p>
                </div>
              ))}
            </div>

            <p className="mt-5 text-xs text-ink/50">
              Astuce : un petit rond "?" à côté d'un bouton explique toujours ce qu'il fait.
            </p>

            <button
              type="button"
              onClick={close}
              className="mt-6 w-full rounded-full bg-clay px-6 py-3 text-sm text-card hover:bg-ink transition-colors"
            >
              J'ai compris
            </button>
          </div>
        </div>
      )}
    </>
  );
}
