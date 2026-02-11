/**
 * Migration: Add parent_pin_kdf to users table
 *
 * Adds:
 * - parent_pin_kdf: VARCHAR(255) - bcrypt hash (slow KDF)
 *
 * Notes:
 * - Keeps legacy parent_pin/parent_pin_hash columns for backward compatibility.
 */

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('users', 'parent_pin_kdf', {
      type: Sequelize.STRING(255),
      allowNull: true,
      comment: 'bcrypt hash (KDF) of parent PIN + optional pepper'
    });

    console.log('✅ Migration: Added parent_pin_kdf to users table');
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('users', 'parent_pin_kdf');

    console.log('✅ Migration: Rolled back parent_pin_kdf from users table');
  }
};

