const cloudinary = require('../config/cloudinary');

const uploadBufferToCloudinary = (buffer, folder = 'shopsphere-saas/products') => {
  return new Promise((resolve, reject) => {
    if (!buffer) {
      return reject(new Error('Uploaded file buffer is empty'));
    }

    if (!cloudinary || !cloudinary.uploader || typeof cloudinary.uploader.upload_stream !== 'function') {
      return reject(new Error('Cloudinary SDK is not configured properly'));
    }

    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    stream.on('error', (err) => reject(err));
    stream.end(buffer);
  });
};

const deleteFromCloudinary = async (publicId) => {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.error('Cloudinary cleanup warning:', err.message);
  }
};

module.exports = { uploadBufferToCloudinary, deleteFromCloudinary };