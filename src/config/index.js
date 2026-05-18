import mongoose from 'mongoose';
import { DBName } from '../constants.js';
export const connectDB = async () => {
    try {
        const connectionInstance = await mongoose.connect(process.env.MONGODB_URI,{
            dbName: DBName
        })
        console.log(`Database connected successfully`, connectionInstance.connection.host);
        console.log(`Database name: `, connectionInstance.connection.name);
    } catch (error) {
        console.log(`database connection error`, error);
        process.exit(1);
    }
}