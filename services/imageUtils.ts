
/**
 * Processes a File or Blob object.
 * Resizes images to a maximum dimension of 1024px to ensure API stability.
 * Converts unsupported types to PNG.
 */
export const processImage = (file: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const MAX_DIMENSION = 1024;
    const reader = new FileReader();

    reader.onload = (event) => {
      const result = event.target?.result as string;

      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        // Calculate new dimensions if image is too large
        if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
          if (width > height) {
            height = Math.round((height * MAX_DIMENSION) / width);
            width = MAX_DIMENSION;
          } else {
            width = Math.round((width * MAX_DIMENSION) / height);
            height = MAX_DIMENSION;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          // Always convert to PNG for consistency
          const pngDataUrl = canvas.toDataURL('image/png');
          resolve(pngDataUrl);
        } else {
          resolve(result);
        }
      };
      
      img.onerror = () => {
        resolve(result); 
      };

      img.src = result;
    };

    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
};
