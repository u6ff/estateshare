// Unit test 3 (Lab 07): a document photo is checked before it is uploaded to Supabase
// Storage (task 05, validation). The check is a plain function, so no phone or network is needed.
import { MAX_PHOTO_BYTES, base64Size, checkPhoto } from '../src/features/documents/documentPhotos';

// A base64 string that holds at least `bytes` bytes (every 4 letters "AAAA" are 3 bytes).
function base64OfSize(bytes: number): string {
  return 'A'.repeat(Math.ceil(bytes / 3) * 4);
}

describe('checkPhoto', () => {
  test('accepts a JPG or PNG photo under 5 MB', () => {
    expect(checkPhoto({ base64: base64OfSize(300), mimeType: 'image/jpeg' })).toBeNull();
    expect(checkPhoto({ base64: base64OfSize(300), mimeType: 'image/png' })).toBeNull();
  });

  test('refuses other file types with a clear message', () => {
    expect(checkPhoto({ base64: base64OfSize(300), mimeType: 'image/gif' })).toBe(
      'Please choose a JPG or PNG photo.',
    );
  });

  test('refuses a photo over 5 MB with a clear message', () => {
    const justOver = base64OfSize(MAX_PHOTO_BYTES + 3);
    expect(base64Size(justOver)).toBeGreaterThan(MAX_PHOTO_BYTES);
    expect(checkPhoto({ base64: justOver, mimeType: 'image/jpeg' })).toBe(
      'This photo is larger than 5 MB. Please choose a smaller one.',
    );
  });
});
