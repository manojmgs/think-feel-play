/**
 * Sequelize Models - Index
 * Exports all models and their associations
 */

import { sequelize } from '../config/database';
import User from './User';
import Profile from './Profile';
import GameSession from './GameSession';
import QuestionHistory from './QuestionHistory';
import TeacherStudent from './TeacherStudent';
import Assignment from './Assignment';
import AssignmentSubmission from './AssignmentSubmission';
import CustomQuestion from './CustomQuestion';
import AnalyticsEvent from './AnalyticsEvent';
import Notification from './Notification';
// NEW: Skill-based question system models
import SubSkillCoverage from './SubSkillCoverage';
import TranslationRequest from './TranslationRequest';
import QuestionPrioritySettings from './QuestionPrioritySettings';
import PendingConsent from './PendingConsent';
import ParentPinRecoverySession from './ParentPinRecoverySession';
import ParentPinRecoveryProof from './ParentPinRecoveryProof';
import ParentConsent from './ParentConsent';
import BandProgress from './BandProgress';
import CustomQuestionSet from './CustomQuestionSet';
// Sprint 5
import Subscription from './Subscription';
// Sprint 6
import School from './School';
import SchoolMembership from './SchoolMembership';
// Sprint 7
import Organisation from './Organisation';
// Sprint 8
import AuditLog from './AuditLog';

// ============================================
// ASSOCIATIONS
// ============================================

// User -> Profiles (One parent has many kid profiles)
User.hasMany(Profile, { foreignKey: 'user_id', as: 'profiles' });
Profile.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Profile -> BandProgress (one-to-one)
Profile.hasOne(BandProgress, { foreignKey: 'profile_id', as: 'bandProgress' });
BandProgress.belongsTo(Profile, { foreignKey: 'profile_id', as: 'profile' });

// Profile -> GameSessions
Profile.hasMany(GameSession, { foreignKey: 'profile_id', as: 'gameSessions' });
GameSession.belongsTo(Profile, { foreignKey: 'profile_id', as: 'profile' });

// Profile -> QuestionHistory
Profile.hasMany(QuestionHistory, { foreignKey: 'profile_id', as: 'questionHistory' });
QuestionHistory.belongsTo(Profile, { foreignKey: 'profile_id', as: 'profile' });

// Teacher-Student relationship (Many-to-Many through TeacherStudent)
User.hasMany(TeacherStudent, { foreignKey: 'teacher_user_id', as: 'teacherRelations' });
Profile.hasMany(TeacherStudent, { foreignKey: 'student_profile_id', as: 'studentRelations' });
TeacherStudent.belongsTo(User, { foreignKey: 'teacher_user_id', as: 'teacher' });
TeacherStudent.belongsTo(Profile, { foreignKey: 'student_profile_id', as: 'student' });

// User (Teacher) -> Assignments
User.hasMany(Assignment, { foreignKey: 'teacher_user_id', as: 'assignments' });
Assignment.belongsTo(User, { foreignKey: 'teacher_user_id', as: 'teacher' });

// Assignment -> AssignmentSubmissions
Assignment.hasMany(AssignmentSubmission, { foreignKey: 'assignment_id', as: 'submissions' });
AssignmentSubmission.belongsTo(Assignment, { foreignKey: 'assignment_id', as: 'assignment' });

// Profile -> AssignmentSubmissions
Profile.hasMany(AssignmentSubmission, { foreignKey: 'profile_id', as: 'submissions' });
AssignmentSubmission.belongsTo(Profile, { foreignKey: 'profile_id', as: 'profile' });

// GameSession -> AssignmentSubmission (optional)
GameSession.hasOne(AssignmentSubmission, { foreignKey: 'session_id', as: 'submission' });
AssignmentSubmission.belongsTo(GameSession, { foreignKey: 'session_id', as: 'session' });

// User -> CustomQuestions
User.hasMany(CustomQuestion, { foreignKey: 'creator_user_id', as: 'customQuestions' });
CustomQuestion.belongsTo(User, { foreignKey: 'creator_user_id', as: 'creator' });

// User -> CustomQuestionSets
User.hasMany(CustomQuestionSet, { foreignKey: 'creator_user_id', as: 'customQuestionSets' });
CustomQuestionSet.belongsTo(User, { foreignKey: 'creator_user_id', as: 'creator' });

