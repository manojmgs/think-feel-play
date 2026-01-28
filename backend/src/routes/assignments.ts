/**
 * Assignments Routes - Teacher assignments
 */

import { Router, Request, Response } from 'express';
import { Assignment, AssignmentSubmission, User, Profile, TeacherStudent } from '../models';
import { asyncHandler, ApiError } from '../middleware/errorHandler';
import { requireRole } from '../middleware/authMiddleware';
import { Op } from 'sequelize';

const router = Router();

/**
 * GET /api/v1/assignments - Get assignments
 * Teachers: Get their created assignments
 * Parents: Get assignments for their kids
 */
router.get('/', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw ApiError.unauthorized();
  }

  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user) {
    throw ApiError.notFound('User');
  }

  let assignments;

  if (user.role === 'teacher') {
    // Teachers see their created assignments
    assignments = await Assignment.findAll({
      where: { teacher_user_id: user.id },
      order: [['assigned_at', 'DESC']],
      include: [
        { model: AssignmentSubmission, as: 'submissions', include: [{ model: Profile, as: 'profile', attributes: ['id', 'name', 'avatar'] }] }
      ]
    });
  } else {
    // Parents see assignments for their kids
    const profiles = await Profile.findAll({
      where: { user_id: user.id },
      attributes: ['id']
    });
    const profileIds = profiles.map(p => p.id);

    const submissions = await AssignmentSubmission.findAll({
      where: { profile_id: { [Op.in]: profileIds } },
      include: [
        { model: Assignment, as: 'assignment', include: [{ model: User, as: 'teacher', attributes: ['id', 'display_name'] }] },
        { model: Profile, as: 'profile', attributes: ['id', 'name', 'avatar'] }
      ]
    });

    assignments = submissions.map(s => {
      const assignmentIncluded = s.get('assignment');
      // If Sequelize returned a Model instance, convert to plain object
      const assignmentObj = (assignmentIncluded && typeof (assignmentIncluded as any).toJSON === 'function')
        ? (assignmentIncluded as any).toJSON()
        : (assignmentIncluded as any) || {};

      return {
        ...assignmentObj,
        submission: {
          id: s.id,
          status: s.status,
          score: s.score,
          submitted_at: s.submitted_at
        },
        profile: s.get('profile')
      } as any;
    });
  }

  res.json(assignments);
}));

/**
 * POST /api/v1/assignments - Create assignment (teacher only)
 */
router.post('/', requireRole('teacher', 'admin'), asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw ApiError.unauthorized();
  }

  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user) {
    throw ApiError.notFound('User');
  }

  const { title, description, target_type, target_profiles, target_age_group, game_type, difficulty, question_ids, min_questions, due_date } = req.body;

  if (!title || !game_type || !difficulty) {
    throw ApiError.badRequest('title, game_type, and difficulty are required');
  }

  const assignment = await Assignment.create({
    teacher_user_id: user.id,
    title,
    description,
    target_type: target_type || 'profile',
    target_profiles,
    target_age_group,
    game_type,
    difficulty,
    question_ids,
    min_questions: min_questions || 5,
    due_date: due_date ? new Date(due_date) : undefined
  });

  // Create submissions for target profiles
  if (target_profiles && Array.isArray(target_profiles)) {
    await Promise.all(target_profiles.map(profileId =>
      AssignmentSubmission.create({
        assignment_id: assignment.id,
        profile_id: profileId
      })
    ));
  } else if (target_type === 'age_group' && target_age_group) {
    // Find all students in this age group
    const students = await TeacherStudent.findAll({
      where: { teacher_user_id: user.id, status: 'active' },
      include: [{ model: Profile, as: 'student', where: { age_group: target_age_group } }]
    });

    await Promise.all(students.map(s =>
      AssignmentSubmission.create({
        assignment_id: assignment.id,
        profile_id: s.student_profile_id
      })
    ));
  }

  res.status(201).json(assignment);
}));

/**
 * PUT /api/v1/assignments/:id - Update assignment
 */
router.put('/:id', requireRole('teacher', 'admin'), asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw ApiError.unauthorized();
  }

  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user) {
    throw ApiError.notFound('User');
  }

  const assignment = await Assignment.findOne({
    where: { id: req.params.id, teacher_user_id: user.id }
  });

  if (!assignment) {
    throw ApiError.notFound('Assignment');
  }

  const { title, description, due_date, status } = req.body;

  const updates: Partial<Assignment> = {};
  if (title) updates.title = title;
  if (description !== undefined) updates.description = description;
  if (due_date) updates.due_date = new Date(due_date);
  if (status) updates.status = status;

  await assignment.update(updates);

  res.json(assignment);
}));

/**
 * POST /api/v1/assignments/:id/submit - Submit assignment (kid)
 */
router.post('/:id/submit', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw ApiError.unauthorized();
  }

  const { profile_id, session_id, score } = req.body;

  if (!profile_id) {
    throw ApiError.badRequest('profile_id is required');
  }

  const submission = await AssignmentSubmission.findOne({
    where: { assignment_id: req.params.id, profile_id }
  });

  if (!submission) {
    throw ApiError.notFound('Assignment submission');
  }

  await submission.update({
    session_id,
    score: score || 0,
    status: 'submitted',
    submitted_at: new Date()
  });

  res.json(submission);
}));

/**
 * POST /api/v1/assignments/:id/grade - Grade submission (teacher)
 */
router.post('/:id/grade', requireRole('teacher', 'admin'), asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw ApiError.unauthorized();
  }

  const { profile_id, score, feedback } = req.body;

  if (!profile_id || score === undefined) {
    throw ApiError.badRequest('profile_id and score are required');
  }

  const submission = await AssignmentSubmission.findOne({
    where: { assignment_id: req.params.id, profile_id }
  });

  if (!submission) {
    throw ApiError.notFound('Assignment submission');
  }

  await submission.update({
    score,
    feedback,
    status: 'graded',
    graded_at: new Date()
  });

  res.json(submission);
}));

/**
 * DELETE /api/v1/assignments/:id - Delete assignment
 */
router.delete('/:id', requireRole('teacher', 'admin'), asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw ApiError.unauthorized();
  }

  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user) {
    throw ApiError.notFound('User');
  }

  const assignment = await Assignment.findOne({
    where: { id: req.params.id, teacher_user_id: user.id }
  });

  if (!assignment) {
    throw ApiError.notFound('Assignment');
  }

  // Archive instead of hard delete
  await assignment.update({ status: 'archived' });

  res.json({ success: true, message: 'Assignment archived' });
}));

export default router;
