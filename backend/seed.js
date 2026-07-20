import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import User from './models/User.js';
import Food from './models/Food.js';
import Order from './models/Order.js';

dotenv.config();
connectDB();

const sampleUsers = [
  {
    name: 'Admin User',
    email: 'admin@food.com',
    password: 'password123',
    role: 'admin',
  },
  {
    name: 'John Doe',
    email: 'john@gmail.com',
    password: 'password123',
    role: 'user',
  },
];

const sampleFoods = [
  {
    name: 'Classic Margherita Pizza',
    description: 'A timeless favorite with fresh tomato sauce, mozzarella, and basil on a crisp crust.',
    price: 320,
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop&q=60',
    category: 'Pizza',
    rating: 4.8,
    isVeg: true,
  },
  {
    name: 'Pepperoni Pizza',
    description: 'Loaded with spicy pepperoni slices and melted cheese on a golden crust.',
    price: 360,
    image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=500&auto=format&fit=crop&q=60',
    category: 'Pizza',
    rating: 4.9,
    isVeg: false,
  },
  {
    name: 'Smoky BBQ Chicken Burger',
    description: 'Juicy grilled chicken patty layered with smoky sauce, lettuce, and melted cheese.',
    price: 280,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop&q=60',
    category: 'Burger',
    rating: 4.7,
    isVeg: false,
  },
  {
    name: 'Veggie Deluxe Burger',
    description: 'A hearty vegetarian burger with grilled vegetables, cheese, and tangy sauce.',
    price: 260,
    image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=500&auto=format&fit=crop&q=60',
    category: 'Burger',
    rating: 4.6,
    isVeg: true,
  },
  {
    name: 'Creamy Alfredo Pasta',
    description: 'Silky pasta tossed with rich Alfredo sauce and parmesan for a comforting bite.',
    price: 260,
    image: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=500&auto=format&fit=crop&q=60',
    category: 'Pasta',
    rating: 4.6,
    isVeg: true,
  },
  {
    name: 'Spicy Arrabbiata Pasta',
    description: 'Pasta served in a bold tomato sauce with garlic, chilli, and herbs.',
    price: 280,
    image: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=500&auto=format&fit=crop&q=60',
    category: 'Pasta',
    rating: 4.7,
    isVeg: true,
  },
  {
    name: 'Garden Fresh Salad',
    description: 'A crisp mix of greens, cucumber, tomato, olives, and a light vinaigrette.',
    price: 220,
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500&auto=format&fit=crop&q=60',
    category: 'Salads',
    rating: 4.5,
    isVeg: true,
  },
  {
    name: 'Caesar Salad',
    description: 'Crisp romaine, parmesan, croutons, and creamy dressing in one classic bowl.',
    price: 240,
    image: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=500&auto=format&fit=crop&q=60',
    category: 'Salads',
    rating: 4.6,
    isVeg: true,
  },
  {
    name: 'Chocolate Lava Cake',
    description: 'Warm chocolate cake with a molten center served with vanilla ice cream.',
    price: 240,
    image: 'https://images.unsplash.com/photo-1606312619070-d48b4c652a52?w=500&auto=format&fit=crop&q=60',
    category: 'Desserts',
    rating: 4.9,
    isVeg: true,
  },
  {
    name: 'Vanilla Cheesecake',
    description: 'Creamy cheesecake with a smooth vanilla finish and buttery crust.',
    price: 260,
    image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=500&auto=format&fit=crop&q=60',
    category: 'Desserts',
    rating: 4.8,
    isVeg: true,
  },
  {
    name: 'Fresh Lemonade',
    description: 'Chilled citrus drink with a refreshing balance of sweet and tangy flavor.',
    price: 120,
    image: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=500&auto=format&fit=crop&q=60',
    category: 'Drinks',
    rating: 4.4,
    isVeg: true,
  },
  {
    name: 'Iced Coffee',
    description: 'Cool, smooth coffee served over ice with a rich aroma and creamy finish.',
    price: 140,
    image: 'https://images.unsplash.com/photo-1499638673689-79a0b5115d87?w=500&auto=format&fit=crop&q=60',
    category: 'Drinks',
    rating: 4.7,
    isVeg: true,
  },
];

const seedData = async () => {
  try {
    // Delete existing records
    await Order.deleteMany();
    await Food.deleteMany();
    await User.deleteMany();

    console.log('Database cleared.');

    // Add users
    // We cannot use plain insertMany for users because userSchema pre-save hook runs on .save().
    // Wait, let's create users individually so the password hashing runs.
    const createdUsers = [];
    for (const u of sampleUsers) {
      const userObj = new User(u);
      const savedUser = await userObj.save();
      createdUsers.push(savedUser);
    }
    console.log(`${createdUsers.length} users created.`);

    // Add foods
    const createdFoods = await Food.insertMany(sampleFoods);
    console.log(`${createdFoods.length} food items created.`);

    console.log('Database seeded successfully!');
    process.exit();
  } catch (error) {
    console.error(`Error seeding data: ${error.message}`);
    process.exit(1);
  }
};

seedData();
