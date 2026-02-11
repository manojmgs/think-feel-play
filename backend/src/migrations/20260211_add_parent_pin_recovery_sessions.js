/**
 * Migration: Add parent PIN recovery sessions + proofs
 *
 * Purpose:
 * - Make MariaDB the single source of truth for PIN recovery.
 * - Require a short-lived server-issued proof before allowing PIN reset.
 * - Avoid Firestore reads/writes for security flows.
 */

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('parent_pin_recovery_sessions', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      user_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      method: {
        type: Sequelize.ENUM('security_qa', 'email_link'),
        allowNull: false,
      },
      status: {
        type: Sequelize.ENUM('started', 'verified', 'consumed', 'expired', 'failed'),
        allowNull: false,
        defaultValue: 'started',
      },
      attempt_count: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      max_attempts: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 5,
      },
      started_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      verified_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      consumed_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      expires_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    await queryInterface.addIndex('parent_pin_recovery_sessions', ['user_id']);
    await queryInterface.addIndex('parent_pin_recovery_sessions', ['expires_at']);

    await queryInterface.createTable('parent_pin_recovery_proofs', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      session_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        unique: true,
      },
      user_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      proof_token_hash: {
        type: Sequelize.STRING(64),
        allowNull: false,
        comment: 'SHA-256 hex hash of opaque proof token',
      },
      issued_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      expires_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      consumed_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    await queryInterface.addIndex('parent_pin_recovery_proofs', ['user_id']);
    await queryInterface.addIndex('parent_pin_recovery_proofs', ['expires_at']);

    console.log('✅ Migration: Created parent_pin_recovery_sessions and parent_pin_recovery_proofs');
  },

  async down(queryInterface) {
    await queryInterface.dropTable('parent_pin_recovery_proofs');
    await queryInterface.dropTable('parent_pin_recovery_sessions');
    console.log('✅ Migration: Dropped parent_pin_recovery_sessions and parent_pin_recovery_proofs');
  },
};

