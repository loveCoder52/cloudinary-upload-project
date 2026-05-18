import express from 'express';
import upload from '../middlewares/multer.middleware.js';
import {
    uploadImage,
    getAllImages,
    getImageById,
    deleteImage,
    updateImage
} from '../controllers/image.controller.js';

const router = express.Router();

// Upload image
router.post('/upload', upload.single('image'), uploadImage);

// Get all images
router.get('/', getAllImages);

// Get image by ID
router.get('/:id', getImageById);

// Update image
router.put('/:id', updateImage);

// Delete image
router.delete('/:id', deleteImage);

export default router;
