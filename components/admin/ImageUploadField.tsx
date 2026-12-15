"use client";

import { useRef, useState } from "react";
import ImageCropModal from "@/components/admin/ImageCropModal";
import { uploadOne, type UploadFolder } from "@/components/admin/upload";

type UploadedFile = { name: string; url: string };

// Champ d'envoi d'image(s) avec barre de progression réelle (suivi des
// octets envoyés). Si "aspect" est fourni, chaque photo est d'abord cadrée
// (une par une quand on en choisit plusieurs) dans le rapport largeur/hauteur
// utilisé sur le site, avant l'envoi. Une fois l'envoi terminé, les URL
// obtenues sont déposées dans des champs cachés du formulaire parent — le
// reste du formulaire (nom, description...) se soumet ensuite normalement.
export default function ImageUploadField({
  name,
  folder,
  prefix,
  label = "Image",
  multiple = false,
  accept = "image/*",
  aspect,
}: {
  name: string;
  folder: UploadFolder;
  prefix?: string;
  label?: string;
  multiple?: boolean;
  accept?: string;
  aspect?: number;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [uploaded, setUploaded] = useState<UploadedFile[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [queue, setQueue] = useState<File[]>([]);
  const [cropped, setCropped] = useState<{ blob: Blob; name: string }[]>([]);
  const [total, setTotal] = useState(0);

  async function uploadFiles(files: (File | Blob)[], names: string[]) {
    setError(null);
    setUploaded([]);
    setProgress(0);

    const results: UploadedFile[] = [];
    const totalBytes = files.reduce((sum, f) => sum + f.size, 0);
    let bytesDoneBeforeCurrent = 0;

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const url = await uploadOne(file, folder, prefix, (pct) => {
          const currentBytes = (pct / 100) * file.size;
          setProgress(Math.round(((bytesDoneBeforeCurrent + currentBytes) / totalBytes) * 100));
        });
        results.push({ name: names[i], url });
        bytesDoneBeforeCurrent += file.size;
      }
      setUploaded(results);
      setProgress(100);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Échec de l'envoi.");
      setProgress(null);
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    if (aspect) {
      setCropped([]);
      setTotal(files.length);
      setQueue(files);
      return;
    }

    uploadFiles(files, files.map((f) => f.name));
  }

  function cancelCrop() {
    setQueue([]);
    setCropped([]);
    setTotal(0);
    if (inputRef.current) inputRef.current.value = "";
  }

  function confirmCrop(blob: Blob) {
    const current = queue[0];
    const done = [...cropped, { blob, name: current?.name || "image.jpg" }];
    const rest = queue.slice(1);
    if (rest.length > 0) {
      setCropped(done);
      setQueue(rest);
      return;
    }
    setQueue([]);
    setCropped([]);
    setTotal(0);
    uploadFiles(
      done.map((d) => d.blob),
      done.map((d) => d.name)
    );
  }

  const uploading = progress !== null && progress < 100;
  const position = total - queue.length + 1;

  return (
    <div>
      <label className="text-sm text-ink/70">{label}</label>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleChange}
        disabled={uploading}
        className="mt-1 w-full text-xs disabled:opacity-50"
      />

      {queue.length > 0 && aspect && (
        <ImageCropModal
          key={`${position}-${queue[0].name}`}
          file={queue[0]}
          aspect={aspect}
          title={total > 1 ? `Cadrer la photo ${position} sur ${total}` : "Cadrer la photo"}
          onCancel={cancelCrop}
          onConfirm={confirmCrop}
        />
      )}

      {progress !== null && (
        <div className="mt-2">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-linen">
            <div
              className="h-full rounded-full bg-clay transition-[width] duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-1 text-[11px] text-ink/50">
            {progress < 100 ? `Envoi… ${progress}%` : "Envoyé ✓"}
          </p>
        </div>
      )}

      {error && <p className="mt-1 text-[11px] text-red-700">{error}</p>}

      {uploaded.map((f) => (
        <input key={f.url} type="hidden" name={name} value={f.url} />
      ))}
    </div>
  );
}
