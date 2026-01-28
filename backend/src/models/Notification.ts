/**
 * Notification Model
 */

import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface NotificationAttributes {
  id: number;
  user_id: number;
  title: string;
  body?: string;
  notification_type: 'assignment' | 'milestone' | 'reminder' | 'alert' | 'system';
  data?: Record<string, unknown>;
  is_read: boolean;
  is_sent: boolean;
  sent_at?: Date;
  read_at?: Date;
  created_at: Date;
}

interface NotificationCreationAttributes extends Optional<NotificationAttributes, 'id' | 'body' | 'data' | 'is_read' | 'is_sent' | 'sent_at' | 'read_at' | 'created_at'> {}

class Notification extends Model<NotificationAttributes, NotificationCreationAttributes> implements NotificationAttributes {
  public id!: number;
  public user_id!: number;
  public title!: string;
  public body?: string;
  public notification_type!: 'assignment' | 'milestone' | 'reminder' | 'alert' | 'system';
  public data?: Record<string, unknown>;
  public is_read!: boolean;
  public is_sent!: boolean;
  public sent_at?: Date;
  public read_at?: Date;
  public created_at!: Date;
}

Notification.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'users', key: 'id' }
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false
    },
    body: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    notification_type: {
      type: DataTypes.ENUM('assignment', 'milestone', 'reminder', 'alert', 'system'),
      allowNull: false
    },
    data: {
      type: DataTypes.JSON,
      allowNull: true
    },
    is_read: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    is_sent: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    sent_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    read_at: {
      type: DataTypes.DATE,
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
    tableName: 'notifications',
    timestamps: false
  }
);

export default Notification;
