import { Image } from '../models/image.model.js';
import { uploadOnCloudinary } from '../util/cloudinary.js';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const uploadImage = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No file provided' });
        }

        const { name } = req.body;

        if (!name) {
            return res.status(400).json({ success: false, message: 'Image name is required' });
        }

        // Use absolute path for temp file
        const tempDir = path.join(__dirname, '../../public/temp');
        const tempPath = path.join(tempDir, `${Date.now()}-${req.file.originalname}`);
        
        // Ensure temp directory exists
        try {
            await fs.mkdir(tempDir, { recursive: true });
        } catch (mkdirError) {
            console.log('Directory creation note:', mkdirError.message);
        }
        
        // Write file buffer to disk
        await fs.writeFile(tempPath, req.file.buffer);
        console.log('Temp file saved:', tempPath);

        // Upload to cloudinary
        const cloudinaryResponse = await uploadOnCloudinary(tempPath);
        console.log('Cloudinary response:', cloudinaryResponse ? 'Success' : 'Failed');

        if (!cloudinaryResponse || !cloudinaryResponse.secure_url) {
            console.error('Cloudinary upload failed or invalid response');
            console.error('Response:', cloudinaryResponse);
            return res.status(500).json({ 
                success: false, 
                message: 'Cloudinary upload failed. Check your API credentials in .env file.',
                details: 'Ensure CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET are correct'
            });
        }

        // Save to database
        const image = new Image({
            name,
            imageUrl: cloudinaryResponse.secure_url
        });

        await image.save();
        console.log('Image saved to database:', image._id);

        // Clean up temp file (already done by cloudinary on error, but try again just in case)
        try {
            await fs.unlink(tempPath);
            console.log('Temp file cleaned up');
        } catch (err) {
            console.log('Temp file already deleted or cleanup error:', err.message);
        }

        res.status(201).json({
            success: true,
            message: 'Image uploaded successfully',
            data: image
        });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ success: false, message: `Upload failed: ${error.message}` });
    }
};

export const getAllImages = async (req, res) => {
    try {
        const images = await Image.find().sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: 'Images retrieved successfully',
            data: images,
            count: images.length
        });
    } catch (error) {
        console.error('Fetch error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getImageById = async (req, res) => {
    try {
        const { id } = req.params;

        const image = await Image.findById(id);

        if (!image) {
            return res.status(404).json({ success: false, message: 'Image not found' });
        }

        res.status(200).json({
            success: true,
            message: 'Image retrieved successfully',
            data: image
        });
    } catch (error) {
        console.error('Fetch error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const deleteImage = async (req, res) => {
    try {
        const { id } = req.params;

        const image = await Image.findByIdAndDelete(id);

        if (!image) {
            return res.status(404).json({ success: false, message: 'Image not found' });
        }

        res.status(200).json({
            success: true,
            message: 'Image deleted successfully',
            data: image
        });
    } catch (error) {
        console.error('Delete error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const updateImage = async (req, res) => {
    try {
        const { id } = req.params;
        const { name } = req.body;

        if (!name) {
            return res.status(400).json({ success: false, message: 'Image name is required' });
        }

        const image = await Image.findByIdAndUpdate(
            id,
            { name },
            { new: true, runValidators: true }
        );

        if (!image) {
            return res.status(404).json({ success: false, message: 'Image not found' });
        }

        res.status(200).json({
            success: true,
            message: 'Image updated successfully',
            data: image
        });
    } catch (error) {
        console.error('Update error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};
