'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as schemas from '../../schemas';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const FormSubmit = ({ isLoading }: { isLoading?: boolean }) => (
  <div className="flex justify-end pt-4 border-t border-border mt-8">
    <Button type="submit" disabled={isLoading} className="px-8 bg-gradient-to-r from-primary to-secondary text-primary-foreground hover:opacity-90">
      {isLoading ? 'Saving...' : 'Save & Continue'}
    </Button>
  </div>
);

/**
 * Controlled Select — always provides a defined `value` to keep the Select fully controlled.
 * Passes '' when field value is undefined so the Select shows its placeholder without errors.
 * The onValueChange callback safely ignores null (clear) events.
 */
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

// --- Islamic Details Form ---
export function IslamicDetailsForm({ defaultValues, onSubmit, isLoading }: { defaultValues?: Record<string, unknown>, onSubmit: (data: Record<string, unknown>) => void, isLoading?: boolean }) {
  // Do NOT specify explicit generic — let zodResolver infer the type to avoid resolver mismatch
  const form = useForm({
    resolver: zodResolver(schemas.islamicDetailsSchema),
    defaultValues: {
      sect: undefined as schemas.IslamicDetailsFormValues['sect'] | undefined,
      prayerFrequency: undefined as schemas.IslamicDetailsFormValues['prayerFrequency'] | undefined,
      religiousPractice: undefined as schemas.IslamicDetailsFormValues['religiousPractice'] | undefined,
      revert: false,
      ...(defaultValues as Partial<schemas.IslamicDetailsFormValues>),
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField control={form.control} name="sect" render={({ field }) => (
            <FormItem><FormLabel>Sect</FormLabel>
              <ControlledSelect value={field.value} onValueChange={field.onChange} placeholder="Select">
                <SelectItem value="sunni">Sunni</SelectItem>
                <SelectItem value="shia">Shia</SelectItem>
                <SelectItem value="just_muslim">Just Muslim</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </ControlledSelect>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="prayerFrequency" render={({ field }) => (
            <FormItem><FormLabel>Prayer Frequency</FormLabel>
              <ControlledSelect value={field.value} onValueChange={field.onChange} placeholder="Select">
                <SelectItem value="always">Always</SelectItem>
                <SelectItem value="usually">Usually</SelectItem>
                <SelectItem value="sometimes">Sometimes</SelectItem>
                <SelectItem value="rarely">Rarely</SelectItem>
                <SelectItem value="never">Never</SelectItem>
              </ControlledSelect>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="religiousPractice" render={({ field }) => (
            <FormItem><FormLabel>Religious Practice</FormLabel>
              <ControlledSelect value={field.value} onValueChange={field.onChange} placeholder="Select">
                <SelectItem value="very_practicing">Very Practicing</SelectItem>
                <SelectItem value="practicing">Practicing</SelectItem>
                <SelectItem value="moderately_practicing">Moderately Practicing</SelectItem>
                <SelectItem value="not_practicing">Not Practicing</SelectItem>
              </ControlledSelect>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="revert" render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5"><FormLabel>Are you a revert?</FormLabel></div>
              <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
            </FormItem>
          )} />
        </div>
        <FormSubmit isLoading={isLoading} />
      </form>
    </Form>
  );
}

// --- Professional Details Form ---
export function ProfessionalDetailsForm({ defaultValues, onSubmit, isLoading }: { defaultValues?: Record<string, unknown>, onSubmit: (data: Record<string, unknown>) => void, isLoading?: boolean }) {
  const form = useForm({
    resolver: zodResolver(schemas.professionalDetailsSchema),
    defaultValues: {
      educationLevel: '',
      profession: '',
      incomeBand: '',
      ...(defaultValues as Partial<schemas.ProfessionalDetailsFormValues>),
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField control={form.control} name="educationLevel" render={({ field }) => (
            <FormItem><FormLabel>Education Level</FormLabel><FormControl><Input {...field} placeholder="e.g. Master's Degree" /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="profession" render={({ field }) => (
            <FormItem><FormLabel>Profession</FormLabel><FormControl><Input {...field} placeholder="e.g. Software Engineer" /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="incomeBand" render={({ field }) => (
            <FormItem><FormLabel>Income Band (Optional)</FormLabel><FormControl><Input {...field} placeholder="e.g. $50k - $100k" /></FormControl><FormMessage /></FormItem>
          )} />
        </div>
        <FormSubmit isLoading={isLoading} />
      </form>
    </Form>
  );
}

// --- Personal Details Form ---
export function PersonalDetailsForm({ defaultValues, onSubmit, isLoading }: { defaultValues?: Record<string, unknown>, onSubmit: (data: Record<string, unknown>) => void, isLoading?: boolean }) {
  const form = useForm({
    resolver: zodResolver(schemas.personalDetailsSchema),
    defaultValues: {
      height: undefined as number | undefined,
      weight: undefined as number | undefined,
      languages: [] as string[],
      ...(defaultValues as Partial<schemas.PersonalDetailsFormValues>),
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField control={form.control} name="height" render={({ field }) => (
            <FormItem><FormLabel>Height (cm)</FormLabel><FormControl>
              <Input
                type="number"
                value={field.value ?? ''}
                onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))}
              />
            </FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="weight" render={({ field }) => (
            <FormItem><FormLabel>Weight (kg)</FormLabel><FormControl>
              <Input
                type="number"
                value={field.value ?? ''}
                onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))}
              />
            </FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="languages" render={({ field }) => (
            <FormItem><FormLabel>Languages Spoken (comma separated)</FormLabel><FormControl>
              <Input
                placeholder="English, Arabic"
                value={(field.value || []).join(', ')}
                onChange={e => field.onChange(e.target.value.split(',').map((s: string) => s.trim()).filter(Boolean))}
              />
            </FormControl><FormMessage /></FormItem>
          )} />
        </div>
        <FormSubmit isLoading={isLoading} />
      </form>
    </Form>
  );
}

// --- Family Details Form ---
export function FamilyDetailsForm({ defaultValues, onSubmit, isLoading }: { defaultValues?: Record<string, unknown>, onSubmit: (data: Record<string, unknown>) => void, isLoading?: boolean }) {
  const form = useForm({
    resolver: zodResolver(schemas.familyDetailsSchema),
    defaultValues: {
      familyType: undefined as schemas.FamilyDetailsFormValues['familyType'],
      fatherOccupation: '',
      motherOccupation: '',
      siblingsCount: undefined as number | undefined,
      ...(defaultValues as Partial<schemas.FamilyDetailsFormValues>),
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField control={form.control} name="familyType" render={({ field }) => (
            <FormItem><FormLabel>Family Type</FormLabel>
              <ControlledSelect value={field.value} onValueChange={field.onChange} placeholder="Select">
                <SelectItem value="nuclear">Nuclear</SelectItem>
                <SelectItem value="joint">Joint</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </ControlledSelect>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="fatherOccupation" render={({ field }) => (
            <FormItem><FormLabel>Father&apos;s Occupation</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="motherOccupation" render={({ field }) => (
            <FormItem><FormLabel>Mother&apos;s Occupation</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="siblingsCount" render={({ field }) => (
            <FormItem><FormLabel>Number of Siblings</FormLabel><FormControl>
              <Input
                type="number"
                value={field.value ?? ''}
                onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))}
              />
            </FormControl><FormMessage /></FormItem>
          )} />
        </div>
        <FormSubmit isLoading={isLoading} />
      </form>
    </Form>
  );
}

// --- Lifestyle Form ---
export function LifestyleForm({ defaultValues, onSubmit, isLoading }: { defaultValues?: Record<string, unknown>, onSubmit: (data: Record<string, unknown>) => void, isLoading?: boolean }) {
  const form = useForm({
    resolver: zodResolver(schemas.lifestyleSchema),
    defaultValues: {
      diet: undefined as schemas.LifestyleFormValues['diet'],
      smoking: false,
      relocation: false,
      ...(defaultValues as Partial<schemas.LifestyleFormValues>),
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField control={form.control} name="diet" render={({ field }) => (
            <FormItem><FormLabel>Diet</FormLabel>
              <ControlledSelect value={field.value} onValueChange={field.onChange} placeholder="Select">
                <SelectItem value="halal">Halal</SelectItem>
                <SelectItem value="vegetarian">Vegetarian</SelectItem>
                <SelectItem value="vegan">Vegan</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </ControlledSelect>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="smoking" render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5"><FormLabel>Do you smoke?</FormLabel></div>
              <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
            </FormItem>
          )} />
          <FormField control={form.control} name="relocation" render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5"><FormLabel>Willing to relocate?</FormLabel></div>
              <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
            </FormItem>
          )} />
        </div>
        <FormSubmit isLoading={isLoading} />
      </form>
    </Form>
  );
}

// --- About Form ---
export function AboutForm({ defaultValues, onSubmit, isLoading }: { defaultValues?: Record<string, unknown>, onSubmit: (data: Record<string, unknown>) => void, isLoading?: boolean }) {
  const form = useForm({
    resolver: zodResolver(schemas.aboutSchema),
    defaultValues: {
      aboutMe: '',
      partnerPreferences: '',
      ...(defaultValues as Partial<schemas.AboutFormValues>),
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField control={form.control} name="aboutMe" render={({ field }) => (
          <FormItem><FormLabel>About Me</FormLabel><FormControl>
            <textarea className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" placeholder="Write at least 50 characters..." {...field} />
          </FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="partnerPreferences" render={({ field }) => (
          <FormItem><FormLabel>Partner Preferences</FormLabel><FormControl>
            <textarea className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" placeholder="What are you looking for?" {...field} />
          </FormControl><FormMessage /></FormItem>
        )} />
        <FormSubmit isLoading={isLoading} />
      </form>
    </Form>
  );
}

// --- Privacy Settings Form ---
export function PrivacySettingsForm({ defaultValues, onSubmit, isLoading }: { defaultValues?: Record<string, unknown>, onSubmit: (data: Record<string, unknown>) => void, isLoading?: boolean }) {
  const form = useForm({
    resolver: zodResolver(schemas.privacySettingsSchema),
    defaultValues: {
      profileVisibility: 'members' as schemas.PrivacySettingsFormValues['profileVisibility'],
      photoVisibility: 'members' as schemas.PrivacySettingsFormValues['photoVisibility'],
      showOnlineStatus: true,
      ...(defaultValues as Partial<schemas.PrivacySettingsFormValues>),
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField control={form.control} name="profileVisibility" render={({ field }) => (
            <FormItem><FormLabel>Profile Visibility</FormLabel>
              <ControlledSelect value={field.value} onValueChange={field.onChange} placeholder="Select">
                <SelectItem value="public">Public</SelectItem>
                <SelectItem value="members">Members Only</SelectItem>
                <SelectItem value="matches_only">Matches Only</SelectItem>
                <SelectItem value="hidden">Hidden</SelectItem>
              </ControlledSelect>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="photoVisibility" render={({ field }) => (
            <FormItem><FormLabel>Photo Visibility</FormLabel>
              <ControlledSelect value={field.value} onValueChange={field.onChange} placeholder="Select">
                <SelectItem value="public">Public</SelectItem>
                <SelectItem value="members">Members Only</SelectItem>
                <SelectItem value="request">On Request</SelectItem>
                <SelectItem value="hidden">Hidden</SelectItem>
              </ControlledSelect>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="showOnlineStatus" render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5"><FormLabel>Show Online Status</FormLabel></div>
              <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
            </FormItem>
          )} />
        </div>
        <FormSubmit isLoading={isLoading} />
      </form>
    </Form>
  );
}
