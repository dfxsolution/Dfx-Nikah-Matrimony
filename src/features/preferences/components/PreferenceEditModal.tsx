'use client';

import React, { useState } from 'react';
import { PreferenceSection } from '../api/preferenceService';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Check, Sliders } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PreferenceEditModalProps {
  section: PreferenceSection | null;
  onClose: () => void;
  onSave: (id: string, newValue: string) => void;
}

export function PreferenceEditModal({ section, onClose, onSave }: PreferenceEditModalProps) {


  const [selectedOption, setSelectedOption] = useState<string>(section?.value || '');
  const [currentSectionId, setCurrentSectionId] = useState<string | undefined>(section?.id);

  if (section && section.id !== currentSectionId) {
    setCurrentSectionId(section.id);
    setSelectedOption(section.value);
  }



  if (!section) return null;

  const handleSave = () => {
    onSave(section.id, selectedOption);
    onClose();
  };

  return (
    <Dialog open={!!section} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-md rounded-[32px] p-6 bg-white border border-border/30 shadow-2xl">
        <DialogHeader className="text-left space-y-2">
          <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider">
            <Sliders className="h-4 w-4" />
            <span>Edit {section.category} Preference</span>
          </div>
          <DialogTitle className="font-heading font-black text-2xl text-foreground">
            {section.title}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground leading-relaxed">
            {section.description}
          </DialogDescription>
        </DialogHeader>

        {/* Options selection radio list */}
        <div className="space-y-2 my-4 max-h-[280px] overflow-y-auto pr-1">
          {section.options.map((opt, idx) => {
            const isSelected = selectedOption === opt;
            return (
              <button
                key={idx}
                onClick={() => setSelectedOption(opt)}
                className={cn(
                  "w-full text-left p-3.5 rounded-2xl border text-xs font-bold transition-all flex items-center justify-between gap-3",
                  isSelected
                    ? "bg-primary/5 border-primary text-primary shadow-xs"
                    : "bg-[#FCF9F7]/60 border-border/40 text-foreground hover:bg-[#FCF9F7] hover:border-border/80"
                )}
              >
                <span>{opt}</span>
                {isSelected && (
                  <div className="h-5 w-5 rounded-full bg-primary text-white flex items-center justify-center shrink-0">
                    <Check className="h-3.5 w-3.5 stroke-[3px]" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2 pt-2 w-full">
          <Button 
            variant="outline" 
            onClick={onClose} 
            className="w-full rounded-full text-xs font-bold h-11 border-border/60"
          >
            Cancel
          </Button>
          <Button 
            onClick={handleSave} 
            className="w-full bg-primary hover:opacity-95 text-white font-bold text-xs rounded-full h-11 shadow-sm"
          >
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
