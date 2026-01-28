import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { APP_CONFIG } from '@/config/appConfig';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';

function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validPhone(phone: string) {
  // very basic international phone check
  return /^\+?[0-9]{6,15}$/.test(phone.replace(/\s+/g, ''));
}

export default function DemoVerification() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [policyChecked, setPolicyChecked] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = () => {
    setError('');
    if (!email && !phone) {
      setError(t('demo.verify.requireContact') || 'Please provide an email or phone number.');
      return;
    }
    if (email && !validEmail(email)) {
      setError(t('demo.verify.invalidEmail') || 'Please provide a valid email address.');
      return;
    }
    if (phone && !validPhone(phone)) {
      setError(t('demo.verify.invalidPhone') || 'Please provide a valid phone number (digits, may start with +).');
      return;
    }
    if (!policyChecked) {
      setError(t('demo.verify.acceptPolicy') || 'You must accept the demo policy to continue.');
      return;
    }

    // persist verification in localStorage
    const verified = { contact: email || phone, verifiedAt: new Date().toISOString() };
    localStorage.setItem(APP_CONFIG.DEMO_VERIFIED_KEY, JSON.stringify(verified));
    localStorage.setItem(APP_CONFIG.DEMO_POLICY_ACCEPTED_KEY, '1');

    // redirect to demo route
    navigate(APP_CONFIG.DEMO_ROUTE);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-xl w-full bg-card rounded-2xl p-6">
        <h2 className="text-2xl font-bold mb-2">{t('demo.verify.title') || 'Demo Verification'}</h2>
        <p className="text-sm text-muted-foreground mb-4">{t('demo.verify.subtitle') || 'Provide an email or phone and accept our demo policy to continue.'}</p>

        <div className="space-y-3">
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t('demo.verify.emailPlaceholder') || 'Email (optional)'}
            className="w-full p-3 rounded-xl border-2 border-border"
          />

          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={t('demo.verify.phonePlaceholder') || 'Phone with country code (optional)'}
            className="w-full p-3 rounded-xl border-2 border-border"
          />

          <div className="flex items-start gap-3">
            <input id="acceptPolicy" type="checkbox" checked={policyChecked} onChange={(e) => setPolicyChecked(e.target.checked)} />
            <label htmlFor="acceptPolicy" className="text-sm">{
              t('demo.verify.policyText') || 'I accept the Demo Policy (data may be used in anonymized form for promotion).'
            }</label>
          </div>

          {error && <div className="text-red-600 text-sm">{error}</div>}

          <div className="flex gap-3">
            <Button onClick={() => navigate(-1)} variant="outline">{t('common.back') || 'Back'}</Button>
            <Button onClick={handleSubmit} className="flex-1">{t('demo.verify.continue') || 'Continue to Demo'}</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
