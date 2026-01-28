/**
 * Profile Model - Kid profiles under a parent
 */

import { DataTypes, Model, InferAttributes, InferCreationAttributes, CreationOptional } from 'sequelize';
import { sequelize } from '../config/database';

interface ParentalControls {
  dailyTimeLimit: number;
  contentFilters: string[];
  voiceEnabled: boolean;
}

class Profile extends Model<InferAttributes<Profile>, InferCreationAttributes<Profile>> {
  declare id: CreationOptional<number>;
  declare user_id: number;
  declare name: string;
  declare avatar: CreationOptional<string>;
  declare age: number;
  declare age_group: '3-5' | '5-7' | '8-10' | '11-13' | '14-17';
  declare language: CreationOptional<string>;
  declare parental_controls: CreationOptional<ParentalControls | null>;
  declare allowed_categories: CreationOptional<string[] | null>;
  declare current_difficulty: CreationOptional<'easy' | 'medium' | 'hard' | 'expert'>;
  declare total_play_time_minutes: CreationOptional<number>;
  declare games_completed: CreationOptional<number>;
  declare total_score: CreationOptional<number>;
  declare is_active: CreationOptional<boolean>;
  declare readonly created_at: CreationOptional<Date>;
  declare readonly updated_at: CreationOptional<Date>;
}

Profile.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    avatar: {
      type: DataTypes.STRING(10),
      allowNull: false,
      defaultValue: '🦁'
    },
    age: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 3,
        max: 17
      }
    },
    age_group: {
      type: DataTypes.ENUM('3-5', '5-7', '8-10', '11-13', '14-17'),
      allowNull: false
    },
    language: {
      type: DataTypes.STRING(5),
      allowNull: false,
      defaultValue: 'en'
    },
    parental_controls: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: {
        dailyTimeLimit: 60,
        contentFilters: [],
        voiceEnabled: true
      }
    },
    allowed_categories: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: ['think-feel', 'logic-detectives', 'language-games']
    },
    current_difficulty: {
      type: DataTypes.ENUM('easy', 'medium', 'hard', 'expert'),
      allowNull: false,
      defaultValue: 'easy'
    },
    total_play_time_minutes: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    games_completed: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    total_score: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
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
    tableName: 'profiles',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  }
);

export default Profile;
