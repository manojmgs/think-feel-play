// filepath: src/components/admin/dashboard/StudentCard.tsx
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Student } from '@/services/TeacherService';
import { Trash2, TrendingUp, Star } from 'lucide-react';

interface StudentCardProps {
  student: Student;
  onRemove: (id: string) => void;
  onAssign?: (id: string) => void; // Future: Assign homework/competition
}

export const StudentCard: React.FC<StudentCardProps> = ({ student, onRemove }) => {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">
          {student.name}
        </CardTitle>
        <Badge variant={student.premiumAttempts > 5 ? "destructive" : "secondary"}>
          {student.ageGroup}
        </Badge>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-2">
            <div className="text-2xl font-bold flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                {student.progress?.totalScore || 0}
            </div>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                Levels: {student.progress?.completedLevels || 0}
            </p>

            <div className="mt-4 flex justify-end">
                <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={() => onRemove(student.id)}
                >
                    <Trash2 className="w-4 h-4" />
                </Button>
            </div>
        </div>
      </CardContent>
    </Card>
  );
};

