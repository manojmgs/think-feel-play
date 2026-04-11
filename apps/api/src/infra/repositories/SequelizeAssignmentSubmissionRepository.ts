/**
 * Adapter: Sequelize Assignment Submission Repository
 *
 * Phase 5, Step 5.2 — Assignments bounded context.
 */

import type {
  IAssignmentSubmissionRepository,
  SubmissionEntity,
  SubmissionWithAssignment,
  CreateSubmissionDTO,
  UpdateSubmissionDTO,
} from '@pequemente/shared/repositories/IAssignmentSubmissionRepository';

import AssignmentSubmission from '../../models/AssignmentSubmission';
import Assignment from '../../models/Assignment';
import Profile from '../../models/Profile';
import User from '../../models/User';
import { Op } from 'sequelize';

function toEntity(model: AssignmentSubmission): SubmissionEntity {
  return {
    id: model.id,
    assignmentId: model.assignment_id,
    profileId: model.profile_id,
    sessionId: model.session_id ?? null,
    status: model.status,
    score: model.score ?? 0,
    feedback: model.feedback ?? null,
    startedAt: model.started_at ?? null,
    submittedAt: model.submitted_at ?? null,
    gradedAt: model.graded_at ?? null,
  };
}

export class SequelizeAssignmentSubmissionRepository implements IAssignmentSubmissionRepository {
  async findByAssignmentAndProfile(assignmentId: number, profileId: number): Promise<SubmissionEntity | null> {
    const s = await AssignmentSubmission.findOne({
      where: { assignment_id: assignmentId, profile_id: profileId },
    });
    return s ? toEntity(s) : null;
  }

  async findByProfileIds(profileIds: number[]): Promise<SubmissionWithAssignment[]> {
    if (profileIds.length === 0) return [];

    const subs = await AssignmentSubmission.findAll({
      where: { profile_id: { [Op.in]: profileIds } },
      include: [
        {
          model: Assignment,
          as: 'assignment',
          include: [{ model: User, as: 'teacher', attributes: ['id', 'display_name'] }],
        },
        {
          model: Profile,
          as: 'profile',
          attributes: ['id', 'name', 'avatar'],
        },
      ],
    });

    return subs.map((s) => {
      const assignment = s.get('assignment') as Assignment | undefined;
      const teacher = assignment ? (assignment.get('teacher') as User | undefined) : undefined;
      const profile = s.get('profile') as Profile | undefined;

      return {
        ...toEntity(s),
        assignment: {
          id: assignment?.id ?? 0,
          title: assignment?.title ?? '',
          gameType: assignment?.game_type ?? '',
          difficulty: assignment?.difficulty ?? '',
          dueDate: assignment?.due_date ?? null,
          teacherName: teacher?.display_name ?? null,
        },
        profileName: profile?.name ?? '',
        profileAvatar: profile?.avatar ?? null,
      };
    });
  }

  async create(data: CreateSubmissionDTO): Promise<SubmissionEntity> {
    const s = await AssignmentSubmission.create({
      assignment_id: data.assignmentId,
      profile_id: data.profileId,
    });
    return toEntity(s);
  }

  async createBatch(records: CreateSubmissionDTO[]): Promise<SubmissionEntity[]> {
    const created = await Promise.all(
      records.map((r) =>
        AssignmentSubmission.create({
          assignment_id: r.assignmentId,
          profile_id: r.profileId,
        }),
      ),
    );
    return created.map(toEntity);
  }

  async update(id: number, data: UpdateSubmissionDTO): Promise<SubmissionEntity> {
    const s = await AssignmentSubmission.findByPk(id);
    if (!s) throw new Error(`AssignmentSubmission ${id} not found`);

    if (data.sessionId !== undefined) s.session_id = data.sessionId;
    if (data.score !== undefined) s.score = data.score;
    if (data.feedback !== undefined) s.feedback = data.feedback;
    if (data.status !== undefined) s.status = data.status;
    if (data.submittedAt !== undefined) s.submitted_at = data.submittedAt;
    if (data.gradedAt !== undefined) s.graded_at = data.gradedAt;

    await s.save();
    return toEntity(s);
  }
}

