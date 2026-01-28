/**
 * SubSkillCoverage Model - Tracks sub-skill testing coverage per child
 *
 * @see SKILL_BASED_QUESTION_SYSTEM.md Section 8: Database Schema
 */

import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface SubSkillCoverageAttributes {
  id: number;
  profile_id: number;
  main_skill: 'EQ' | 'LOGIC';
  sub_skill: string;
  cycle_number: number;

  // Performance tracking
  times_tested: number;
  total_score: number;
  avg_score: number;
  last_tested_at: Date | null;

  // Mastery
  mastery_level: 'not-started' | 'developing' | 'proficient' | 'mastered';
  difficulty_reached: 'easy' | 'medium' | 'hard' | 'expert';

  created_at: Date;
  updated_at: Date;
}

interface SubSkillCoverageCreationAttributes extends Optional<SubSkillCoverageAttributes,
  'id' | 'cycle_number' | 'times_tested' | 'total_score' | 'avg_score' |
  'last_tested_at' | 'mastery_level' | 'difficulty_reached' | 'created_at' | 'updated_at'
> {}

class SubSkillCoverage extends Model<SubSkillCoverageAttributes, SubSkillCoverageCreationAttributes>
  implements SubSkillCoverageAttributes {
  public id!: number;
  public profile_id!: number;
  public main_skill!: 'EQ' | 'LOGIC';
  public sub_skill!: string;
  public cycle_number!: number;
  public times_tested!: number;
  public total_score!: number;
  public avg_score!: number;
  public last_tested_at!: Date | null;
  public mastery_level!: 'not-started' | 'developing' | 'proficient' | 'mastered';
  public difficulty_reached!: 'easy' | 'medium' | 'hard' | 'expert';
  public created_at!: Date;
  public updated_at!: Date;
}

SubSkillCoverage.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    profile_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'profiles', key: 'id' }
    },
    main_skill: {
      type: DataTypes.ENUM('EQ', 'LOGIC'),
      allowNull: false
    },
    sub_skill: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    cycle_number: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1
    },
    times_tested: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    total_score: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    avg_score: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0
    },
    last_tested_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    mastery_level: {
      type: DataTypes.ENUM('not-started', 'developing', 'proficient', 'mastered'),
      allowNull: false,
      defaultValue: 'not-started'
    },
    difficulty_reached: {
      type: DataTypes.ENUM('easy', 'medium', 'hard', 'expert'),
      allowNull: false,
      defaultValue: 'easy'
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  },
  {
    sequelize,
    tableName: 'sub_skill_coverage',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        unique: true,
        fields: ['profile_id', 'main_skill', 'sub_skill', 'cycle_number'],
        name: 'unique_profile_skill_cycle'
      },
      {
        fields: ['profile_id', 'main_skill'],
        name: 'idx_profile_main'
      },
      {
        fields: ['profile_id', 'mastery_level', 'avg_score'],
        name: 'idx_weak_skills'
      }
    ]
  }
);

export default SubSkillCoverage;
