'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, LoginFormValues } from '@/lib/validations/auth';
import { useLoginMutation } from '@/features/auth/hooks/useAuthMutations';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ShieldCheck, AlertCircle, Loader2, Info } from 'lucide-react';
import Link from 'next/link';

export default function AdminLoginPage() {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const loginMutation = useLoginMutation();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'admin@dfxnikah.com',
      password: 'password123',
    },
  });

  const onSubmit = (data: LoginFormValues) => {
    setErrorMsg(null);
    loginMutation.mutate(data, {
      onError: (err: Error) => {
        setErrorMsg(err.message || 'An error occurred during login');
      },
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4 font-sans text-slate-100">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-2xl">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center h-12 w-12 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-2">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold font-heading text-white">Admin Operations Portal</h1>
          <p className="text-xs text-slate-400">
            DFX Nikah Business Operations & Member Management
          </p>
        </div>

        {/* Development Configurable Mock Auth Card */}
        <div className="p-3.5 rounded-xl bg-slate-950/80 border border-emerald-500/20 text-xs text-slate-300 space-y-2">
          <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
            <Info className="h-4 w-4 shrink-0" />
            <span>Development Quick-Login</span>
          </div>
          <p className="text-[11px] text-slate-400">
            Click below to auto-fill development credentials (configurable mock authentication):
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setValue('email', 'admin@dfxnikah.com');
              setValue('password', 'password123');
            }}
            className="w-full text-xs border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 h-7"
          >
            Use admin@dfxnikah.com
          </Button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {errorMsg && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs rounded-lg flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-xs font-semibold text-slate-300">
              Admin Business Email
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="admin@dfxnikah.com"
              {...register('email')}
              className="bg-slate-950 border-slate-800 text-xs text-white placeholder-slate-500 focus:border-emerald-500"
            />
            {errors.email && (
              <p className="text-[11px] text-rose-400">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-xs font-semibold text-slate-300">
              Password
            </Label>
            <Input
              id="password"
              type="password"
              {...register('password')}
              className="bg-slate-950 border-slate-800 text-xs text-white placeholder-slate-500 focus:border-emerald-500"
            />
            {errors.password && (
              <p className="text-[11px] text-rose-400">{errors.password.message}</p>
            )}
          </div>

          <Button
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-2.5 h-auto transition-colors"
            disabled={loginMutation.isPending}
          >
            {loginMutation.isPending ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" /> Authenticating...
              </span>
            ) : (
              'Sign In to Admin Operations'
            )}
          </Button>
        </form>

        <div className="pt-2 border-t border-slate-800 text-center">
          <Link href="/super-admin/login" className="text-[11px] text-slate-400 hover:text-emerald-400 transition-colors">
            Switch to Super Admin Platform Login &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
