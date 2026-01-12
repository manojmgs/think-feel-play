import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { PaymentService, PaymentOption, PaymentMethod } from '@/services/PaymentService';
import { featureFlags } from '@/config/featureFlags';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner'; // Import toast
import { Star, Trophy, Clock, Lock } from 'lucide-react'; // Import icons

type DashboardStats = {
  gamesPlayed: number;
  totalTimeMinutes: number;
  topSkill: string;
  premiumAttempts: number;
  isPremium?: boolean;
};

const ParentDashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [paymentMethods, setPaymentMethods] = useState<PaymentOption[]>([]);
    const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
    const { upgradeToPremium } = useAuth(); // Assuming useAuth exposes this now

    useEffect(() => {
        const fetchStats = async () => {
            if (!user.id) return;

            // Allow even if db is not perfectly connected in some envs, handle gracefully
            try {
                // Mock stats if no DB connection or empty
                // In real implementation, query 'analytics' collection
                // const q = query(collection(db, 'analytics'), where('userId', '==', user.id), orderBy('timestamp', 'desc'), limit(50));

                // Simulating stat fetch
                setTimeout(() => {
                    setStats({
                        gamesPlayed: 12,
                        totalTimeMinutes: 45,
                        topSkill: 'Empathy',
                        premiumAttempts: 3, // Tried to access premium 3 times
                    });
                    setIsLoading(false);
                }, 800);
            } catch (e) {
                console.error("Stats fetch error", e);
                setIsLoading(false);
            }
        };

        fetchStats();
    }, [user.id]);

    useEffect(() => {
        // Load payment methods
        setPaymentMethods(PaymentService.getAvailablePaymentMethods());
    }, []);

    const handleUpgradeClick = () => {
        setShowPaymentModal(true);
    };

    const handlePayment = async () => {
        if (!selectedMethod) return;

        try {
            await upgradeToPremium({
                method: selectedMethod,
                amount: 9.99,
                currency: 'USD' // Dynamic based on region in real app
            });
            setShowPaymentModal(false);
            toast.success("Welcome to Premium!", { description: "All features unlocked." });
            setStats(prev => ({...prev, isPremium: true}));
        } catch (e) {
            toast.error("Payment Failed. Please try again.");
        }
    };

    const isPremium = user.subscriptionStatus === 'active';

    return (
        <div className="p-4 safe-area-inset max-w-4xl mx-auto space-y-6">
            <header className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-primary">Parent Dashboard</h1>
                    <p className="text-muted-foreground">Monitor {user.displayName || 'Child'}'s progress</p>
                </div>
                {!isPremium && (
                    <Button onClick={handleUpgradeClick} className="bg-gradient-to-r from-amber-400 to-orange-500 text-white font-bold hover:shadow-lg transition-all animate-pulse">
                        <Star className="w-4 h-4 mr-2" /> Upgrade to Premium
                    </Button>
                )}
            </header>

            {!isLoading && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Games Played</CardTitle>
                        <Trophy className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats?.gamesPlayed || 0}</div>
                        <p className="text-xs text-muted-foreground">Total sessions completed</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                         <CardTitle className="text-sm font-medium">Learning Time</CardTitle>
                         <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                         <div className="text-2xl font-bold">{stats?.totalTimeMinutes || 0}m</div>
                         <p className="text-xs text-muted-foreground">Total active time</p>
                    </CardContent>
                </Card>
                 <Card className={!isPremium ? "border-amber-200 bg-amber-50" : ""}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                         <CardTitle className="text-sm font-medium">Subscription</CardTitle>
                         {isPremium ? <Star className="h-4 w-4 text-yellow-500" /> : <Lock className="h-4 w-4 text-amber-500" />}
                    </CardHeader>
                    <CardContent>
                         <div className="text-2xl font-bold capitalize">{user.role.replace('Player', '')}</div>
                         <p className="text-xs text-muted-foreground">
                             {isPremium ? 'Active Plan' : 'Free Plan (Limited)'}
                         </p>
                         {!isPremium && <p className="text-xs text-amber-600 mt-1 font-semibold">{stats?.premiumAttempts || 0} attempts to play Premium levels</p>}
                    </CardContent>
                </Card>
            </div>
            )}

            <Card>
                <CardHeader>
                    <CardTitle>Skill Analysis</CardTitle>
                    <CardDescription>Performance across different cognitive areas</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                         <div className="flex justify-between text-sm">
                             <span>Emotional Intelligence</span>
                             <span className="font-bold">78%</span>
                         </div>
                         <Progress value={78} className="h-2 bg-pink-100 [&>div]:bg-pink-500" />
                    </div>
                    <div className="space-y-2">
                         <div className="flex justify-between text-sm">
                             <span>Logic & Reasoning</span>
                             <span className="font-bold">65%</span>
                         </div>
                         <Progress value={65} className="h-2 bg-blue-100 [&>div]:bg-blue-500" />
                    </div>
                     <div className="space-y-2">
                         <div className="flex justify-between text-sm">
                             <span>Focus & Attention</span>
                             <span className="font-bold">82%</span>
                         </div>
                         <Progress value={82} className="h-2 bg-purple-100 [&>div]:bg-purple-500" />
                    </div>
                </CardContent>
            </Card>

            {!isPremium && (
                <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 border-orange-200">
                    <CardContent className="flex items-center justify-between p-6">
                        <div>
                            <h3 className="text-xl font-bold text-orange-800">Unlock Premium Dashboard</h3>
                            <p className="text-orange-700">Get detailed analytics, unlimited plays, and competition tools.</p>
                        </div>
                        <Button
                            onClick={handleUpgradeClick}
                            className="bg-gradient-to-r from-orange-400 to-red-500 text-white font-bold shadow-md hover:scale-105 transition-transform"
                        >
                            Upgrade Now 💎
                        </Button>
                    </CardContent>
                </Card>
            )}

            {featureFlags.payments && (
             /* Payment Modal */
            <Dialog open={showPaymentModal} onOpenChange={setShowPaymentModal}>
                <DialogContent className="sm:max-w-md">
                    <div className="flex min-h-0 flex-col">
                        <DialogHeader>
                            <DialogTitle>Choose Payment Method</DialogTitle>
                            <DialogDescription>
                                Secure payment processing for your location.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain py-4 [-webkit-overflow-scrolling:touch]">
                            <div className="grid grid-cols-1 gap-4">
                                {paymentMethods.map((method) => (
                                    <div
                                        key={method.id}
                                        onClick={() => setSelectedMethod(method.id)}
                                        className={`flex items-center p-3 border rounded-lg cursor-pointer hover:bg-slate-50 transition-colors ${selectedMethod === method.id ? 'border-primary ring-1 ring-primary bg-primary/5' : ''}`}
                                    >
                                        <div className="text-2xl mr-3">{method.icon}</div>
                                        <div className="flex-1">
                                            <div className="font-semibold">{method.name}</div>
                                            <div className="text-xs text-muted-foreground">{method.description}</div>
                                        </div>
                                        {selectedMethod === method.id && <Badge>Selected</Badge>}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <DialogFooter>
                            <Button variant="outline" onClick={() => setShowPaymentModal(false)}>Cancel</Button>
                            <Button onClick={handlePayment} disabled={!selectedMethod}>Pay $9.99 / Year</Button>
                        </DialogFooter>
                    </div>
                </DialogContent>
            </Dialog>
            )}
        </div>
    );
};

export default ParentDashboard;
