'use client';

import React from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { basicInfoSchema, BasicInfoFormValues } from '../../schemas';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';

interface BasicInfoFormProps {
  defaultValues?: Partial<BasicInfoFormValues>;
  onSubmit: (data: BasicInfoFormValues) => void;
  isLoading?: boolean;
}

function ControlledSelect({
  value,
  onValueChange,
  placeholder,
  children,
}: {
  value: string | undefined;
  onValueChange: (v: string) => void;
  placeholder?: string;
  children: React.ReactNode;
}) {
  return (
    <Select
      value={value ?? ''}
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onValueChange={(v: any) => { if (v) onValueChange(v as string); }}
    >
      <FormControl>
        <SelectTrigger>
          <SelectValue placeholder={placeholder ?? 'Select'} />
        </SelectTrigger>
      </FormControl>
      <SelectContent>{children}</SelectContent>
    </Select>
  );
}

export function BasicInfoForm({ defaultValues, onSubmit, isLoading }: BasicInfoFormProps) {
  const form = useForm({
    resolver: zodResolver(basicInfoSchema),
    defaultValues: {
      gender: undefined as BasicInfoFormValues['gender'] | undefined,
      dateOfBirth: '',
      maritalStatus: undefined as BasicInfoFormValues['maritalStatus'] | undefined,
      hasChildren: false,
      childrenCount: undefined as number | undefined,
      ...defaultValues,
    },
  });

  const hasChildren = useWatch({ control: form.control, name: 'hasChildren' });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="gender"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Gender</FormLabel>
                <ControlledSelect
                  value={field.value}
                  onValueChange={field.onChange}
                  placeholder="Select gender"
                >
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                </ControlledSelect>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="dateOfBirth"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Date of Birth</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="maritalStatus"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Marital Status</FormLabel>
                <ControlledSelect
                  value={field.value}
                  onValueChange={field.onChange}
                  placeholder="Select status"
                >
                  <SelectItem value="never_married">Never Married</SelectItem>
                  <SelectItem value="divorced">Divorced</SelectItem>
                  <SelectItem value="widowed">Widowed</SelectItem>
                  <SelectItem value="annulled">Annulled</SelectItem>
                </ControlledSelect>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="hasChildren"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <FormLabel className="text-base">Do you have children?</FormLabel>
                </div>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          {hasChildren && (
            <FormField
              control={form.control}
              name="childrenCount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Number of Children</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      min={1} 
                      value={field.value ?? ''} 
                      onChange={(e) => field.onChange(e.target.value === '' ? undefined : parseInt(e.target.value, 10))} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
        </div>

        <div className="flex justify-end pt-4 border-t border-border mt-8">
          <Button type="submit" disabled={isLoading} className="px-8 bg-gradient-to-r from-primary to-secondary text-primary-foreground hover:opacity-90">
            {isLoading ? 'Saving...' : 'Save & Continue'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
