'use client';

import React from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Loader2, AlertTriangle, Info, CheckCircle2, ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ConfirmDialogVariant = 'default' | 'danger' | 'warning' | 'info' | 'success';

export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  variant?: ConfirmDialogVariant;
  icon?: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  loading?: boolean;
  disabled?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel?: () => void;
  children?: React.ReactNode;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  variant = 'default',
  icon,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  loading = false,
  disabled = false,
  onConfirm,
  onCancel,
  children
}: ConfirmDialogProps) {
  const handleCancel = () => {
    if (loading) return;
    if (onCancel) onCancel();
    onOpenChange(false);
  };

  const handleConfirm = async () => {
    if (loading || disabled) return;
    await onConfirm();
  };

  const getVariantStyles = () => {
    switch (variant) {
      case 'danger':
        return {
          iconBg: 'bg-destructive/10 text-destructive',
          defaultIcon: <AlertTriangle className="h-6 w-6" />,
          btnVariant: 'destructive' as const,
        };
      case 'warning':
        return {
          iconBg: 'bg-amber-500/10 text-amber-600',
          defaultIcon: <ShieldAlert className="h-6 w-6" />,
          btnVariant: 'default' as const,
          btnClassName: 'bg-amber-600 hover:bg-amber-700 text-white',
        };
      case 'info':
        return {
          iconBg: 'bg-blue-500/10 text-blue-600',
          defaultIcon: <Info className="h-6 w-6" />,
          btnVariant: 'default' as const,
          btnClassName: 'bg-blue-600 hover:bg-blue-700 text-white',
        };
      case 'success':
        return {
          iconBg: 'bg-emerald-500/10 text-emerald-600',
          defaultIcon: <CheckCircle2 className="h-6 w-6" />,
          btnVariant: 'default' as const,
          btnClassName: 'bg-emerald-600 hover:bg-emerald-700 text-white',
        };
      default:
        return {
          iconBg: 'bg-primary/10 text-primary',
          defaultIcon: null,
          btnVariant: 'default' as const,
          btnClassName: 'bg-primary text-white hover:opacity-95',
        };
    }
  };

  const styles = getVariantStyles();
  const displayIcon = icon || styles.defaultIcon;

  return (
    <Dialog open={open} onOpenChange={(val) => !loading && onOpenChange(val)}>
      <DialogContent className="max-w-sm rounded-[32px] p-6 bg-white dark:bg-card border border-border/20 shadow-2xl">
        <DialogHeader className="text-center space-y-3">
          {displayIcon && (
            <div className={cn("mx-auto h-12 w-12 rounded-full flex items-center justify-center shrink-0", styles.iconBg)}>
              {displayIcon}
            </div>
          )}
          <DialogTitle className="font-heading font-black text-xl text-foreground text-center">
            {title}
          </DialogTitle>
          {description && (
            <DialogDescription className="text-xs text-muted-foreground text-center leading-relaxed">
              {description}
            </DialogDescription>
          )}
        </DialogHeader>

        {children && (
          <div className="my-2 max-h-[50vh] overflow-y-auto pr-1">
            {children}
          </div>
        )}

        <DialogFooter className="pt-3">
          <Button
            variant="outline"
            onClick={handleCancel}
            disabled={loading}
            className="w-full rounded-full text-xs font-bold h-11 border-border/60"
          >
            {cancelText}
          </Button>
          <Button
            variant={styles.btnVariant}
            onClick={handleConfirm}
            disabled={loading || disabled}
            className={cn("w-full rounded-full text-xs font-bold h-11 shadow-sm", styles.btnClassName)}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              confirmText
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