// User -> AnalyticsEvents
User.hasMany(AnalyticsEvent, { foreignKey: 'user_id', as: 'analyticsEvents' });
AnalyticsEvent.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Profile -> AnalyticsEvents
Profile.hasMany(AnalyticsEvent, { foreignKey: 'profile_id', as: 'analyticsEvents' });
AnalyticsEvent.belongsTo(Profile, { foreignKey: 'profile_id', as: 'profile' });

// User -> Notifications
User.hasMany(Notification, { foreignKey: 'user_id', as: 'notifications' });
Notification.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// NEW: Profile -> SubSkillCoverage
Profile.hasMany(SubSkillCoverage, { foreignKey: 'profile_id', as: 'subSkillCoverage' });
SubSkillCoverage.belongsTo(Profile, { foreignKey: 'profile_id', as: 'profile' });

// NEW: User -> TranslationRequests
User.hasMany(TranslationRequest, { foreignKey: 'requested_by', as: 'translationRequests' });
TranslationRequest.belongsTo(User, { foreignKey: 'requested_by', as: 'requester' });

// NEW: User -> QuestionPrioritySettings
User.hasMany(QuestionPrioritySettings, { foreignKey: 'owner_id', as: 'prioritySettings' });
QuestionPrioritySettings.belongsTo(User, { foreignKey: 'owner_id', as: 'owner' });

// User → Subscription (one-to-one)
User.hasOne(Subscription, { foreignKey: 'user_id', as: 'subscription' });
Subscription.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// User (SchoolAdmin) → School (one-to-many — admin may own multiple schools in org scenario)
User.hasMany(School, { foreignKey: 'admin_user_id', as: 'schools' });
School.belongsTo(User, { foreignKey: 'admin_user_id', as: 'admin' });

// School → SchoolMembership (teachers)
School.hasMany(SchoolMembership, { foreignKey: 'school_id', as: 'memberships' });
SchoolMembership.belongsTo(School, { foreignKey: 'school_id', as: 'school' });

// User (Teacher) → SchoolMembership
User.hasMany(SchoolMembership, { foreignKey: 'teacher_user_id', as: 'schoolMemberships' });
SchoolMembership.belongsTo(User, { foreignKey: 'teacher_user_id', as: 'teacher' });

// Sprint 7 — Organisation associations
User.hasMany(Organisation, { foreignKey: 'admin_user_id', as: 'organisations' });
Organisation.belongsTo(User, { foreignKey: 'admin_user_id', as: 'orgAdmin' });

// School belongs to Organisation (optional — schools without org are independent)
School.belongsTo(Organisation, { foreignKey: 'org_id', as: 'organisation', constraints: false });
Organisation.hasMany(School, { foreignKey: 'org_id', as: 'schools', constraints: false });

// Pending consents (FTUE)
// No associations currently; used by parent routes
// ============================================
// EXPORTS
// ============================================

export {
  sequelize,
  User,
  Profile,
  GameSession,
  QuestionHistory,
  TeacherStudent,
  Assignment,
  AssignmentSubmission,
  CustomQuestion,
  AnalyticsEvent,
  Notification,
  // NEW: Skill-based question system models
  SubSkillCoverage,
  TranslationRequest,
  QuestionPrioritySettings,
  PendingConsent,
  ParentPinRecoverySession,
  ParentPinRecoveryProof,
  ParentConsent,
  BandProgress,
  CustomQuestionSet,
  // Sprint 5
  Subscription,
  // Sprint 6
  School,
  SchoolMembership,
  // Sprint 7
  Organisation,
  // Sprint 8
  AuditLog,
};

export { default as ParentSecurityQuestion } from './ParentSecurityQuestion';

export default {
  sequelize,
  User,
  Profile,
  GameSession,
  QuestionHistory,
  TeacherStudent,
  Assignment,
  AssignmentSubmission,
  CustomQuestion,
  AnalyticsEvent,
  Notification,
  // NEW: Skill-based question system models
  SubSkillCoverage,
  TranslationRequest,
  QuestionPrioritySettings,
  PendingConsent,
  ParentPinRecoverySession,
  ParentPinRecoveryProof,
  ParentConsent,
  BandProgress,
  CustomQuestionSet,
  // Sprint 5
  Subscription,
  // Sprint 6
  School,
  SchoolMembership,
  // Sprint 7
  Organisation,
  // Sprint 8
  AuditLog,
};
