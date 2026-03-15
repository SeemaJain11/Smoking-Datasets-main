const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const User = require('../models/User');
const Quote = require('../models/Quote');

// Load env vars
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const seedDatabase = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });

        console.log('✅ MongoDB Connected');

        // Clear existing data
        await User.deleteMany();
        await Quote.deleteMany();
        console.log('🗑️  Existing data deleted');

        // Create admin user
        const adminUser = await User.create({
            username: 'admin',
            email: 'admin@smokingcessation.com',
            password: 'admin123',
            role: 'admin',
            profile: {
                age: 35,
                gender: 'Male',
                location: 'India'
            }
        });

        console.log('👤 Admin user created');

        // Create sample user
        await User.create({
            username: 'testuser',
            email: 'user@test.com',
            password: 'test123',
            role: 'user',
            profile: {
                age: 28,
                gender: 'Male',
                location: 'Mumbai'
            }
        });

        console.log('👤 Test user created');

        // Create default quotes
        const defaultQuotes = [
            {
                quote_text: "Every day is a new opportunity to quit smoking and embrace a healthier life.",
                author: "Unknown",
                category: "motivation",
                createdBy: adminUser._id
            },
            {
                quote_text: "The best time to quit smoking was yesterday. The second best time is now.",
                author: "Anonymous",
                category: "motivation",
                createdBy: adminUser._id
            },
            {
                quote_text: "Quitting smoking is easy. I've done it a thousand times.",
                author: "Mark Twain",
                category: "general",
                createdBy: adminUser._id
            },
            {
                quote_text: "Your health is an investment, not an expense. Quit smoking today.",
                author: "Unknown",
                category: "health",
                createdBy: adminUser._id
            },
            {
                quote_text: "You don't have to be great to start, but you have to start to be great at quitting.",
                author: "Zig Ziglar",
                category: "motivation",
                createdBy: adminUser._id
            },
            {
                quote_text: "Smoking is a habit that drains your money and kills you slowly, one puff at a time.",
                author: "Unknown",
                category: "health",
                createdBy: adminUser._id
            },
            {
                quote_text: "The difference between try and triumph is just a little umph!",
                author: "Marvin Phillips",
                category: "success",
                createdBy: adminUser._id
            },
            {
                quote_text: "Believe you can and you're halfway there. You can quit smoking!",
                author: "Theodore Roosevelt",
                category: "motivation",
                createdBy: adminUser._id
            },
            {
                quote_text: "Success is not final, failure is not fatal. It's the courage to quit that counts.",
                author: "Winston Churchill",
                category: "success",
                createdBy: adminUser._id
            },
            {
                quote_text: "Your life is worth more than a cigarette. Choose health, choose life.",
                author: "Unknown",
                category: "health",
                createdBy: adminUser._id
            }
        ];

        await Quote.insertMany(defaultQuotes);
        console.log('💬 Default quotes created');

        console.log('='.repeat(50));
        console.log('✅ Database seeded successfully!');
        console.log('='.repeat(50));
        console.log('\n📝 Default Login Credentials:');
        console.log('   Admin:');
        console.log('     Email: admin@smokingcessation.com');
        console.log('     Password: admin123');
        console.log('\n   Test User:');
        console.log('     Email: user@test.com');
        console.log('     Password: test123');
        console.log('='.repeat(50));

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
};

// Run seeder
seedDatabase();
