// Phase 2, task 03 (Google API: Cloud Storage, using the free alternative Supabase Storage).
// Lab 06: the picker gives the photo as base64 text, Storage wants bytes, so decode() converts it.
// The bucket is private: a photo is only shown through a signed link that expires after an hour.
import { decode } from 'base64-arraybuffer';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '@/lib/supabase';

export const DOCUMENTS_BUCKET = 'documents';
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5 MB, the same limit as the bucket
const ALLOWED_TYPES = ['image/jpeg', 'image/png'];
const LINK_SECONDS = 60 * 60;

export type PickedPhoto = { base64: string; mimeType: string };

// An error whose message is written for the user, so screens can show it as it is.
export class PhotoError extends Error {}

// Size in bytes of the file that a base64 string holds (4 base64 letters = 3 bytes).
export function base64Size(base64: string): number {
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  return Math.floor((base64.length * 3) / 4) - padding;
}

// Checks a photo before it is uploaded. Returns a message for the user, or null when it is fine.
export function checkPhoto(photo: PickedPhoto): string | null {
  if (!ALLOWED_TYPES.includes(photo.mimeType)) return 'Please choose a JPG or PNG photo.';
  if (base64Size(photo.base64) > MAX_PHOTO_BYTES) {
    return 'This photo is larger than 5 MB. Please choose a smaller one.';
  }
  return null;
}

// Opens the photo library. Returns null when the user closes it without choosing.
export async function pickDocumentPhoto(): Promise<PickedPhoto | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    base64: true,
    quality: 0.6,
  });
  if (result.canceled) return null;
  const asset = result.assets[0];
  if (!asset?.base64) throw new PhotoError("We couldn't read that photo. Please try another one.");
  return { base64: asset.base64, mimeType: asset.mimeType ?? 'image/jpeg' };
}

// Uploads the photo and returns its path in the bucket, e.g. "e1/doc3-1733600000000.jpg".
export async function uploadDocumentPhoto(
  estateId: string,
  documentId: string,
  photo: PickedPhoto,
): Promise<string> {
  if (!supabase) throw new PhotoError('Cloud storage is not set up on this copy of the app.');
  const problem = checkPhoto(photo);
  if (problem) throw new PhotoError(problem);

  const extension = photo.mimeType === 'image/png' ? 'png' : 'jpg';
  const path = `${estateId}/${documentId}-${Date.now()}.${extension}`;
  try {
    const { error } = await supabase.storage
      .from(DOCUMENTS_BUCKET)
      .upload(path, decode(photo.base64), { contentType: photo.mimeType, upsert: false });
    if (error) {
      console.warn('Supabase upload failed:', error.message);
      throw new PhotoError("The photo couldn't be saved in the cloud. Please try again.");
    }
  } catch (err) {
    if (err instanceof PhotoError) throw err;
    console.warn('Supabase upload failed:', err);
    throw new PhotoError("We couldn't upload the photo. Check your internet connection and try again.");
  }
  return path;
}

// Returns a private link to the photo that works for one hour.
export async function getDocumentPhotoUrl(path: string): Promise<string> {
  if (!supabase) throw new PhotoError('Cloud storage is not set up on this copy of the app.');
  try {
    const { data, error } = await supabase.storage
      .from(DOCUMENTS_BUCKET)
      .createSignedUrl(path, LINK_SECONDS);
    if (error || !data) throw new Error(error?.message ?? 'No link returned');
    return data.signedUrl;
  } catch (err) {
    console.warn('Supabase signed link failed:', err);
    throw new PhotoError("We couldn't load this photo. Check your internet connection and try again.");
  }
}
