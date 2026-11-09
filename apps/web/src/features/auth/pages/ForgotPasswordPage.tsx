import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { ForgotPasswordSchema, ForgotPasswordDto } from '@elovira/contracts';
import { ArrowLeft, CheckCircle2, Mail, Loader2 } from 'lucide-react';

export const ForgotPasswordPage: React.FC = () => {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordDto>({
    resolver: zodResolver(ForgotPasswordSchema),
  });

  const onSubmit = async () => {
    setIsLoading(true);
    // Simulate recovery dispatch
    await new Promise((r) => setTimeout(r, 600));
    setIsLoading(false);
    setIsSubmitted(true);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200/80 dark:border-slate-800 p-8 sm:p-10">
      <Link
        to="/login"
        className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white font-medium mb-6 transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Login
      </Link>

      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Reset Your Password
        </h2>
        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
          Enter your registered clinic email address to receive password reset instructions.
        </p>
      </div>

      {isSubmitted ? (
        <div className="p-6 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-900/60 text-center">
          <CheckCircle2 className="h-10 w-10 text-teal-600 dark:text-teal-400 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-teal-900 dark:text-teal-200">
            Recovery Email Sent
          </h3>
          <p className="mt-1 text-xs text-teal-700 dark:text-teal-400">
            If an account exists with that address, password reset instructions have been
            dispatched.
          </p>
          <Link
            to="/login"
            className="mt-5 inline-block py-2 px-4 rounded-lg bg-teal-700 text-white text-xs font-medium hover:bg-teal-800 transition-colors"
          >
            Return to Login
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Clinic Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                placeholder="doctor@apollo-clinic.com"
                {...register('email')}
                className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500/20 bg-slate-50/50 dark:bg-slate-800/50 dark:text-white pl-10 ${
                  errors.email
                    ? 'border-red-400 focus:border-red-500'
                    : 'border-slate-200 dark:border-slate-700 focus:border-cyan-600'
                }`}
              />
              <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>
            {errors.email && (
              <p className="mt-1.5 text-xs text-red-500 font-medium">{errors.email.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 rounded-xl bg-cyan-700 hover:bg-cyan-800 text-white font-medium text-sm transition-all shadow-md shadow-cyan-900/10 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Sending Link...
              </>
            ) : (
              'Send Password Reset Link'
            )}
          </button>
        </form>
      )}
    </div>
  );
};
