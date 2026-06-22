import { useState } from 'react';
import { useAuth } from '@/contexts/useAuth';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AnalyticsService } from '@/services/AnalyticsService';
import { toast } from 'sonner';
import { useLanguage } from '@/contexts/LanguageContext';

interface Competition {
    name: string;
    startDate: string;
    endDate: string;
    description: string;
}

const CompetitionModule = () => {
    const { t } = useLanguage();
    const { user } = useAuth();
    const [competition, setCompetition] = useState<Competition>({
        name: '', startDate: '', endDate: '', description: ''
    });

    const isAuthorized = user.role === 'teacherAdmin' || user.role === 'collegeAdmin';

    if (!isAuthorized) {
        return (
            <Card className="border-destructive/50 bg-destructive/10">
                <CardHeader>
                    <CardTitle className="text-destructive">{t('admin.competition.restrictedTitle')}</CardTitle>
                    <CardDescription>
                        <>{t('admin.competition.restrictedDesc')}<br/>{t('admin.competition.currentRoleLabel')} <span className="font-mono font-bold">{user.role}</span></>
                    </CardDescription>
                </CardHeader>
            </Card>
        );
    }

    const handleCreate = async () => {
        if (!competition.name || !competition.startDate || !competition.endDate) {
            toast.error(t('admin.competition.requiredFields'));
            return;
        }

        try {
            const { error } = await supabase.from('competitions').insert({
                ...competition,
                organizer_id: user.id,
                organization_type: user.role === 'collegeAdmin' ? 'college' : 'school',
                created_at: new Date().toISOString(),
                participants: [], // Empty initially
                status: 'scheduled'
            });

            if (error) {
                throw error;
            }

            AnalyticsService.trackEvent('COMPETITION_CREATED', {
                userId: user.id,
                details: { name: competition.name, type: user.role }
            });

            // Reset form
            setCompetition({ name: '', startDate: '', endDate: '', description: '' });

            toast.success(t('admin.competition.created'), {
                description: t('admin.competition.createdCode', { code: `${competition.name.toUpperCase().replace(/\s/g, '-')}-${Math.floor(Math.random()*1000)}` })
            });
        } catch (error) {
            console.error(error);
            toast.error(t('admin.competition.createFailed'));
        }
    };

    return (
        <div className="space-y-6">
            <Card>
                    <CardHeader>
                        <CardTitle>{t('admin.competition.createTitle')}</CardTitle>
                        <CardDescription>{t('admin.competition.createDesc')}</CardDescription>
                    </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="comp-name">{t('admin.competition.nameLabel')}</Label>
                            <Input
                                id="comp-name"
                                placeholder={t('admin.competition.createPlaceholder')}
                                value={competition.name}
                                onChange={(e) => setCompetition({...competition, name: e.target.value})}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>{t('admin.competition.dateRangeLabel')}</Label>
                            <div className="flex gap-2">
                                <Input
                                    type="date"
                                    value={competition.startDate}
                                    onChange={(e) => setCompetition({...competition, startDate: e.target.value})}
                                />
                                <span className="self-center">{t('admin.competition.toLabel')}</span>
                                <Input
                                    type="date"
                                    value={competition.endDate}
                                    onChange={(e) => setCompetition({...competition, endDate: e.target.value})}
                                />
                            </div>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="comp-desc">{t('admin.competition.descriptionLabel')}</Label>
                        <Input
                            id="comp-desc"
                            placeholder={t('admin.competition.descriptionPlaceholder')}
                            value={competition.description}
                            onChange={(e) => setCompetition({...competition, description: e.target.value})}
                        />
                    </div>
                    <Button onClick={handleCreate} className="w-full md:w-auto">
                        {t('admin.competition.launchButton')}
                    </Button>
                </CardContent>
            </Card>

            <div className="mt-8">
                <h3 className="text-xl font-bold mb-4">{t('admin.competition.activeTitle')}</h3>
                {/* List of competitions would be here - omitted for brevity */}
                <div className="p-8 border-2 border-dashed rounded-xl text-center text-muted-foreground">
                    {t('admin.competition.noActive')}
                </div>
            </div>
        </div>
    );
};

export default CompetitionModule;
