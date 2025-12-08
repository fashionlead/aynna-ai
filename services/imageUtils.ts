
/**
 * Processes a File or Blob object.
 * If the image is a supported type (JPEG, PNG, WEBP), it returns the Data URL directly.
 * If it is an unsupported type (like AVIF), it converts it to PNG using a Canvas.
 */
export const processImage = (file: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    // Supported types by Gemini 2.5 Flash Image (Safe list)
    // We strictly prefer these.
    const supportedTypes = ['image/jpeg', 'image/png', 'image/webp'];

    const reader = new FileReader();

    reader.onload = (event) => {
      const result = event.target?.result as string;

      // If strictly supported, return as is (preserves animation for WebP/GIF if any, though Gemini mostly does static)
      // Note: checking file.type is better than relying on extension
      if (supportedTypes.includes(file.type)) {
        resolve(result);
        return;
      }

      // For AVIF, HEIC (if browser supports), or others, convert to PNG
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          // Convert to PNG
          const pngDataUrl = canvas.toDataURL('image/png');
          resolve(pngDataUrl);
        } else {
          // Fallback if canvas context fails
          resolve(result);
        }
      };
      
      img.onerror = () => {
        // If the browser cannot even load it (e.g. old browser vs AVIF), 
        // we can't convert it. Just resolve with original and let API decide/fail.
        resolve(result); 
      };

      img.src = result;
    };

    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
};
