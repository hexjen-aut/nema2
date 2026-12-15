"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import ImageCropModal from "@/components/admin/ImageCropModal";
import HelpTip from "@/components/admin/HelpTip";
import { uploadOne, type UploadFolder } from "@/components/admin/upload";

// Recadre une image déjà en ligne : on la rouvre dans la modale de cadrage,
// on envoie la nouvelle version cadrée, puis "onSave" (action serveur)
// remplace l'ancienne URL.
export default function ReframeButton({
  url,
  aspect,
  folder,
  prefix,
  onSave,
  className = "text-xs text-ink/50 hover:text-clay transition-colors",
}: {
  url: string;
  aspect: number;
  folder: UploadFolder;
  prefix?: string;
  onSave: (newUrl: string) => Promise<void>;
  className?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  async function handleConfirm(blob: Blob) {
    setOpen(false);
    setError(null);
    setProgress(0);
    try {
      const newUrl = await uploadOne(blob, folder, prefix, setProgress);
      await onSave(newUrl);
      startTransition(() => router.refresh());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Échec du recadrage.");
    } finally {
      setProgress(null);
    }
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} disabled={progress !== null} className={className}>
        {progress !== null ? `Envoi… ${progress}%` : "Recadrer"}
      </button>
      <HelpTip text="Rouvre la photo pour choisir la zone visible : glissez pour la déplacer, utilisez le curseur pour zoomer, puis validez. La photo actuelle est remplacée." />
      {error && <span className="text-[11px] text-red-700">{error}</span>}
      {open && (
        <ImageCropModal
          src={url}
          aspect={aspect}
          title="Recadrer la photo"
          onCancel={() => setOpen(false)}
          onConfirm={handleConfirm}
        />
      )}
    </>
  );
}
