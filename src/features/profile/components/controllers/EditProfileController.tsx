'use client';

import React from 'react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FullProfileFormValues } from '@/features/profile-forms/schemas';
import { useUpdateProfileSection } from '../../hooks/useProfileQueries';
import { useToast } from '@/components/ui/use-toast';

// Import forms from the centralized ProfileForms collection
import { BasicInfoForm } from '@/features/profile-forms/components/forms/BasicInfoForm';
import { 
  IslamicDetailsForm, 
  ProfessionalDetailsForm, 
  PersonalDetailsForm,
  FamilyDetailsForm,
  LifestyleForm,
  AboutForm, 
  PrivacySettingsForm 
} from '@/features/profile-forms/components/forms/ProfileForms';

type EditSection = 'basic' | 'islamic' | 'personal' | 'professional' | 'family' | 'lifestyle' | 'about' | 'privacy' | null;

interface EditProfileControllerProps {
  section: EditSection;
  onClose: () => void;
  defaultValues?: Partial<FullProfileFormValues>;
}

export function EditProfileController({ section, onClose, defaultValues }: EditProfileControllerProps) {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const updateMutation = useUpdateProfileSection();
  const { toast } = useToast();

  const handleUpdate = (data: Record<string, unknown>) => {
    if (!section) return;
    
    updateMutation.mutate({ section, data }, {
      onSuccess: () => {
        toast({ title: 'Profile Updated', description: 'Your changes have been saved.' });
        onClose();
      },
      onError: () => {
        toast({ title: 'Update Failed', description: 'Something went wrong. Please try again.', variant: 'destructive' });
      }
    });
  };

  const renderForm = () => {
    switch (section) {
      case 'basic': return <BasicInfoForm defaultValues={defaultValues} onSubmit={handleUpdate} isLoading={updateMutation.isPending} />;
      case 'islamic': return <IslamicDetailsForm defaultValues={defaultValues} onSubmit={handleUpdate} isLoading={updateMutation.isPending} />;
      case 'personal': return <PersonalDetailsForm defaultValues={defaultValues} onSubmit={handleUpdate} isLoading={updateMutation.isPending} />;
      case 'professional': return <ProfessionalDetailsForm defaultValues={defaultValues} onSubmit={handleUpdate} isLoading={updateMutation.isPending} />;
      case 'family': return <FamilyDetailsForm defaultValues={defaultValues} onSubmit={handleUpdate} isLoading={updateMutation.isPending} />;
      case 'lifestyle': return <LifestyleForm defaultValues={defaultValues} onSubmit={handleUpdate} isLoading={updateMutation.isPending} />;
      case 'about': return <AboutForm defaultValues={defaultValues} onSubmit={handleUpdate} isLoading={updateMutation.isPending} />;
      case 'privacy': return <PrivacySettingsForm defaultValues={defaultValues} onSubmit={handleUpdate} isLoading={updateMutation.isPending} />;
      default: return null;
    }
  };

  const getSectionTitle = (sec: EditSection) => {
    switch(sec) {
      case 'basic': return 'Basic Information';
      case 'islamic': return 'Islamic Details';
      case 'personal': return 'Personal Details';
      case 'professional': return 'Professional Details';
      case 'family': return 'Family Details';
      case 'lifestyle': return 'Lifestyle';
      case 'about': return 'About Me';
      case 'privacy': return 'Privacy Settings';
      default: return 'Edit Profile';
    }
  };

  // Adaptive Rendering Logic
  if (isDesktop) {
    // Desktop: Right Drawer
    return (
      <AnimatePresence>
        {section && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-[450px] bg-background shadow-2xl z-50 overflow-y-auto flex flex-col border-l border-border"
            >
              <div className="sticky top-0 bg-background/95 backdrop-blur z-10 p-6 border-b border-border flex items-center justify-between">
                <h2 className="font-heading font-bold text-xl">{getSectionTitle(section)}</h2>
                <Button variant="ghost" size="icon" onClick={onClose}><X className="h-5 w-5" /></Button>
              </div>
              <div className="p-6">
                {renderForm()}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    );
  }

  // Mobile: Full Screen Modal
  return (
    <AnimatePresence>
      {section && (
        <motion.div
          initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="fixed inset-0 bg-background z-50 flex flex-col overflow-y-auto"
        >
          <div className="sticky top-0 bg-background/95 backdrop-blur z-10 px-4 py-4 border-b border-border flex items-center justify-between">
            <h2 className="font-heading font-bold text-lg">{getSectionTitle(section)}</h2>
            <Button variant="ghost" size="icon" onClick={onClose}><X className="h-5 w-5" /></Button>
          </div>
          <div className="p-4 flex-1">
            {renderForm()}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
