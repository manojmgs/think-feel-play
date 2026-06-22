/**
 * Reports Panel
 *
 * Export student reports in various formats:
 * - PDF reports using jsPDF
 * - CSV data export
 * - Individual student reports
 * - Class summary reports
 */

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Download, FileText, FileSpreadsheet, Users,
  User, Calendar, Loader2, CheckCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RuleEngine, ChildMetrics, GameResult, TIME_RANGES } from '@/services/ruleEngine';
import { MOCK_STUDENTS } from '@/services/realisticMockData';
import { convertAllStudents, type StudentDataWithResults } from '@/services/mockDataConverter';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface ReportsPanelProps {
  teacherId: string;
  teacherName: string;
  className: string;
  institutionName: string;
}

// Convert realistic mock students to StudentData format
const REALISTIC_STUDENTS = convertAllStudents(MOCK_STUDENTS);

export function ReportsPanel({
  teacherId,
  teacherName,
  className,
  institutionName,
}: ReportsPanelProps) {
  const [reportType, setReportType] = useState<'class' | 'individual'>('class');
  const [selectedStudent, setSelectedStudent] = useState<string>('');
  const [timeRange, setTimeRange] = useState<'7' | '30' | '90'>('30');
  const [isGenerating, setIsGenerating] = useState(false);
  const [lastExport, setLastExport] = useState<{ type: string; time: Date } | null>(null);

  // Report sections to include
  const [sections, setSections] = useState({
    overview: true,
    cognitive: true,
    eq: true,
    behavioral: true,
    trends: true,
    recommendations: false,
  });

  const students = REALISTIC_STUDENTS;

  const getDateRange = () => {
    switch (timeRange) {
      case '7': return TIME_RANGES.LAST_7_DAYS();
      case '30': return TIME_RANGES.LAST_30_DAYS();
      case '90': return TIME_RANGES.LAST_90_DAYS();
    }
  };

  const generateClassPDF = async () => {
    setIsGenerating(true);

    try {
      const doc = new jsPDF();
      const dateRange = getDateRange();

      // Calculate metrics for all students
      const studentMetrics = students.map(s => ({
        ...s,
        metrics: RuleEngine.calculateChildMetrics(
          s.id,
          s.gameResults.map(r => ({ ...r, childId: s.id })),
          dateRange
        ),
      }));

      // Header
      doc.setFontSize(20);
      doc.setTextColor(60, 60, 60);
      doc.text('pequeMente Class Report', 20, 20);

      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Institution: ${institutionName}`, 20, 30);
      doc.text(`Class: ${className}`, 20, 36);
      doc.text(`Teacher: ${teacherName}`, 20, 42);
      doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 48);
      doc.text(`Period: Last ${timeRange} days`, 20, 54);

      let yPos = 65;

      // Class Overview
      if (sections.overview) {
        doc.setFontSize(14);
        doc.setTextColor(60, 60, 60);
        doc.text('Class Overview', 20, yPos);
        yPos += 8;

        const classAnalytics = RuleEngine.calculateClassAnalytics(
          teacherId,
          studentMetrics.map(s => ({ childId: s.id, results: s.gameResults.map(r => ({ ...r, childId: s.id })) })),
          dateRange
        );

        const overviewData = [
          ['Total Students', classAnalytics.totalStudents.toString()],
          ['Active Students (7 days)', classAnalytics.activeStudents.toString()],
          ['Average Cognitive Score', `${classAnalytics.averageScores.cognitive}%`],
          ['Average EQ Score', `${classAnalytics.averageScores.eq}%`],
          ['Average Behavioral Score', `${classAnalytics.averageScores.behavioral}%`],
          ['Average Overall Score', `${classAnalytics.averageScores.overall}%`],
        ];

        autoTable(doc, {
          startY: yPos,
          head: [['Metric', 'Value']],
          body: overviewData,
          theme: 'striped',
          headStyles: { fillColor: [245, 115, 74] },
        });

        yPos = (doc as any).lastAutoTable.finalY + 15;
      }

      // Student Performance Table
      doc.setFontSize(14);
      doc.text('Student Performance', 20, yPos);
      yPos += 8;

      const studentTableData = studentMetrics.map(s => [
        s.name,
        `${s.metrics.cognitive.overall.score}%`,
        `${s.metrics.eq.overall.score}%`,
        `${s.metrics.behavioral.overall.score}%`,
        `${s.metrics.overallScore}%`,
        s.metrics.overallTrend,
      ]);

      autoTable(doc, {
        startY: yPos,
        head: [['Student', 'Cognitive', 'EQ', 'Behavioral', 'Overall', 'Trend']],
        body: studentTableData,
        theme: 'striped',
        headStyles: { fillColor: [245, 115, 74] },
      });

      yPos = (doc as any).lastAutoTable.finalY + 15;

      // Needs Attention Section
      const needsAttention = studentMetrics.filter(s =>
        s.metrics.overallScore < 50 || s.metrics.overallTrend === 'declining'
      );

      if (needsAttention.length > 0) {
        if (yPos > 250) {
          doc.addPage();
          yPos = 20;
        }

        doc.setFontSize(14);
        doc.setTextColor(200, 50, 50);
        doc.text('Students Needing Attention', 20, yPos);
        doc.setTextColor(60, 60, 60);
        yPos += 8;

        const attentionData = needsAttention.map(s => [
          s.name,
          `${s.metrics.overallScore}%`,
          s.metrics.overallTrend,
          s.metrics.overallScore < 50 ? 'Low score' : 'Declining trend',
        ]);

        autoTable(doc, {
          startY: yPos,
          head: [['Student', 'Score', 'Trend', 'Reason']],
          body: attentionData,
          theme: 'striped',
          headStyles: { fillColor: [200, 50, 50] },
        });
      }

      // Save PDF
      doc.save(`pequeMente_Class_Report_${className}_${new Date().toISOString().split('T')[0]}.pdf`);
      setLastExport({ type: 'Class PDF', time: new Date() });
    } finally {
      setIsGenerating(false);
    }
  };

  const generateStudentPDF = async () => {
    if (!selectedStudent) return;

    setIsGenerating(true);

    try {
      const student = students.find(s => s.id === selectedStudent);
      if (!student) return;

      const doc = new jsPDF();
      const dateRange = getDateRange();

      const metrics = RuleEngine.calculateChildMetrics(
        student.id,
        student.gameResults.map(r => ({ ...r, childId: student.id })),
        dateRange
      );

      const insights = RuleEngine.generateInsights(
        student.id,
        metrics,
        student.gameResults.map(r => ({ ...r, childId: student.id }))
      );

      // Header
      doc.setFontSize(20);
      doc.setTextColor(60, 60, 60);
      doc.text(`Student Report: ${student.name}`, 20, 20);

      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Institution: ${institutionName}`, 20, 30);
      doc.text(`Class: ${className}`, 20, 36);
      doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 42);
      doc.text(`Period: Last ${timeRange} days`, 20, 48);

      let yPos = 60;

      // Overall Score
      doc.setFontSize(16);
      doc.setTextColor(60, 60, 60);
      doc.text('Overall Performance', 20, yPos);
      yPos += 10;

      doc.setFontSize(36);
      doc.setTextColor(245, 115, 74);
      doc.text(`${metrics.overallScore}%`, 20, yPos + 10);

      doc.setFontSize(12);
      doc.setTextColor(100, 100, 100);
      doc.text(`Trend: ${metrics.overallTrend}`, 60, yPos + 5);
      yPos += 25;

      // Skills Breakdown
      if (sections.cognitive || sections.eq || sections.behavioral) {
        doc.setFontSize(14);
        doc.setTextColor(60, 60, 60);
        doc.text('Skills Breakdown', 20, yPos);
        yPos += 8;

        const skillsData: string[][] = [];

        if (sections.cognitive) {
          skillsData.push(['Cognitive - Overall', `${metrics.cognitive.overall.score}%`, metrics.cognitive.overall.trend]);
          skillsData.push(['  Logical Reasoning', `${metrics.cognitive.logicalReasoning.score}%`, metrics.cognitive.logicalReasoning.trend]);
          skillsData.push(['  Pattern Recognition', `${metrics.cognitive.patternRecognition.score}%`, metrics.cognitive.patternRecognition.trend]);
          skillsData.push(['  Problem Solving', `${metrics.cognitive.problemSolving.score}%`, metrics.cognitive.problemSolving.trend]);
        }

        if (sections.eq) {
          skillsData.push(['EQ - Overall', `${metrics.eq.overall.score}%`, metrics.eq.overall.trend]);
          skillsData.push(['  Self Awareness', `${metrics.eq.selfAwareness.score}%`, metrics.eq.selfAwareness.trend]);
          skillsData.push(['  Empathy', `${metrics.eq.empathy.score}%`, metrics.eq.empathy.trend]);
          skillsData.push(['  Social Skills', `${metrics.eq.socialSkills.score}%`, metrics.eq.socialSkills.trend]);
        }

        if (sections.behavioral) {
          skillsData.push(['Behavioral - Overall', `${metrics.behavioral.overall.score}%`, metrics.behavioral.overall.trend]);
          skillsData.push(['  Persistence', `${metrics.behavioral.persistence.score}%`, metrics.behavioral.persistence.trend]);
          skillsData.push(['  Focus', `${metrics.behavioral.focus.score}%`, metrics.behavioral.focus.trend]);
        }

        autoTable(doc, {
          startY: yPos,
          head: [['Skill', 'Score', 'Trend']],
          body: skillsData,
          theme: 'striped',
          headStyles: { fillColor: [245, 115, 74] },
        });

        yPos = (doc as any).lastAutoTable.finalY + 15;
      }

      // Insights
      if (sections.recommendations && insights.length > 0) {
        if (yPos > 220) {
          doc.addPage();
          yPos = 20;
        }

        doc.setFontSize(14);
        doc.setTextColor(60, 60, 60);
        doc.text('Insights & Recommendations', 20, yPos);
        yPos += 8;

        const insightsData = insights.slice(0, 5).map(i => [
          i.type.charAt(0).toUpperCase() + i.type.slice(1),
          i.title.replace(/[^\w\s-]/g, ''),
          i.description,
        ]);

        autoTable(doc, {
          startY: yPos,
          head: [['Type', 'Title', 'Details']],
          body: insightsData,
          theme: 'striped',
          headStyles: { fillColor: [245, 115, 74] },
          columnStyles: {
            2: { cellWidth: 80 },
          },
        });
      }

      // Save PDF
      doc.save(`pequeMente_Report_${student.name}_${new Date().toISOString().split('T')[0]}.pdf`);
      setLastExport({ type: `${student.name} PDF`, time: new Date() });
    } finally {
      setIsGenerating(false);
    }
  };

  const exportCSV = () => {
    setIsGenerating(true);

    try {
      const dateRange = getDateRange();

      const studentMetrics = students.map(s => ({
        ...s,
        metrics: RuleEngine.calculateChildMetrics(
          s.id,
          s.gameResults.map(r => ({ ...r, childId: s.id })),
          dateRange
        ),
      }));

      const headers = [
        'Student Name',
        'Overall Score',
        'Overall Trend',
        'Cognitive Score',
        'EQ Score',
        'Behavioral Score',
        'Logical Reasoning',
        'Pattern Recognition',
        'Problem Solving',
        'Empathy',
        'Self Awareness',
        'Persistence',
        'Focus',
      ];

      const rows = studentMetrics.map(s => [
        s.name,
        s.metrics.overallScore,
        s.metrics.overallTrend,
        s.metrics.cognitive.overall.score,
        s.metrics.eq.overall.score,
        s.metrics.behavioral.overall.score,
        s.metrics.cognitive.logicalReasoning.score,
        s.metrics.cognitive.patternRecognition.score,
        s.metrics.cognitive.problemSolving.score,
        s.metrics.eq.empathy.score,
        s.metrics.eq.selfAwareness.score,
        s.metrics.behavioral.persistence.score,
        s.metrics.behavioral.focus.score,
      ]);

      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(',')),
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `pequeMente_Data_${className}_${new Date().toISOString().split('T')[0]}.csv`;
      link.click();

      setLastExport({ type: 'CSV', time: new Date() });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" />
          Reports & Export
        </h2>
        <p className="text-sm text-muted-foreground">
          Generate PDF reports or export data for analysis
        </p>
      </div>

      {/* Last Export Status */}
      {lastExport && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 text-sm text-green-600 bg-green-50 p-3 rounded-lg"
        >
          <CheckCircle className="w-4 h-4" />
          Last export: {lastExport.type} at {lastExport.time.toLocaleTimeString()}
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* PDF Reports */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <FileText className="w-5 h-5 text-red-500" />
              PDF Reports
            </CardTitle>
            <CardDescription>Generate formatted reports for printing or sharing</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Report Type */}
            <div className="space-y-2">
              <Label>Report Type</Label>
              <Select value={reportType} onValueChange={(v) => setReportType(v as 'class' | 'individual')}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="class">
                    <span className="flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      Class Summary
                    </span>
                  </SelectItem>
                  <SelectItem value="individual">
                    <span className="flex items-center gap-2">
                      <User className="w-4 h-4" />
                      Individual Student
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Student Selection (for individual) */}
            {reportType === 'individual' && (
              <div className="space-y-2">
                <Label>Select Student</Label>
                <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a student..." />
                  </SelectTrigger>
                  <SelectContent>
                    {students.map((student) => (
                      <SelectItem key={student.id} value={student.id}>
                        <span className="flex items-center gap-2">
                          <span>{student.avatar}</span>
                          {student.name}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Time Range */}
            <div className="space-y-2">
              <Label>Time Period</Label>
              <Select value={timeRange} onValueChange={(v) => setTimeRange(v as '7' | '30' | '90')}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Last 7 days</SelectItem>
                  <SelectItem value="30">Last 30 days</SelectItem>
                  <SelectItem value="90">Last 90 days</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Sections to Include */}
            <div className="space-y-2">
              <Label>Include Sections</Label>
              <div className="space-y-2 border rounded-lg p-3">
                {Object.entries(sections).map(([key, value]) => (
                  <div key={key} className="flex items-center gap-2">
                    <Checkbox
                      id={`section-${key}`}
                      checked={value}
                      onCheckedChange={(checked) =>
                        setSections(prev => ({ ...prev, [key]: !!checked }))
                      }
                    />
                    <label htmlFor={`section-${key}`} className="text-sm capitalize cursor-pointer">
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {/* Generate Button */}
            <Button
              className="w-full"
              onClick={reportType === 'class' ? generateClassPDF : generateStudentPDF}
              disabled={isGenerating || (reportType === 'individual' && !selectedStudent)}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 mr-2" />
                  Generate PDF
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Data Export */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-green-500" />
              Data Export
            </CardTitle>
            <CardDescription>Export raw data for spreadsheet analysis</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Time Range */}
            <div className="space-y-2">
              <Label>Time Period</Label>
              <Select value={timeRange} onValueChange={(v) => setTimeRange(v as '7' | '30' | '90')}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Last 7 days</SelectItem>
                  <SelectItem value="30">Last 30 days</SelectItem>
                  <SelectItem value="90">Last 90 days</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Data Preview */}
            <div className="bg-muted/50 p-4 rounded-lg">
              <p className="text-sm font-medium mb-2">Export Includes:</p>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• All student scores and trends</li>
                <li>• Cognitive, EQ, and Behavioral metrics</li>
                <li>• Individual skill breakdowns</li>
                <li>• {students.length} students × 13 metrics</li>
              </ul>
            </div>

            {/* Export Buttons */}
            <div className="space-y-2">
              <Button
                variant="outline"
                className="w-full"
                onClick={exportCSV}
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <FileSpreadsheet className="w-4 h-4 mr-2" />
                )}
                Export as CSV
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Quick Reports</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Button variant="outline" className="h-auto py-4 flex-col gap-2">
              <Users className="w-5 h-5 text-primary" />
              <span className="text-xs">Class Summary</span>
            </Button>
            <Button variant="outline" className="h-auto py-4 flex-col gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              <span className="text-xs">Weekly Report</span>
            </Button>
            <Button variant="outline" className="h-auto py-4 flex-col gap-2">
              <Badge className="text-xs bg-red-100 text-red-700">Urgent</Badge>
              <span className="text-xs">At-Risk Students</span>
            </Button>
            <Button variant="outline" className="h-auto py-4 flex-col gap-2">
              <Badge className="text-xs bg-green-100 text-green-700">Top</Badge>
              <span className="text-xs">Top Performers</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default ReportsPanel;
