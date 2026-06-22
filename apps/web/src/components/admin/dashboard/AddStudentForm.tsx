// filepath: src/components/admin/dashboard/AddStudentForm.tsx
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { useLanguage } from '@/contexts/LanguageContext';

interface AddStudentFormProps {
  onAdd: (name: string, ageGroup: string) => Promise<void>;
  isLoading: boolean;
}

export const AddStudentForm: React.FC<AddStudentFormProps> = ({ onAdd, isLoading }) => {
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [ageGroup, setAgeGroup] = useState('5-7');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error(t('admin.dashboard.nameRequired'));
      return;
    }

    await onAdd(name, ageGroup);
    setName('');
    // Age group stays same for convenience
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4 items-end bg-card p-4 rounded-lg border">
      <div className="grid w-full gap-1.5">
        <Label htmlFor="student-name">{t('admin.dashboard.studentNameLabel')}</Label>
        <Input
          id="student-name"
          placeholder={t('admin.dashboard.studentPlaceholder')}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="grid w-full sm:w-[180px] gap-1.5">
        <Label htmlFor="age-group">{t('admin.dashboard.ageGroupLabel')}</Label>
        <Select value={ageGroup} onValueChange={setAgeGroup}>
          <SelectTrigger>
            <SelectValue placeholder={t('admin.dashboard.ageSelectPlaceholder')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="3-5">{t('admin.dashboard.ageOption_3_5')}</SelectItem>
            <SelectItem value="5-7">{t('admin.dashboard.ageOption_5_7')}</SelectItem>
            <SelectItem value="8-10">{t('admin.dashboard.ageOption_8_10')}</SelectItem>
            <SelectItem value="10+">{t('admin.dashboard.ageOption_10_plus')}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Button type="submit" disabled={isLoading} className="w-full sm:w-auto">
        {isLoading ? t('admin.dashboard.adding') : t('admin.dashboard.addStudent')}
      </Button>
    </form>
  );
};

