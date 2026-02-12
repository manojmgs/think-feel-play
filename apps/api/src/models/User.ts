/**
 * User Model
 */

import { DataTypes, Model, InferAttributes, InferCreationAttributes, CreationOptional } from 'sequelize';
import { sequelize } from '../config/database';

class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
  declare id: CreationOptional<number>;
  declare firebase_uid: CreationOptional<string | null>;
  declare email: CreationOptional<string | null>;
  declare phone: CreationOptional<string | null>;
  // Normalized fields for lookup (lowercased, trimmed / E.164-lite phone)
  declare normalized_email: CreationOptional<string | null>;
  declare normalized_phone: CreationOptional<string | null>;
  declare display_name: CreationOptional<string | null>;
  declare age: CreationOptional<number | null>;
  declare role: CreationOptional<'parent' | 'teacher' | 'admin' | 'guest'>;
  declare avatar: CreationOptional<string>;
  declare language: CreationOptional<string>;
  declare fcm_token: CreationOptional<string | null>;
  declare is_active: CreationOptional<boolean>;
  declare readonly created_at: CreationOptional<Date>;
  declare readonly updated_at: CreationOptional<Date>;
  declare parent_pin: CreationOptional<string | null>;
  declare parent_pin_hash: CreationOptional<string | null>;
  declare parent_pin_kdf: CreationOptional<string | null>;
  declare parent_pin_set_at: CreationOptional<Date | null>;
}

User.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    firebase_uid: {
      type: DataTypes.STRING(128),
      allowNull: true,
      unique: true,
      comment: 'Firebase auth uid (nullable for pre-linked accounts)'
    },
    age: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: {
        min: 18,
        max: 100
      }
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: true,
      unique: true,
      validate: {
        isEmail: true
      }
    },
    // Normalized email for lookups (lowercased + trimmed)
    normalized_email: {
      type: DataTypes.STRING(255),
      allowNull: true,
      comment: 'Lowercased normalized email for role-scoped lookup'
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    // Normalized phone for lookups (E.164-lite cleaned)
    normalized_phone: {
      type: DataTypes.STRING(20),
      allowNull: true,
      comment: 'E.164 cleaned phone for role-scoped lookup'
    },
    display_name: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    role: {
      type: DataTypes.ENUM('parent', 'teacher', 'admin', 'guest'),
      allowNull: false,
      defaultValue: 'parent'
    },
    avatar: {
      type: DataTypes.STRING(10),
      allowNull: false,
      defaultValue: '👶'
    },
    language: {
      type: DataTypes.STRING(5),
      allowNull: false,
      defaultValue: 'en'
    },
    fcm_token: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    parent_pin: {
      type: DataTypes.STRING(4),
      allowNull: true,
      comment: 'LEGACY: Parent PIN (4 digits). Deprecated; server stores only parent_pin_kdf.'
    },
    parent_pin_hash: {
      type: DataTypes.STRING(64),
      allowNull: true,
      comment: 'LEGACY: SHA-256 hash of parent PIN. Deprecated; server uses parent_pin_kdf.'
    },
    parent_pin_kdf: {
      type: DataTypes.STRING(255),
      allowNull: true,
      comment: 'bcrypt hash (KDF) of parent PIN + optional pepper'
    },
    parent_pin_set_at: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: 'Timestamp when parent PIN was set/updated'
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
    tableName: 'users',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  }
);

export default User;
