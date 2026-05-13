/**
 * AuditLog Model — Sprint 8
 *
 * Every SystemAdmin and OrgAdmin action is recorded here.
 * Impersonation events are recorded with impersonator_uid + subject_uid.
 * Records are append-only; never mutate or delete audit rows.
 */

import {
  DataTypes,
  Model,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
} from 'sequelize';
import { sequelize } from '../config/database';

class AuditLog extends Model<InferAttributes<AuditLog>, InferCreationAttributes<AuditLog>> {
  declare id: CreationOptional<number>;
  /** Firebase UID of the actor performing the action */
  declare actor_uid: string;
  /** Firebase UID of the user being acted upon (null for non-impersonation actions) */
  declare subject_uid: CreationOptional<string | null>;
  /**
   * Action constant — e.g.:
   *   IMPERSONATE_START | IMPERSONATE_END
   *   USER_SUSPEND | USER_REACTIVATE | USER_DELETE
   *   SCHOOL_SUSPEND | SCHOOL_REACTIVATE
   *   ORG_CREATE | ORG_SUSPEND
   *   FEATURE_FLAG_UPDATE | QUESTION_BANK_UPDATE
   */
  declare action: string;
  /** Serialised JSON payload of changed fields or context */
  declare payload: CreationOptional<object | null>;
  /** IP address of the actor (for forensics) */
  declare ip_address: CreationOptional<string | null>;
  readonly created_at!: CreationOptional<Date>;
}

AuditLog.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    actor_uid: {
      type: DataTypes.STRING(128),
      allowNull: false,
      comment: 'Firebase UID of the actor',
    },
    subject_uid: {
      type: DataTypes.STRING(128),
      allowNull: true,
      comment: 'Firebase UID of the subject (target user)',
    },
    action: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    payload: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    ip_address: {
      type: DataTypes.STRING(45),
      allowNull: true,
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'audit_logs',
    timestamps: false, // managed manually via created_at
    underscored: true,
  },
);

export default AuditLog;

