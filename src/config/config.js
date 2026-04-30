const config = {
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',
  IMAGE_BASE_URL: import.meta.env.VITE_IMAGE_BASE_URL || 'http://localhost/rental_images',
  GOOGLE_CLIENT_ID: import.meta.env.VITE_GOOGLE_CLIENT_ID || '',
};

export default config;
