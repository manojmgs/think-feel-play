/**
 * AnalyticsEvent Model
 */

import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface AnalyticsEventAttributes {
  id: number;
  user_id?: number;
  profile_id?: number;
  event_type: string;
  event_category?: string;
  details?: Record<string, unknown>;
  device_type?: string;
  browser?: string;
  os?: string;
  ip_address?: string;
  created_at: Date;
}

interface AnalyticsEventCreationAttributes extends Optional<AnalyticsEventAttributes, 'id' | 'user_id' | 'profile_id' | 'event_category' | 'details' | 'device_type' | 'browser' | 'os' | 'ip_address' | 'created_at'> {}

class AnalyticsEvent extends Model<AnalyticsEventAttributes, AnalyticsEventCreationAttributes> implements AnalyticsEventAttributes {
  public id!: number;
  public user_id?: number;
  public profile_id?: number;
  public event_type!: string;
  public event_category?: string;
  public details?: Record<string, unknown>;
  public device_type?: string;
  public browser?: string;
  public os?: string;
  public ip_address?: string;
  public created_at!: Date;
}

AnalyticsEvent.init(
  {
    id: {
      type: DataTypes.BIGINT,
      autoIncrement: true,
      primaryKey: true
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: 'users', key: 'id' }
    },
    profile_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: 'profiles', key: 'id' }
    },
    event_type: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    event_category: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    details: {
      type: DataTypes.JSON,
      allowNull: true
    },
    device_type: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    browser: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    os: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    ip_address: {
      type: DataTypes.STRING(45),
      allowNull: true
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  },
  {
    sequelize,
    tableName: 'analytics_events',
    timestamps: false
  }
);

export default AnalyticsEvent;
