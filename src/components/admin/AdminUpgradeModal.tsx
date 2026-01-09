import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { PaymentService, PaymentMethod } from '@/services/PaymentService';
import { toast } from '@/hooks/use-toast';
import { Check, School, GraduationCap, Users } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

interface AdminUpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type AdminType = 'parentAdmin' | 'teacherAdmin' | 'collegeAdmin';

export const AdminUpgradeModal: React.FC<AdminUpgradeModalProps> = ({ isOpen, onClose }) => {
  const { t } = useLanguage();
  const { upgradeAdminRole } = useAuth();
  const [step, setStep] = useState<'select-role' | 'payment'>('select-role');
  const [selectedRole, setSelectedRole] = useState<AdminType | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Role details
  const roles = [
    {
      id: 'parentAdmin',
      title: t('Parent Admin'),
      icon: Users,
      description: 'Perfect for managing your own child\'s progress.',
      features: ['Single Child Profile', 'Basic Analytics', 'Ad-free Experience', 'Priority Support'],
      price: '$9.99/mo'
    },
    {
        id: 'teacherAdmin',
        title: 'Teacher Admin',
        icon: GraduationCap,
        description: 'Manage a classroom of students.',
        features: ['Up to 30 Students', 'Competition Hosting', 'Class Analytics', 'Bulk Printing'],
        price: 'Institutional'
    },
    {
        id: 'collegeAdmin',
        title: 'College Admin',
        icon: School,
        description: 'For institutions and research groups.',
        features: ['Unlimited Students', 'Branded Portal', 'Raw Data Access', 'API Access'],
        price: 'Contact Sales'
    }
  ];

  const handleRoleSelect = (roleId: string) => {
      setSelectedRole(roleId as AdminType);
      setStep('payment');
  };

  const handlePayment = async (method: PaymentMethod) => {
      if (!selectedRole) return;

      setIsProcessing(true);
      try {
          // Simulate payment
          const result = await PaymentService.processPayment(method, 0, 'USD');

          if (result.success) {
              await upgradeAdminRole(selectedRole);
              toast({
                  title: "Upgrade Successful! 🎉",
                  description: `Welcome to your new ${selectedRole.replace('Admin', '')} dashboard.`,
              });
              onClose();
          } else {
              toast({
                  title: "Payment Failed",
                  description: "Please try again.",
                  variant: "destructive"
              });
          }
      } catch (error) {
          console.error("Payment error", error);
          toast({ title: "Error", description: "Something went wrong.", variant: "destructive" });
      } finally {
          setIsProcessing(false);
      }
  };

  const paymentMethods = PaymentService.getAvailablePaymentMethods();

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl w-full bg-background/95 backdrop-blur-xl border-primary/20">
        <DialogHeader>
          <DialogTitle className="text-3xl font-bold text-center">
             {step === 'select-role' ? 'Select Your Admin Role' : 'Complete Subscription'}
          </DialogTitle>
          <DialogDescription className="text-center text-lg">
             {step === 'select-role'
                ? 'Choose the plan that fits your needs to unlock full admin capabilities.'
                : `Upgrading to ${roles.find(r => r.id === selectedRole)?.title}`
             }
          </DialogDescription>
        </DialogHeader>

        {step === 'select-role' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                {roles.map((role) => {
                    const Icon = role.icon;
                    return (
                        <div
                            key={role.id}
                            className="bg-card border-2 border-border hover:border-primary p-6 rounded-xl transition-all cursor-pointer flex flex-col items-center text-center group"
                            onClick={() => handleRoleSelect(role.id)}
                        >
                            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                <Icon className="w-8 h-8 text-primary" />
                            </div>
                            <h3 className="text-xl font-bold mb-2">{role.title}</h3>
                            <p className="text-muted-foreground text-sm mb-4">{role.description}</p>
                            <div className="flex-1 w-full">
                                <ul className="text-left space-y-2 mb-6">
                                    {role.features.map((feature, idx) => (
                                        <li key={idx} className="flex items-center text-sm">
                                            <Check className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                                            {feature}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="w-full mt-auto">
                                <Button className="w-full font-bold">
                                    {role.price === 'Contact Sales' ? 'Request Access' : `Select ${role.price}`}
                                </Button>
                            </div>
                        </div>
                    );
                })}
            </div>
        )}

        {step === 'payment' && (
            <div className="max-w-md mx-auto w-full mt-6">
                <div className="grid gap-4">
                    {paymentMethods.map((method) => (
                        <Button
                            key={method.id}
                            variant="outline"
                            className="h-16 text-lg justify-start px-6 gap-4 hover:bg-primary/5 hover:border-primary"
                            onClick={() => handlePayment(method.id)}
                            disabled={isProcessing}
                        >
                            <span className="text-2xl">{method.icon}</span>
                            <div className="flex flex-col items-start">
                                <span className="font-bold">{method.name}</span>
                                <span className="text-xs text-muted-foreground">{method.description}</span>
                            </div>
                        </Button>
                    ))}
                    <Button variant="ghost" onClick={() => setStep('select-role')} className="mt-4">
                        ← Back to Roles
                    </Button>
                </div>
            </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
