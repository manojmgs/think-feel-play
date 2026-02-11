/**
 * Migration: Add Parent PIN fields to users table
 *
 * Adds:
 * - parent_pin: VARCHAR(4) - The parent PIN (4 digits)
 * - parent_pin_hash: VARCHAR(64) - SHA-256 hash for verification
 * - parent_pin_set_at: DATETIME - When PIN was set
 */

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('users', 'parent_pin', {
      type: Sequelize.STRING(4),
      allowNull: true,
      comment: 'Parent PIN (4 digits) - encrypted in production'
    });

    await queryInterface.addColumn('users', 'parent_pin_hash', {
      type: Sequelize.STRING(64),
      allowNull: true,
      comment: 'SHA-256 hash of parent PIN for verification'
    });

    await queryInterface.addColumn('users', 'parent_pin_set_at', {
      type: Sequelize.DATE,
      allowNull: true,
      comment: 'Timestamp when parent PIN was set/updated'
    });

    console.log('✅ Migration: Added parent_pin fields to users table');
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('users', 'parent_pin');
    await queryInterface.removeColumn('users', 'parent_pin_hash');
    await queryInterface.removeColumn('users', 'parent_pin_set_at');

    console.log('✅ Migration: Rolled back parent_pin fields from users table');
  }
};

