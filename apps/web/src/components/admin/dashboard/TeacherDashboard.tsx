// filepath: src/components/admin/dashboard/TeacherDashboard.tsx
import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/useAuth';
import { TeacherService, Student } from '@/services/TeacherService';
import { StudentCard } from './StudentCard';
import { AddStudentForm } from './AddStudentForm';
import { toast } from 'sonner';
import { Loader2, Users, Brain } from 'lucide-react';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TeacherEQQuestionPanel } from './TeacherEQQuestionPanel';

export const TeacherDashboard = () => {
    const { user } = useAuth();
    const [students, setStudents] = useState<Student[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);

    useEffect(() => {
        if (user.id && (user.role === 'teacherAdmin' || user.role === 'collegeAdmin')) {
            loadStudents();
        } else {
            setIsLoading(false);
        }
    }, [user]);

    const loadStudents = async () => {
        try {
            const data = await TeacherService.getStudents(user.id);
            setStudents(data);
        } catch (error) {
            toast.error("Failed to load students");
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddStudent = async (name: string, ageGroup: string) => {
        setIsAdding(true);
        try {
           await TeacherService.addStudent(user.id, name, ageGroup);
           toast.success(`Added ${name} directly to your class`);
           await loadStudents(); // Refresh list
        } catch (error) {
            toast.error("Failed to add student");
        } finally {
            setIsAdding(false);
        }
    };

    const handleRemoveStudent = async (studentId: string) => {
        if (!confirm("Are you sure you want to remove this student? All progress will be lost.")) return;

        try {
            await TeacherService.removeStudent(user.id, studentId);
            setStudents(prev => prev.filter(s => s.id !== studentId));
            toast.success("Student removed");
        } catch (error) {
            toast.error("Failed to remove student");
        }
    };

    if (user.role !== 'teacherAdmin' && user.role !== 'collegeAdmin') {
        return (
            <Alert>
                <AlertTitle>Access Restricted</AlertTitle>
                <AlertDescription>
                   This dashboard is only available for Teachers and College Admins.
                </AlertDescription>
            </Alert>
        );
    }

    if (isLoading) {
        return <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>;
    }

    return (
        <div className="space-y-6">
            <Tabs defaultValue="classroom">
                <TabsList>
                    <TabsTrigger value="classroom" className="gap-1"><Users className="w-4 h-4" /> Classroom</TabsTrigger>
                    <TabsTrigger value="eq-questions" className="gap-1"><Brain className="w-4 h-4" /> EQ Questions</TabsTrigger>
                </TabsList>

                <TabsContent value="classroom">
                    <div className="space-y-6 mt-4">
                        <div className="flex flex-col gap-2">
                            <h2 className="text-2xl font-bold flex items-center gap-2">
                                <Users className="w-6 h-6" />
                                Classroom Management
                            </h2>
                            <p className="text-muted-foreground">
                                Manage your students, track their progress, and assign activities.
                            </p>
                        </div>

                        <AddStudentForm onAdd={handleAddStudent} isLoading={isAdding} />

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
                            {students.map(student => (
                                <StudentCard
                                    key={student.id}
                                    student={student}
                                    onRemove={handleRemoveStudent}
                                />
                            ))}

                            {students.length === 0 && (
                                <div className="col-span-full text-center p-8 border border-dashed rounded-lg text-muted-foreground">
                                    No students yet. Add your first student above!
                                </div>
                            )}
                        </div>
                    </div>
                </TabsContent>

                <TabsContent value="eq-questions" className="mt-4">
                    <TeacherEQQuestionPanel />
                </TabsContent>
            </Tabs>
        </div>
    );
};
