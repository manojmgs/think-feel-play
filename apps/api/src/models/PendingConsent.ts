import { DataTypes, Model, InferAttributes, InferCreationAttributes, CreationOptional } from 'sequelize';
import { sequelize } from '../config/database';

class PendingConsent extends Model<InferAttributes<PendingConsent>, InferCreationAttributes<PendingConsent>> {
  declare id: CreationOptional<number>;
  declare normalized_email: CreationOptional<string | null>;
  declare contact_phone: CreationOptional<string | null>;
  declare consent_json: CreationOptional<Record<string, unknown> | null>;
  declare accepted_at: CreationOptional<Date | null>;
  declare expires_at: CreationOptional<Date | null>;
  declare firebase_uid: CreationOptional<string | null>;
  declare consumed: CreationOptional<boolean>;
  declare consumed_at: CreationOptional<Date | null>;
  declare consumed_by_user_id: CreationOptional<number | null>;
  declare readonly created_at: CreationOptional<Date>;
  declare readonly updated_at: CreationOptional<Date>;
}

PendingConsent.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    normalized_email: {
      type: DataTypes.STRING(255),
      allowNull: true,
      comment: 'Lowercased normalized email for lookup'
    },
    contact_phone: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    consent_json: {
      type: DataTypes.JSON,
      allowNull: true
    },
    accepted_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    expires_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    firebase_uid: {
      type: DataTypes.STRING(128),
      allowNull: true
    },
    consumed: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    consumed_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    consumed_by_user_id: {
      type: DataTypes.INTEGER,
      allowNull: true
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
    tableName: 'pending_consents',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  }
);

export default PendingConsent;
