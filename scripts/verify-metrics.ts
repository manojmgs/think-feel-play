import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

async function main() {
  const root = process.cwd();
  const teacherId = 'teacher-001';

  const unifiedModule = await import(pathToFileURL(path.join(root, 'src', 'services', 'unifiedMetricsService.ts')).href);
  const realistic = await import(pathToFileURL(path.join(root, 'src', 'services', 'realisticMockData.ts')).href);
  const mockConverter = await import(pathToFileURL(path.join(root, 'src', 'services', 'mockDataConverter.ts')).href);
  const ruleEngine = await import(pathToFileURL(path.join(root, 'src', 'services', 'ruleEngine', 'index.ts')).href);

  const { getAllUnifiedStudents, generateStudentReport } = unifiedModule;
  const { MOCK_STUDENTS } = realistic;
  const { generateGameResultsFromStudent } = mockConverter;
  const RuleEngine = ruleEngine.RuleEngine;

  const unified = getAllUnifiedStudents(teacherId);
  const rows: string[] = [];
  rows.push('studentId,name,unified_overall,report_overall,env_classroom_overall,env_home_overall,notes');

  for (const u of unified) {
    const report = generateStudentReport(u.id, teacherId, '30');
    const studentRaw = MOCK_STUDENTS.find((s: any) => s.id === u.id)!;
    const gameResults = generateGameResultsFromStudent(studentRaw);
    const env = RuleEngine.calculateEnvironmentMetrics(u.id, gameResults);
    const reportOverall = report ? report.breakdown?.statusDetermination.score : '';
    const envClassroom = env.classroom ? Math.round(env.classroom.overallScore) : '';
    const envHome = env.home ? Math.round(env.home.overallScore) : '';

    const notes: string[] = [];
    if (u.overall !== Number(reportOverall)) notes.push('overall-mismatch');
    if (envClassroom && Math.abs(envClassroom - u.overall) > 10) notes.push('classroom-diff>10');
    if (envHome && Math.abs((envHome as number) - u.overall) > 10) notes.push('home-diff>10');

    rows.push(`${u.id},"${u.name}",${u.overall},${reportOverall},${envClassroom},${envHome},"${notes.join(';')}"`);
  }

  const out = rows.join('\n');
  const outPath = path.join(process.cwd(), 'verification_report.csv');
  fs.writeFileSync(outPath, out, 'utf8');
  console.log('Verification completed. Report at', outPath);
}

main().catch(err => { console.error(err); process.exit(1); });
