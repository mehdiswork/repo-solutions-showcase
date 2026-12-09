export const MIN_VEHICLE_PHOTOS = 8;
export const MAX_VEHICLE_PHOTOS = 20;

export function vehiclePhotoResizeActions(width?: number, height?: number): { resize: { width?: number; height?: number } }[] {
  if (!width || !height || Math.max(width, height) <= 1400) return [];
  return [{ resize: width >= height ? { width: 1400 } : { height: 1400 } }];
}

export function vehiclePhotoCountError(count: number): string | null {
  if (count < MIN_VEHICLE_PHOTOS) return `Add at least 8 vehicle photos (${count}/8).`;
  if (count > MAX_VEHICLE_PHOTOS) return 'A case can have a maximum of 20 vehicle photos.';
  return null;
}
