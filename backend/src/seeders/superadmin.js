/**
 * superadmin.js — Super Admin seed script
 * 
 * Creates the Super Admin user if one doesn't already exist.
 * This is the only way to create a Super Admin — never through the app.
 * Run with: npm run seed
 */

const { User } = require('../models');
require('dotenv').config();

const seedSuperAdmin = async () => {
  try {
    // Check if a super admin already exists
    const existing = await User.findOne({
      where: { is_super_admin: true },
    });

    if (existing) {
      console.log('✅ Super Admin already exists:', existing.email);
      return existing;
    }

    // Create the super admin
    const superAdmin = await User.create({
      name: process.env.SUPER_ADMIN_NAME || 'Super Admin',
      email: process.env.SUPER_ADMIN_EMAIL || 'admin@room.io',
      phone: process.env.SUPER_ADMIN_PHONE || '9999999999',
      password: process.env.SUPER_ADMIN_PASSWORD || 'SuperAdmin123!',
      is_super_admin: true,
    });

    console.log('✅ Super Admin created successfully:');
    console.log('   Email:', superAdmin.email);
    console.log('   ⚠️  Change the default password after first login!');

    return superAdmin;
  } catch (error) {
    console.error('❌ Failed to seed Super Admin:', error.message);
    throw error;
  }
};

module.exports = { seedSuperAdmin };

// Run directly if called as a script
if (require.main === module) {
  const { sequelize } = require('../models');
  sequelize.sync().then(async () => {
    await seedSuperAdmin();
    process.exit(0);
  }).catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
