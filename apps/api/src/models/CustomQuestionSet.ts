/**
 * CustomQuestionSet Model — Teacher/Parent created question sets
 *
 * Stores complete question sets that override system-generated sets.
 * Priority: Teacher > Parent > System.
 *
 * @see doc/modules/THINK_FEEL_OVERRIDE_SYSTEM.md
 */

import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface CustomQuestionSetAttributes {
  id: number;
  /** Deterministic set ID: moduleId:subSkillId:ageBand:setIndex */
  set_id: string;
  creator_user_id: number;
  creator_type: 'teacher' | 'parent' | 'admin';
  module_id: string;
  sub_skill_id: string;
  age_band: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  set_index: number;
  theme: string;
  cognitive_objective: string;
  /** JSON: exactly 5 question objects (EQQuestionDimensions format) */
  questions_data: Record<string, unknown>[];
  /** JSON: pedagogy tags */
  pedagogy_tags: string[];
  /** Which system set this overrides (nullable) */
  overrides_set_id: string | null;
  /** Selection priority — higher = picked first */
  priority: number;
  status: 'draft' | 'active' | 'archived';
  is_approved: boolean;
  approved_by: number | null;
  approved_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

interface CustomQuestionSetCreationAttributes extends Optional<CustomQuestionSetAttributes,
  'id' | 'overrides_set_id' | 'priority' | 'status' | 'is_approved' |
  'approved_by' | 'approved_at' | 'created_at' | 'updated_at'
> {}

class CustomQuestionSet extends Model<CustomQuestionSetAttributes, CustomQuestionSetCreationAttributes>
  implements CustomQuestionSetAttributes {
  public id!: number;
  public set_id!: string;
  public creator_user_id!: number;
  public creator_type!: 'teacher' | 'parent' | 'admin';
  public module_id!: string;
  public sub_skill_id!: string;
  public age_band!: string;
  public difficulty!: 'easy' | 'medium' | 'hard' | 'expert';
  public set_index!: number;
  public theme!: string;
  public cognitive_objective!: string;
  public questions_data!: Record<string, unknown>[];
  public pedagogy_tags!: string[];
  public overrides_set_id!: string | null;
  public priority!: number;
  public status!: 'draft' | 'active' | 'archived';
  public is_approved!: boolean;
  public approved_by!: number | null;
  public approved_at!: Date | null;
  public created_at!: Date;
  public updated_at!: Date;
}

CustomQuestionSet.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    set_id: {
      type: DataTypes.STRING(200),
      allowNull: false,
      unique: true,
      comment: 'Deterministic ID: moduleId:subSkillId:ageBand:setIndex:source',
    },
    creator_user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'users', key: 'id' },
    },
    creator_type: {
      type: DataTypes.ENUM('teacher', 'parent', 'admin'),
      allowNull: false,
    },
    module_id: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'think-feel',
    },
    sub_skill_id: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    age_band: {
      type: DataTypes.STRING(10),
      allowNull: false,
    },
    difficulty: {
      type: DataTypes.ENUM('easy', 'medium', 'hard', 'expert'),
      allowNull: false,
    },
    set_index: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    theme: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    cognitive_objective: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    questions_data: {
      type: DataTypes.JSON,
      allowNull: false,
      comment: 'Array of 5 question objects in EQQuestionDimensions format',
    },
    pedagogy_tags: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    overrides_set_id: {
      type: DataTypes.STRING(200),
      allowNull: true,
      comment: 'System set ID this custom set replaces',
    },
    priority: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 2,
      comment: 'Teacher=3, Parent=2, System=1',
    },
    status: {
      type: DataTypes.ENUM('draft', 'active', 'archived'),
      allowNull: false,
      defaultValue: 'active',
    },
    is_approved: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    approved_by: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    approved_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'custom_question_sets',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        fields: ['creator_user_id'],
        name: 'idx_cqs_creator',
      },
      {
        fields: ['module_id', 'sub_skill_id', 'age_band', 'set_index'],
        name: 'idx_cqs_slot',
      },
      {
        fields: ['status'],
        name: 'idx_cqs_status',
      },
      {
        unique: true,
        fields: ['set_id'],
        name: 'idx_cqs_set_id',
      },
    ],
  },
);

export default CustomQuestionSet;

