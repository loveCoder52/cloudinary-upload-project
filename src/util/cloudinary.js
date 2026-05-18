import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs/promises';
import path from 'path';


cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

const uploadOnCloudinary = async (localFilePath) => {
    try {
        if(!localFilePath) return null;
        
        console.log('\n📤 Starting Cloudinary upload...');
        console.log('File path:', localFilePath);
        console.log('Cloud Name:', process.env.CLOUDINARY_CLOUD_NAME);
        
        // Check if file exists
        try {
            await fs.access(localFilePath);
            console.log('✓ File exists and is readable');
        } catch (err) {
            throw new Error(`File not accessible at path: ${localFilePath}`);
        }
        
        // upload the file on cloudinary
        const response = await cloudinary.uploader.upload(localFilePath, {
            resource_type: "auto",
            folder: "projecttwo"
        });
        console.log(`✅ File uploaded to Cloudinary successfully`);
        console.log('Secure URL:', response.secure_url);
        console.log('Public ID:', response.public_id);
        return response
    } catch (error) {
        console.error('\n❌ Cloudinary upload error:');
        console.error('Message:', error.message);
        console.error('Status:', error.http_code);
        console.error('Full error:', error);
        
        // remove the locally saved temporary file as the upload operation got failed.
        try {
            await fs.unlink(localFilePath);
            console.log('Temp file deleted');
        } catch (unlinkErr) {
            console.log('File cleanup error:', unlinkErr.message);
        }
        return null;
    }
    
}

export {uploadOnCloudinary}