import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { db } from '@/config/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AnalyticsService } from '@/services/AnalyticsService';
import { toast } from 'sonner';

interface Competition {
    name: string;
    startDate: string;
    endDate: string;
    description: string;
}

const CompetitionModule = () => {
    const { user } = useAuth();
    const [competition, setCompetition] = useState<Competition>({
        name: '', startDate: '', endDate: '', description: ''
    });

    const isAuthorized = user.role === 'teacherAdmin' || user.role === 'collegeAdmin';

    if (!isAuthorized) {
        return (
            <Card className="border-destructive/50 bg-destructive/10">
                <CardHeader>
                    <CardTitle className="text-destructive">Restricted Access</CardTitle>
                    <CardDescription>
                        Only Verified Teachers and College Admins can create competitions.
                        <br/>
                        Current Role: <span className="font-mono font-bold">{user.role}</span>
                    </CardDescription>
                </CardHeader>
            </Card>
        );
    }

    const handleCreate = async () => {
        if (!competition.name || !competition.startDate || !competition.endDate) {
            toast.error("Please fill all required fields");
            return;
        }

        try {
            // Write to Firestore
            await addDoc(collection(db, 'competitions'), {
                ...competition,
                organizerId: user.id,
                organizationType: user.role === 'collegeAdmin' ? 'college' : 'school',
                createdAt: serverTimestamp(),
                participants: [], // Empty initially
                status: 'scheduled'
            });

            AnalyticsService.trackEvent('COMPETITION_CREATED', {
                userId: user.id,
                details: { name: competition.name, type: user.role }
            });

            // Reset form
            setCompetition({ name: '', startDate: '', endDate: '', description: '' });

            toast.success("Competition Created Successfully!", {
                description: `Code: ${competition.name.toUpperCase().replace(/\s/g, '-')}-${Math.floor(Math.random()*1000)}`
            });
        } catch (error) {
            console.error(error);
            toast.error("Failed to create competition");
        }
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Create New Competition</CardTitle>
                    <CardDescription>Host a game-based learning event for your students.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="comp-name">Competition Name</Label>
                            <Input
                                id="comp-name"
                                placeholder="e.g. Spring Math Challenge"
                                value={competition.name}
                                onChange={(e) => setCompetition({...competition, name: e.target.value})}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Date Range</Label>
                            <div className="flex gap-2">
                                <Input
                                    type="date"
                                    value={competition.startDate}
                                    onChange={(e) => setCompetition({...competition, startDate: e.target.value})}
                                />
                                <span className="self-center">to</span>
                                <Input
                                    type="date"
                                    value={competition.endDate}
                                    onChange={(e) => setCompetition({...competition, endDate: e.target.value})}
                                />
                            </div>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="comp-desc">Description & Rules</Label>
                        <Input
                            id="comp-desc"
                            placeholder="Describe the rules..."
                            value={competition.description}
                            onChange={(e) => setCompetition({...competition, description: e.target.value})}
                        />
                    </div>
                    <Button onClick={handleCreate} className="w-full md:w-auto">
                        🚀 Launch Competition
                    </Button>
                </CardContent>
            </Card>

            <div className="mt-8">
                <h3 className="text-xl font-bold mb-4">Active Competitions</h3>
                {/* List of competitions would be here - omitted for brevity */}
                <div className="p-8 border-2 border-dashed rounded-xl text-center text-muted-foreground">
                    No active competitions found. Create one above!
                </div>
            </div>
        </div>
    );
};

export default CompetitionModule;
