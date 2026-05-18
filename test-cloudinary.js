import { v2 as cloudinary } from 'cloudinary';

// Check if credentials are loaded
console.log('\n🔍 Cloudinary Configuration Check:\n');
console.log('CLOUDINARY_CLOUD_NAME:', process.env.CLOUDINARY_CLOUD_NAME ? '✓ Set' : '❌ Not set');
console.log('CLOUDINARY_API_KEY:', process.env.CLOUDINARY_API_KEY ? '✓ Set' : '❌ Not set');
console.log('CLOUDINARY_API_SECRET:', process.env.CLOUDINARY_API_SECRET ? '✓ Set' : '❌ Not set');

if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    console.log('\n❌ Missing Cloudinary credentials!\n');
    process.exit(1);
}

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

console.log('\nAttempting to test Cloudinary connection...\n');

// Test the connection by creating a test upload
try {
    const result = await cloudinary.api.resources({ max_results: 1 });
    console.log('✅ Cloudinary connection successful!');
    console.log('Cloud Name:', result.account?.cloud_name || 'Not available');
} catch (error) {
    console.log('❌ Cloudinary connection failed!');
    console.log('Error:', error.message);
    
    if (error.http_code === 401) {
        console.log('\n⚠️  Authentication failed (401)');
        console.log('Possible causes:');
        console.log('1. Invalid API Key');
        console.log('2. Invalid API Secret');
        console.log('3. Wrong Cloud Name\n');
    }
    
    if (error.http_code === 403) {
        console.log('\n⚠️  Access forbidden (403)');
        console.log('Check your Cloudinary account permissions\n');
    }
}

console.log('\n=== To fix this issue ===\n');
console.log('1. Log in to https://cloudinary.com');
console.log('2. Go to Dashboard → Settings → API Keys');
console.log('3. Copy these values:');
console.log('   - Cloud Name');
console.log('   - API Key');
console.log('   - API Secret');
console.log('4. Update your .env file with correct values');
console.log('5. Restart the server\n');
