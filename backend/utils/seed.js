/**
 * Seeds the database with a demo admin, technician, and customer account
 * so the app can be explored immediately after deployment.
 *
 * Usage: npm run seed
 */
require('dotenv').config();
const connectDB = require('../config/db');
const User = require('../models/User');
const Technician = require('../models/Technician');

const seed = async () => {
  await connectDB();

  const existingAdmin = await User.findOne({ email: 'admin@repairdesk.com' });
  if (existingAdmin) {
    console.log('Demo data already exists. Skipping seed.');
    process.exit(0);
  }

  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@repairdesk.com',
    password: 'Admin@123',
    role: 'admin',
    phone: '9999999999',
  });

  const techUser = await User.create({
    name: 'Alex Technician',
    email: 'tech@repairdesk.com',
    password: 'Tech@123',
    role: 'technician',
    phone: '8888888888',
  });

  await Technician.create({
    user: techUser._id,
    specialization: ['Mobile', 'Laptop'],
    experienceYears: 4,
    employeeId: 'EMP-001',
    bio: 'Experienced mobile and laptop repair specialist.',
  });

  const customer = await User.create({
    name: 'Jane Customer',
    email: 'customer@repairdesk.com',
    password: 'Customer@123',
    role: 'customer',
    phone: '7777777777',
  });

  console.log('Seed data created successfully:');
  console.log(`  Admin:      ${admin.email} / Admin@123`);
  console.log(`  Technician: ${techUser.email} / Tech@123`);
  console.log(`  Customer:   ${customer.email} / Customer@123`);
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
