const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Book = require('../models/Book');
const User = require('../models/User');
const connectDB = require('../config/db');

dotenv.config();
connectDB();

// Realistic Indian book data with Indian context
const books = [
  {
    title: 'The Alchemist',
    author: 'Paulo Coelho',
    description:
      'A young shepherd named Santiago travels from Spain to Egypt in search of treasure and self-discovery. A timeless philosophical novel that has inspired millions worldwide.',
    price: 299,
    category: 'Fiction',
    stock: 50,
    image: 'https://m.media-amazon.com/images/I/71aFt4+OTOL._AC_UF1000,1000_QL80_.jpg',
    rating: 4.5,
    numReviews: 120,
  },
  {
    title: 'Atomic Habits',
    author: 'James Clear',
    description:
      'An easy and proven way to build good habits and break bad ones. Learn how tiny changes can lead to remarkable results in your life.',
    price: 499,
    category: 'Self-Help',
    stock: 35,
    image: 'https://m.media-amazon.com/images/I/81wgcld4wxL._AC_UF1000,1000_QL80_.jpg',
    rating: 4.8,
    numReviews: 89,
  },
  {
    title: 'The God of Small Things',
    author: 'Arundhati Roy',
    description:
      "Arundhati Roy's Booker Prize winning novel set in Kerala, India. A heartbreaking story of forbidden love, caste barriers, and childhood memories in a Syrian Christian family.",
    price: 349,
    category: 'Fiction',
    stock: 20,
    image: 'https://m.media-amazon.com/images/I/71qhuzrWsML._AC_UF1000,1000_QL80_.jpg',
    rating: 4.3,
    numReviews: 65,
  },
  {
    title: 'Wings of Fire',
    author: 'A.P.J. Abdul Kalam',
    description:
      "The inspiring autobiography of India's Missile Man and former President Dr. APJ Abdul Kalam. A story of passion, determination, and dreaming big from a humble background in Rameswaram.",
    price: 199,
    category: 'Biography',
    stock: 80,
    image: 'https://m.media-amazon.com/images/I/51-cusHB0BL._AC_UF1000,1000_QL80_.jpg',
    rating: 4.7,
    numReviews: 210,
  },
  {
    title: 'Clean Code',
    author: 'Robert C. Martin',
    description:
      'A handbook of agile software craftsmanship. Must-read for every developer who wants to write readable, maintainable, and efficient code.',
    price: 799,
    category: 'Tech',
    stock: 15,
    image: 'https://m.media-amazon.com/images/I/41xShlnTZTL._AC_UF1000,1000_QL80_.jpg',
    rating: 4.6,
    numReviews: 55,
  },
  {
    title: 'The Lean Startup',
    author: 'Eric Ries',
    description:
      'How modern companies use continuous innovation to create radically successful businesses. Essential reading for anyone starting a company in India or abroad.',
    price: 599,
    category: 'Tech',
    stock: 25,
    image: 'https://m.media-amazon.com/images/I/81-HBO423GL._AC_UF1000,1000_QL80_.jpg',
    rating: 4.2,
    numReviews: 43,
  },
  {
    title: 'Ikigai',
    author: 'Héctor García & Francesc Miralles',
    description:
      'The Japanese secret to a long and happy life. Discover your ikigai — your reason for being — and live every day with purpose and joy.',
    price: 279,
    category: 'Self-Help',
    stock: 45,
    image: 'https://m.media-amazon.com/images/I/81l3rZK4lnL._AC_UF1000,1000_QL80_.jpg',
    rating: 4.4,
    numReviews: 78,
  },
  {
    title: "Harry Potter and the Philosopher's Stone",
    author: 'J.K. Rowling',
    description:
      "The boy who lived. Harry Potter's magical journey begins when he discovers he's a wizard and gets accepted into Hogwarts. A modern classic beloved by children and adults alike.",
    price: 399,
    category: 'Fiction',
    stock: 60,
    image: 'https://m.media-amazon.com/images/I/81YOuOGFCJL._AC_UF1000,1000_QL80_.jpg',
    rating: 4.9,
    numReviews: 300,
  },
  {
    title: 'Sapiens: A Brief History of Humankind',
    author: 'Yuval Noah Harari',
    description:
      'From the Stone Age to the Silicon Age — how Homo sapiens came to rule the world. A thought-provoking journey through history, science, and philosophy.',
    price: 549,
    category: 'History',
    stock: 30,
    image: 'https://m.media-amazon.com/images/I/713jIoMO3UL._AC_UF1000,1000_QL80_.jpg',
    rating: 4.7,
    numReviews: 95,
  },
  {
    title: 'Rich Dad Poor Dad',
    author: 'Robert T. Kiyosaki',
    description:
      "What the rich teach their kids about money that the poor and middle class don't. A personal finance classic that changed how millions of Indians think about money.",
    price: 299,
    category: 'Self-Help',
    stock: 55,
    image: 'https://m.media-amazon.com/images/I/81BE7eeKzAL._AC_UF1000,1000_QL80_.jpg',
    rating: 4.3,
    numReviews: 180,
  },
  {
    title: 'The Da Vinci Code',
    author: 'Dan Brown',
    description:
      "A page-turning thriller involving secret societies, hidden codes in famous artworks, and a race to uncover Christianity's greatest mystery.",
    price: 349,
    category: 'Mystery',
    stock: 40,
    image: 'https://m.media-amazon.com/images/I/815JJh6BKZL._AC_UF1000,1000_QL80_.jpg',
    rating: 4.1,
    numReviews: 145,
  },
  {
    title: 'A Brief History of Time',
    author: 'Stephen Hawking',
    description:
      "From the Big Bang to black holes to the nature of time itself — Stephen Hawking makes the universe's most complex concepts accessible to everyone.",
    price: 449,
    category: 'Science',
    stock: 22,
    image: 'https://m.media-amazon.com/images/I/A1xkFZX5k+L._AC_UF1000,1000_QL80_.jpg',
    rating: 4.5,
    numReviews: 67,
  },
  {
    title: 'Five Point Someone',
    author: 'Chetan Bhagat',
    description:
      'The novel that started a revolution in Indian English fiction. A relatable story of three friends navigating IIT life with humor, romance, and rebellion.',
    price: 175,
    category: 'Fiction',
    stock: 70,
    image: 'https://m.media-amazon.com/images/I/71hEa84V+YL._AC_UF1000,1000_QL80_.jpg',
    rating: 4.0,
    numReviews: 220,
  },
  {
    title: 'Deep Work',
    author: 'Cal Newport',
    description:
      'Rules for focused success in a distracted world. Learn how to develop your ability to focus and produce your best work in an age of constant interruption.',
    price: 499,
    category: 'Self-Help',
    stock: 28,
    image: 'https://m.media-amazon.com/images/I/81pgSHEuaML._AC_UF1000,1000_QL80_.jpg',
    rating: 4.6,
    numReviews: 88,
  },
  {
    title: 'The Psychology of Money',
    author: 'Morgan Housel',
    description:
      'Timeless lessons on wealth, greed, and happiness. Explores how our relationship with money is shaped more by behavior than knowledge.',
    price: 399,
    category: 'Self-Help',
    stock: 42,
    image: 'https://m.media-amazon.com/images/I/81Dky+tD+pL._AC_UF1000,1000_QL80_.jpg',
    rating: 4.7,
    numReviews: 112,
  },
  {
    title: 'You Can Win',
    author: 'Shiv Khera',
    description:
      'A step-by-step tool for top achievers. One of the most popular motivational books in India, empowering millions to think positively and win in life.',
    price: 249,
    category: 'Self-Help',
    stock: 65,
    image: 'https://m.media-amazon.com/images/I/71UFXTLbJ5L._AC_UF1000,1000_QL80_.jpg',
    rating: 4.2,
    numReviews: 195,
  },
];

const seedData = async () => {
  try {
    // clear existing books
    await Book.deleteMany();
    await Book.insertMany(books);
    console.log(`✅ ${books.length} books seeded successfully!`);

    // create admin if not exists
    const adminExists = await User.findOne({ email: 'admin@bookshop.com' });
    if (!adminExists) {
      await User.create({
        name: 'Admin',
        email: 'admin@bookshop.com',
        password: 'admin123',
        role: 'admin',
      });
      console.log('✅ Admin created: admin@bookshop.com / admin123');
    } else {
      console.log('ℹ️ Admin already exists');
    }

    console.log('🌱 Seeding complete!');
    process.exit();
  } catch (err) {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
  }
};

seedData();