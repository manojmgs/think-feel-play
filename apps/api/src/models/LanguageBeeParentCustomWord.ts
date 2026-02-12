import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface LanguageBeeParentCustomWordAttributes {
  id: number;
  parent_user_id: number;
  profile_id: number | null;
  word_id: string;
  term: string;
  definition: string;
  category: string;
  example_sentence?: string | null;
  image_url?: string | null;
  audio_url?: string | null;
  priority: number;
  age_group: '3-5' | '5-7' | '8-10' | '11-13' | '14-17';
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

type Creation = Optional<LanguageBeeParentCustomWordAttributes, 'id' | 'profile_id' | 'example_sentence' | 'image_url' | 'audio_url' | 'created_at' | 'updated_at'>;

export class LanguageBeeParentCustomWord
  extends Model<LanguageBeeParentCustomWordAttributes, Creation>
  implements LanguageBeeParentCustomWordAttributes {
  declare id: number;
  declare parent_user_id: number;
  declare profile_id: number | null;
  declare word_id: string;
  declare term: string;
  declare definition: string;
  declare category: string;
  declare example_sentence?: string | null;
  declare image_url?: string | null;
  declare audio_url?: string | null;
  declare priority: number;
  declare age_group: '3-5' | '5-7' | '8-10' | '11-13' | '14-17';
  declare is_active: boolean;
  declare created_at: Date;
  declare updated_at: Date;
}

LanguageBeeParentCustomWord.init(
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    parent_user_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    profile_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    word_id: { type: DataTypes.STRING(64), allowNull: false },
    term: { type: DataTypes.STRING(100), allowNull: false },
    definition: { type: DataTypes.TEXT, allowNull: false },
    category: { type: DataTypes.STRING(50), allowNull: false },
    example_sentence: { type: DataTypes.TEXT, allowNull: true },
    image_url: { type: DataTypes.TEXT, allowNull: true },
    audio_url: { type: DataTypes.TEXT, allowNull: true },
    priority: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    age_group: { type: DataTypes.ENUM('3-5', '5-7', '8-10', '11-13', '14-17'), allowNull: false },
    is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    tableName: 'languagebee_parent_custom_words',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    underscored: true,
    indexes: [
      { fields: ['parent_user_id', 'is_active'], name: 'idx_languagebee_parent_words_parent' },
      { fields: ['profile_id', 'is_active'], name: 'idx_languagebee_parent_words_profile' },
      { fields: ['priority'], name: 'idx_languagebee_parent_words_priority' },
    ],
  }
);

export default LanguageBeeParentCustomWord;
