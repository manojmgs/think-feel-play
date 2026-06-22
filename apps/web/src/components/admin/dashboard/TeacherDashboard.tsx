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
import { useLanguage } from '@/contexts/LanguageContext';

export const TeacherDashboard = () => {
    const { user } = useAuth();
    const { t } = useLanguage();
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
            toast.error(t('admin.dashboard.loadFailed'));
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddStudent = async (name: string, ageGroup: string) => {
        setIsAdding(true);
        try {
           await TeacherService.addStudent(user.id, name, ageGroup);
           toast.success(t('admin.dashboard.addedStudentSuccess', { name }));
           await loadStudents(); // Refresh list
        } catch (error) {
               toast.error(t('admin.dashboard.addFailed'));
        } finally {
            setIsAdding(false);
        }
    };

    const handleRemoveStudent = async (studentId: string) => {
        if (!confirm(t('admin.dashboard.confirmRemoveStudent'))) return;

        try {
            await TeacherService.removeStudent(user.id, studentId);
            setStudents(prev => prev.filter(s => s.id !== studentId));
            toast.success(t('admin.dashboard.removedStudent'));
        } catch (error) {
            toast.error(t('admin.dashboard.removeFailed'));
        }
    };

    if (user.role !== 'teacherAdmin' && user.role !== 'collegeAdmin') {
        return (
            <Alert>
                <AlertTitle>{t('admin.dashboard.accessRestrictedTitle')}</AlertTitle>
                <AlertDescription>
                   {t('admin.dashboard.accessRestrictedDesc')}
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
                    <TabsTrigger value="classroom" className="gap-1"><Users className="w-4 h-4" /> {t('admin.dashboard.tab.classroom')}</TabsTrigger>
                    <TabsTrigger value="eq-questions" className="gap-1"><Brain className="w-4 h-4" /> {t('admin.dashboard.tab.eqQuestions')}</TabsTrigger>
                </TabsList>

                <TabsContent value="classroom">
                    <div className="space-y-6 mt-4">
                        <div className="flex flex-col gap-2">
                            <h2 className="text-2xl font-bold flex items-center gap-2">
                                <Users className="w-6 h-6" />
                                {t('admin.dashboard.managementTitle')}
                            </h2>
                            <p className="text-muted-foreground">
                                {t('admin.dashboard.managementDesc')}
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
                                    {t('admin.dashboard.noStudentsYet')}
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
