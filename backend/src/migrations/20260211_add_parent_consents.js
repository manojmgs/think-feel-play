'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('parent_consents', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      user_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      consent_json: {
        type: Sequelize.JSON,
        allowNull: false,
      },
      accepted_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      policy_version: {
        type: Sequelize.STRING(32),
        allowNull: true,
      },
      language: {
        type: Sequelize.STRING(8),
        allowNull: true,
      },
      source: {
        type: Sequelize.STRING(32),
        allowNull: true,
        comment: 'ftue | dashboard | admin | import'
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

    await queryInterface.addIndex('parent_consents', ['user_id'], { name: 'idx_parent_consents_user_id' });
    await queryInterface.addIndex('parent_consents', ['user_id', 'accepted_at'], { name: 'idx_parent_consents_user_accepted_at' });

    // One active/latest row per user can be enforced at app level; keep schema flexible.
    // Foreign key (optional if your DB setup doesn't want FKs in dev)
    try {
      await queryInterface.addConstraint('parent_consents', {
        fields: ['user_id'],
        type: 'foreign key',
        name: 'fk_parent_consents_user_id',
        references: { table: 'users', field: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      });
    } catch (e) {
      // Non-fatal in some environments
    }
  },

  async down(queryInterface) {
    await queryInterface.dropTable('parent_consents');
  },
};

