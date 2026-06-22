import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLanguage } from '@/contexts/LanguageContext';
import { AdminRole } from '@/contexts/AuthCore';
import { useAuth } from '@/contexts/useAuth';
import { PaymentService, PaymentMethod } from '@/services/PaymentService';
import { toast } from '@/hooks/use-toast';
import { Check, School, GraduationCap, Users } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import StripePaymentModal from '@/components/ui/StripePaymentModal';
import { ManualPaymentForm } from '@/components/ui/ManualPaymentForm'; // New Import
import { saveUserProfileRow } from '@/contexts/auth/SupabaseProfileService';

interface AdminUpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type AdminType = AdminRole;

export const AdminUpgradeModal: React.FC<AdminUpgradeModalProps> = ({ isOpen, onClose }) => {
  const { t } = useLanguage();
  const { upgradeAdminRole, user } = useAuth();
  const [step, setStep] = useState<'select-role' | 'payment'>('select-role');
  const [selectedRole, setSelectedRole] = useState<AdminType | null>(null);
  const [showStripeModal, setShowStripeModal] = useState(false);
  const isProcessing = false;
  // manualDetails now stores method as well
  const [manualDetails, setManualDetails] = useState<{title: string, lines: string[], method: PaymentMethod} | null>(null);
  const [contact, setContact] = useState<string>(() => user?.emailOrPhone || '');
  const [contactTouched, setContactTouched] = useState(false);
  const [price, setPrice] = useState<{ amount: number; currency: string } | null>(null);

  // Role details
  const roles = [
    {
      id: AdminRole.ParentAdmin,
      title: t('admin.upgrade.roles.parent.title'),
      icon: Users,
      description: t('admin.upgrade.roles.parent.description'),
      features: [
        t('admin.upgrade.roles.parent.features.singleChildProfile'),
        t('admin.upgrade.roles.parent.features.basicAnalytics'),
        t('admin.upgrade.roles.parent.features.adFree'),
        t('admin.upgrade.roles.parent.features.prioritySupport'),
      ],
      price: '$9.99/mo'
    },
    {
        id: AdminRole.TeacherAdmin,
        title: t('admin.upgrade.roles.teacher.title'),
        icon: GraduationCap,
        description: t('admin.upgrade.roles.teacher.description'),
        features: [
          t('admin.upgrade.roles.teacher.features.upTo30Students'),
          t('admin.upgrade.roles.teacher.features.competitionHosting'),
          t('admin.upgrade.roles.teacher.features.classAnalytics'),
          t('admin.upgrade.roles.teacher.features.bulkPrinting'),
        ],
        price: 'Institutional'
    },
    {
        id: AdminRole.CollegeAdmin,
        title: t('admin.upgrade.roles.college.title'),
        icon: School,
        description: t('admin.upgrade.roles.college.description'),
        features: [
          t('admin.upgrade.roles.college.features.unlimitedStudents'),
          t('admin.upgrade.roles.college.features.brandedPortal'),
          t('admin.upgrade.roles.college.features.rawDataAccess'),
          t('admin.upgrade.roles.college.features.apiAccess'),
        ],
        price: 'Contact Sales'
    }
  ];

  const countryCode = (navigator.language?.split('-')[1] || '').toUpperCase();

  const skuForRole = (role: AdminType): string => {
    if (role === AdminRole.ParentAdmin) return 'parent_admin_yearly';
    if (role === AdminRole.TeacherAdmin) return 'teacher_admin_yearly';
    return 'college_admin_yearly';
  };

  useEffect(() => {
    if (!isOpen || !selectedRole) return;
    (async () => {
      const sku = skuForRole(selectedRole);
      const p = await PaymentService.getPricingForSku(sku, countryCode);
      setPrice(p || { amount: 9.99, currency: 'usd' });
    })();
  }, [isOpen, selectedRole, countryCode]);

  // Keep contact prefilled when user profile restores/changes
  useEffect(() => {
    if (!contactTouched) {
      setContact(user?.emailOrPhone || '');
    }
  }, [user?.emailOrPhone, contactTouched]);

  const isContactValid = (value: string) => {
    const v = value.trim();
    if (!v) return false;
    const emailOk = /\S+@\S+\.\S+/.test(v);
    const phoneOk = /^\+?[0-9\s().-]{8,20}$/.test(v);
    return emailOk || phoneOk;
  };

  const ensureContact = () => {
    if (isContactValid(contact)) return true;
    toast({
      title: t('admin.upgrade.contactRequiredTitle'),
      description: t('admin.upgrade.contactRequiredDesc'),
      variant: 'destructive'
    });
    return false;
  };

  const handleRoleSelect = (roleId: string) => {
      setSelectedRole(roleId as AdminType);
      setStep('payment');
  };

  const handlePayment = async (method: PaymentMethod) => {
      if (!selectedRole) return;

      if (!ensureContact()) {
        setStep('payment');
        return;
      }

      // Handle Stripe explicitly
      if (method === 'stripe') {
          setShowStripeModal(true);
          return;
      }

      // Handle Manual Bank Transfer (India, EU, Wise)
      if (method === 'bank_transfer' || method === 'iban' || method === 'wise') { // Added 'wise'
          const details =
            method === 'iban'
              ? PaymentService.MANUAL_DETAILS.iban
              : method === 'wise'
                ? PaymentService.MANUAL_DETAILS.wise
                : PaymentService.MANUAL_DETAILS.india;

          const maybe = details as unknown as Record<string, string | undefined>;

          const bankLabel = maybe.bank ? `Bank: ${maybe.bank}` : null;
          const acctLabel = maybe.account ? `Account: ${maybe.account}` : null;
          const ifscLabel = method === 'bank_transfer' && maybe.ifsc ? `IFSC: ${maybe.ifsc}` : null;
          const swiftLabel = method === 'wise' && maybe.swift ? `SWIFT/BIC: ${maybe.swift}` : null;
          const holderLabel = maybe.holder ? `Holder: ${maybe.holder}` : null;

          const lines = [bankLabel, acctLabel, ifscLabel, swiftLabel, holderLabel].filter(
            (v): v is string => Boolean(v),
          );

            setManualDetails({
              title: method === 'iban' ? t('admin.upgrade.manualTitleIban') : (method === 'wise' ? t('admin.upgrade.manualTitleWise') : t('admin.upgrade.manualTitleIndia')),
              lines,
              method
            });
          return;
      }

      toast({
        title: t('admin.upgrade.useStripeTitle'),
        description: t('admin.upgrade.useStripeDesc'),
        variant: 'destructive'
      });
  };

  const onStripeSuccess = async (transactionId: string) => {
      if (!selectedRole) return;

      // Best-effort: also persist contact into the Supabase profile row.
      try {
        await saveUserProfileRow({
          ...user,
          emailOrPhone: contact.trim(),
          updatedAt: new Date().toISOString(),
        }, false);
      } catch {
        // non-blocking
      }

      await upgradeAdminRole(selectedRole);
      toast({
          title: t('admin.upgrade.paymentSuccess'),
          description: t('admin.upgrade.paymentSuccessDesc', { id: transactionId }),
      });
      setShowStripeModal(false);
      onClose();
  };

  const onManualConfirm = async () => {
      // This is now handled by ManualPaymentForm onSuccess, but kept if we need a callback wrapper.
      // Actually, we should close modal here.
      await upgradeAdminRole(selectedRole!);
        toast({
          title: t('admin.upgrade.transferReported'),
          description: t('admin.upgrade.transferReportedDesc'),
        });
      setManualDetails(null);
      onClose();
  };

  const paymentMethods = PaymentService.getAvailablePaymentMethods();

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl w-full bg-background/95 backdrop-blur-xl border-primary/20">
        <div className="flex min-h-0 flex-col">
           <DialogHeader>
            <DialogTitle className="text-3xl font-bold text-center">
              {showStripeModal
                ? t('admin.upgrade.enterCardDetails')
                : manualDetails
                   ? manualDetails.title
                   : (step === 'select-role' ? t('admin.upgrade.selectRoleTitle') : t('admin.upgrade.completeSubscription'))}
            </DialogTitle>
            <DialogDescription className="text-center text-lg">
              {showStripeModal
                ? t('admin.upgrade.securePayment')
                : manualDetails
                   ? t('admin.upgrade.manualTransferPlease')
                   : (step === 'select-role'
                      ? t('admin.upgrade.choosePlanDesc')
                      : t('admin.upgrade.upgradingTo', { role: roles.find(r => r.id === selectedRole)?.title }))
              }
            </DialogDescription>
           </DialogHeader>

          {/* Scrollable body: prevents content from being cut off on mobile */}
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pt-4 [-webkit-overflow-scrolling:touch]">
            {showStripeModal ? (
                <div className="p-4">
                    <StripePaymentModal
                        amount={price?.amount ?? 9.99}
                        currency={(price?.currency ?? 'usd')}
                        sku={selectedRole ? skuForRole(selectedRole) : undefined}
                        roleToGrant={selectedRole || undefined}
                        onSuccess={onStripeSuccess}
                        onCancel={() => setShowStripeModal(false)}
                    />
                </div>
            ) : manualDetails ? (
                <ManualPaymentForm
                    method={manualDetails.method}
                    details={{ title: manualDetails.title, lines: manualDetails.lines }}
                    role={selectedRole || 'admin'}
                    amount={parseFloat(roles.find(r => r.id === selectedRole)?.price.replace(/[^0-9.]/g, '') || '0')}
                    onSuccess={onManualConfirm}
                    onBack={() => setManualDetails(null)}
                />
            ) : (
                <>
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
                                              {role.price === 'Contact Sales' ? t('admin.upgrade.requestAccess') : t('admin.upgrade.selectPrice', { price: role.price })}
                                            </Button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {step === 'payment' && (
                        <div className="max-w-md mx-auto w-full mt-6">
                          <div className="mb-4">
                            <label className="text-sm font-medium">{t('admin.upgrade.contactLabel')}</label>
                            <Input
                              value={contact}
                              onChange={(e) => { setContactTouched(true); setContact(e.target.value); }}
                              placeholder={t('admin.upgrade.contactPlaceholder')}
                              className="mt-2"
                            />
                            <p className="text-xs text-muted-foreground mt-1">{t('admin.upgrade.contactHelper')}</p>
                          </div>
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
                          </div>
                            <Button
                              variant="ghost"
                              className="w-full mt-4"
                              onClick={() => setStep('select-role')}
                            >
                              {t('admin.upgrade.backToPlans')}
                            </Button>
                        </div>
                    )}
                </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
