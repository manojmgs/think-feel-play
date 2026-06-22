/**
 * BillingPage — plan selection and Stripe checkout.
 * Sprint 5 deliverable. NEVER use role for plan gating.
 */

import React, { useState } from 'react';
import { Check, Loader2, Sparkles, School, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/useAuth';
import { SubscriptionPlan } from '@/config/subscriptionPlans';
import { billingService } from '@/services/billing/billingService';
import { toast } from '@/hooks/use-toast';

interface PlanCard {
  plan: SubscriptionPlan;
  label: string; priceEur: number; tagline: string; highlights: string[];
  popular?: boolean; salesOnly?: boolean;
}

const PLANS: PlanCard[] = [
  { plan: SubscriptionPlan.Free, label: 'Free', priceEur: 0,
    tagline: 'Try thinking skills with one child.',
    highlights: ['1 child profile', '30 minutes / day', '7-day history'] },
  { plan: SubscriptionPlan.Parent, label: 'Parent', priceEur: 25,
    tagline: 'Deeper insights for your growing family.',
    highlights: ['Up to 3 children', 'Unlimited time', '90-day history', 'AI insights', 'Weekly reports'] },
  { plan: SubscriptionPlan.FamilyPlus, label: 'Family+', priceEur: 40, popular: true,
    tagline: 'The full family thinking toolkit.',
    highlights: ['Up to 5 children', 'Unlimited time', '1-year history', 'AI insights', 'Export', 'Themes'] },
  { plan: SubscriptionPlan.Teacher, label: 'Teacher', priceEur: 60,
    tagline: 'Class-level insights for independent teachers.',
    highlights: ['30 students', 'Class heatmaps', '1-year history', 'AI insights', 'Export'] },
  { plan: SubscriptionPlan.EducatorPlus, label: 'Educator+', priceEur: 70,
    tagline: 'Teacher plan + parent add-on bundled.',
    highlights: ['30 students', '3 child profiles', 'Class + family analytics', 'Priority support'] },
  { plan: SubscriptionPlan.School, label: 'School', priceEur: 0, salesOnly: true,
    tagline: '€5 / student / year — invoice billing.',
    highlights: ['Unlimited teachers', 'Unlimited students', 'Cross-class dashboard', 'Staff parent benefit'] },
];

const SALES_EMAIL = 'mailto:schools@pequemente.com?subject=School%20Plan%20Enquiry';
const openSales = () => window.open(SALES_EMAIL, '_blank');

function planBtnLabel(isCurrent: boolean, isFree: boolean, salesOnly?: boolean): string {
  if (isCurrent) return 'Current plan';
  if (salesOnly) return 'Get in touch';
  return isFree ? 'Always free' : 'Choose plan';
}

const BillingHeader: React.FC = () => (
  <div className="text-center mb-10">
    <div className="flex items-center justify-center gap-2 mb-3">
      <Sparkles className="w-6 h-6 text-amber-500" />
      <h1 className="text-3xl font-bold tracking-tight">Choose your plan</h1>
    </div>
    <p className="text-muted-foreground max-w-xl mx-auto">
      All plans include thinking skill sessions, age-adaptive questions, and full offline support.
    </p>
  </div>
);

const SchoolCTA: React.FC = () => (
  <div className="mt-8 rounded-xl border border-indigo-200 bg-indigo-50/60 p-6 flex flex-col sm:flex-row items-center gap-4">
    <School className="w-10 h-10 text-indigo-600 shrink-0" />
    <div className="flex-1">
      <p className="font-semibold">Thinking skills for your whole school</p>
      <p className="text-sm text-muted-foreground mt-0.5">€5 / student / year — cross-class dashboards, IEP tools, parent benefit toggle.</p>
    </div>
    <Button variant="outline" className="border-indigo-300 text-indigo-700 shrink-0" onClick={openSales}>
      Request a quote <ArrowRight className="ml-1 w-4 h-4" />
    </Button>
  </div>
);

function planPriceLabel(priceEur: number, isFreePlan: boolean, salesOnly?: boolean): string {
  if (salesOnly) return 'Contact us';
  return isFreePlan ? 'Free' : `€${priceEur}/yr`;
}

function planCardVariant(popular?: boolean): 'default' | 'outline' {
  return popular ? 'default' : 'outline';
}

/** Renders the list of plan feature highlights. */
const PlanHighlights: React.FC<{ highlights: string[] }> = ({ highlights }) => (
  <ul className="space-y-1.5 flex-1">
    {highlights.map((h) => (
      <li key={h} className="flex items-start gap-2 text-sm">
        <Check className="w-3.5 h-3.5 text-green-600 mt-0.5 shrink-0" /><span>{h}</span>
      </li>
    ))}
  </ul>
);

interface PlanCardUIProps { planCard: PlanCard; isCurrent: boolean; isLoading: boolean; onSelect: () => void }

function PlanCardUI({ planCard, isCurrent, isLoading, onSelect }: PlanCardUIProps) {
  const { plan, label, priceEur, tagline, highlights, popular, salesOnly } = planCard;
  const isFreePlan = plan === SubscriptionPlan.Free;
  const priceLabel = planPriceLabel(priceEur, isFreePlan, salesOnly);
  const borderClass = popular ? 'border-2 border-primary shadow-lg' : 'border';
  return (
    <Card className={`relative flex flex-col ${borderClass}`}>
      {popular && <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground">Most popular</Badge>}
      {isCurrent && <Badge variant="outline" className="absolute -top-3 right-3">Your plan</Badge>}
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">{label}</CardTitle>
        <div className="text-2xl font-bold">{priceLabel}</div>
        <p className="text-xs text-muted-foreground">{tagline}</p>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-4">
        <PlanHighlights highlights={highlights} />
        <Button className="w-full mt-2" variant={planCardVariant(popular)}
          disabled={isCurrent || isFreePlan || isLoading} onClick={onSelect}>
          {isLoading && <Loader2 className="mr-2 w-4 h-4 animate-spin" />}
          {planBtnLabel(isCurrent, isFreePlan, salesOnly)}
        </Button>
      </CardContent>
    </Card>
  );
}

export default function BillingPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState<SubscriptionPlan | null>(null);
  const currentPlan = (user.subscriptionPlan as SubscriptionPlan) ?? SubscriptionPlan.Free;

  async function selectPlan(plan: SubscriptionPlan) {
    if (plan === SubscriptionPlan.Free || plan === currentPlan) return;
    try {
      setLoading(plan);
      const { checkoutUrl } = await billingService.createCheckoutSession(plan as string, 'year');
      if (checkoutUrl) window.location.href = checkoutUrl;
    } catch {
      toast({ title: 'Could not start checkout', description: 'Please try again or contact support.', variant: 'destructive' });
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-5xl mx-auto">
        <BillingHeader />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {PLANS.map((p) => (
            <PlanCardUI key={p.plan} planCard={p} isCurrent={p.plan === currentPlan} isLoading={loading === p.plan}
              onSelect={() => {
                if (p.salesOnly) {
                  openSales();
                  return;
                }
                void selectPlan(p.plan);
              }} />
          ))}
        </div>
        <SchoolCTA />
      </div>
    </div>
  );
}
