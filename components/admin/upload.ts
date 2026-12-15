export type UploadFolder = "site-content" | "categories" | "products";

export function uploadOne(
  file: File | Blob,
  folder: UploadFolder,
  prefix: string | undefined,
  onProgress: (pct: number) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/upload");

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };

    xhr.onload = () => {
      try {
        const body = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && body.url) {
          resolve(body.url as string);
        } else {
          reject(new Error(body.error || "Échec de l'envoi."));
        }
      } catch {
        reject(new Error("Réponse invalide du serveur."));
      }
    };
    xhr.onerror = () => reject(new Error("Erreur réseau pendant l'envoi."));

    const fd = new FormData();
    fd.append("file", file, "image.jpg");
    fd.append("folder", folder);
    if (prefix) fd.append("prefix", prefix);
    xhr.send(fd);
  });
}
