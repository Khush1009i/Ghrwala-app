require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const users = [
    {
        email: 'dspcharbhuja@gmail.com',
        password: 'deepak@232345',
        displayName: 'Deepak',
        role: 'user'
    },
    {
        email: 'manjulasoni445@gmail.com',
        password: 'manjula@234545',
        displayName: 'Manjula',
        role: 'user'
    },
    {
        email: 'sonigarvish@gmail.com',
        password: 'garvish@122334',
        displayName: 'Garvish',
        role: 'user'
    },
    {
        email: 'beinpast@gmail.com',
        password: 'khush1234445',
        displayName: 'Khush',
        role: 'user'
    },
    {
        email: 'mrkhushsoni@gmail.com',
        password: 'ADMIN_DYNAMIC_PASSWORD_' + Math.random(),
        displayName: 'App Admin',
        role: 'admin'
    }
];

const seedDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        await User.deleteMany({});
        console.log('Cleared existing users');

        for (const user of users) {
            await User.create(user);
            console.log(`User created: ${user.email}`);
        }

        console.log('Database seeded successfully');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error.message);
        process.exit(1);
    }
};

seedDB();
