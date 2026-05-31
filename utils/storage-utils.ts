/**
 * Uploads an image from a local URI to Cloudinary
 * @param uri The local file URI (from image picker)
 * @returns The secure URL of the uploaded image
 */
export async function uploadPlaceImage(uri: string): Promise<string> {
  try {
    const cloudName = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName || !uploadPreset) {
      throw new Error('Cloudinary configuration missing in .env');
    }

    // 1. Prepare FormData for Cloudinary
    const formData = new FormData();
    formData.append('file', {
      uri,
      type: 'image/jpeg',
      name: `upload-${Date.now()}.jpg`,
    } as any);
    formData.append('upload_preset', uploadPreset);

    // 2. Upload to Cloudinary REST API
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error('Cloudinary Upload Error:', data);
      throw new Error(data.error?.message || 'Upload failed');
    }

    return data.secure_url;
  } catch (error) {
    console.error('Error uploading to Cloudinary:', error);
    throw error;
  }
}
