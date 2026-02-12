// filepath: src/components/admin/dashboard/AddStudentForm.tsx
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

interface AddStudentFormProps {
  onAdd: (name: string, ageGroup: string) => Promise<void>;
  isLoading: boolean;
}

export const AddStudentForm: React.FC<AddStudentFormProps> = ({ onAdd, isLoading }) => {
  const [name, setName] = useState('');
  const [ageGroup, setAgeGroup] = useState('5-7');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Please enter a student name");
      return;
    }

    await onAdd(name, ageGroup);
    setName('');
    // Age group stays same for convenience
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4 items-end bg-card p-4 rounded-lg border">
      <div className="grid w-full gap-1.5">
        <Label htmlFor="student-name">Student Name</Label>
        <Input
          id="student-name"
          placeholder="e.g. Alex Smith"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="grid w-full sm:w-[180px] gap-1.5">
        <Label htmlFor="age-group">Age Group</Label>
        <Select value={ageGroup} onValueChange={setAgeGroup}>
          <SelectTrigger>
            <SelectValue placeholder="Select age" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="3-5">3-5 Years</SelectItem>
            <SelectItem value="5-7">5-7 Years</SelectItem>
            <SelectItem value="8-10">8-10 Years</SelectItem>
            <SelectItem value="10+">10+ Years</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Button type="submit" disabled={isLoading} className="w-full sm:w-auto">
        {isLoading ? 'Adding...' : 'Add Student'}
      </Button>
    </form>
  );
};

