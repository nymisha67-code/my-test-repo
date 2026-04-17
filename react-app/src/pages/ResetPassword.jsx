import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { authService } from '../services';
import { validationRules } from '../schemas';
import { ROUTES } from '../constants';
import { useToggle } from '../hooks';
import { extractApiErrorMessage } from '../utils/apiError';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const { value: showPassword, toggle: togglePassword } = useToggle(false);
  const { value: showConfirm, toggle: toggleConfirm } = useToggle(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      new_password: '',
      confirm_password: '',
    },
  });

  const newPassword = watch('new_password');
  const isMissingToken = !token;

  const onSubmit = async (data) => {
    if (isMissingToken) {
      setServerError('This reset link is invalid. Request a new password reset email.');
      return;
    }

    setIsSubmitting(true);
    setServerError('');

    try {
      await authService.resetPassword(token, data.new_password, data.confirm_password);

      navigate(ROUTES.LOGIN, {
        state: { message: 'Password reset successfully. Please log in with your new password.' }
      });
    } catch (err) {
      setServerError(extractApiErrorMessage(err, 'An error occurred while resetting your password.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="mx-auto h-16 w-16 bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl flex items-center justify-center shadow-lg mb-6">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-secondary-900 mb-2">
            Reset your password
          </h2>
          <p className="text-secondary-600">
            Enter your new password below.
          </p>
        </div>

        <div className="mt-8 space-y-6">
          {serverError && (
            <div className="p-4 bg-error-50 border border-error-200 rounded-lg">
              <p className="text-sm text-error-600">{serverError}</p>
            </div>
          )}

          {isMissingToken && !serverError && (
            <div className="p-4 bg-error-50 border border-error-200 rounded-lg">
              <p className="text-sm text-error-600">
                This reset link is missing its token. Request a new password reset email.
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="relative">
              <Input
                label="New password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter new password"
                className="pr-10"
                disabled={isMissingToken}
                error={errors.new_password?.message}
                {...register('new_password', validationRules.passwordWithMin)}
              />
              <button
                type="button"
                onClick={togglePassword}
                className="absolute right-3 top-9 text-secondary-400 hover:text-secondary-600 focus:outline-none"
              >
                {showPassword ? (
                  <EyeSlashIcon className="h-5 w-5" />
                ) : (
                  <EyeIcon className="h-5 w-5" />
                )}
              </button>
            </div>

            <div className="relative">
              <Input
                label="Confirm new password"
                type={showConfirm ? "text" : "password"}
                placeholder="Confirm new password"
                className="pr-10"
                disabled={isMissingToken}
                error={errors.confirm_password?.message}
                {...register('confirm_password', {
                  ...validationRules.confirmPassword,
                  validate: (value) => value === newPassword || "Passwords don't match",
                })}
              />
              <button
                type="button"
                onClick={toggleConfirm}
                className="absolute right-3 top-9 text-secondary-400 hover:text-secondary-600 focus:outline-none"
              >
                {showConfirm ? (
                  <EyeSlashIcon className="h-5 w-5" />
                ) : (
                  <EyeIcon className="h-5 w-5" />
                )}
              </button>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={isSubmitting}
              disabled={isMissingToken}
              className="w-full"
            >
              {isSubmitting ? 'Resetting...' : 'Reset password'}
            </Button>
          </form>

          <div className="text-center">
            <Link
              to={ROUTES.LOGIN}
              className="text-sm text-secondary-600 hover:text-secondary-900 font-medium"
            >
              Remember your password? Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
