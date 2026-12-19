export function cloudinaryUrl(publicId: string, resourceType: string, format: string | null) {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME; // NEXT_PUBLIC_ prefix it if built client-side
  const ext = format ? `.${format}` : "";
  return `https://res.cloudinary.com/${cloud}/${resourceType}/upload/${publicId}${ext}`;
}
