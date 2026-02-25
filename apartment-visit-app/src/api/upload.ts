import * as FileSystem from 'expo-file-system';

const IMGBB_API = 'https://api.imgbb.com/1/upload';

/**
 * Uploade une image locale vers ImgBB et retourne l'URL publique.
 * ImgBB est un service d'hébergement d'images gratuit.
 * Obtenez une clé API sur https://api.imgbb.com/
 */
export async function uploadImageToImgBB(
  imageUri: string,
  apiKey: string,
  name?: string,
): Promise<string> {
  // Lire le fichier en base64
  const base64 = await FileSystem.readAsStringAsync(imageUri, {
    encoding: FileSystem.EncodingType.Base64,
  });

  const formData = new FormData();
  formData.append('key', apiKey);
  formData.append('image', base64);
  if (name) {
    formData.append('name', name);
  }

  const response = await fetch(IMGBB_API, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`ImgBB upload failed: ${response.status}`);
  }

  const data = await response.json();

  if (!data.success) {
    throw new Error(`ImgBB error: ${data.error?.message || 'Unknown error'}`);
  }

  return data.data.url as string;
}

/**
 * Uploade plusieurs images en parallèle.
 * Retourne un tableau d'URLs dans le même ordre que les URIs d'entrée.
 */
export async function uploadMultipleImages(
  imageUris: string[],
  apiKey: string,
  prefix?: string,
): Promise<string[]> {
  const uploads = imageUris.map((uri, index) =>
    uploadImageToImgBB(uri, apiKey, prefix ? `${prefix}_${index + 1}` : undefined),
  );
  return Promise.all(uploads);
}
