/**
 * Migration: Add parent_security_questions table
 *
 * MariaDB is the source of truth for PIN recovery.
 * We store only:
 * - question texts per language (JSON)
 * - answer KDF (bcrypt) of normalized answer (+ pepper)
 */

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('parent_security_questions', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      user_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      question_i18n: {
        type: Sequelize.JSON,
        allowNull: false,
        comment: 'Map of language->question text (e.g. {"en":"...","es":"..."})',
      },
      answer_kdf: {
        type: Sequelize.STRING(255),
        allowNull: false,
        comment: 'bcrypt hash (KDF) of normalized answer + optional pepper',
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

    await queryInterface.addIndex('parent_security_questions', ['user_id']);

    // Helps avoid duplicates on accidental double-submit.
    await queryInterface.addIndex('parent_security_questions', ['user_id', 'id'], {
      unique: true,
      name: 'uq_parent_security_questions_user_id_id',
    });

    console.log('✅ Migration: Created parent_security_questions');
  },

  async down(queryInterface) {
    await queryInterface.dropTable('parent_security_questions');
    console.log('✅ Migration: Dropped parent_security_questions');
  },
};

