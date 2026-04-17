import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth, useToggle } from '../hooks';
import { validationRules } from '../schemas';
import { ROUTES } from '../constants';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import RegisterIllustration from '../components/illustrations/RegisterIllustration';
import { extractApiErrorMessage } from '../utils/apiError';

export default function Register() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { value: showPassword, toggle: togglePassword } = useToggle(false);
  const { value: showConfirm, toggle: toggleConfirm } = useToggle(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      organization_name: '',
      name: '',
      email: '',
      password: '',
      confirm_password: '',
    },
  });

  const password = watch('password');

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    setServerError('');

    try {
      await registerUser({
        ...data,
        organization_name: data.organization_name.trim(),
        name: data.name.trim(),
      });
      navigate(ROUTES.HOME);
    } catch (err) {
      setServerError(extractApiErrorMessage(err, 'Unable to register. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Illustration */}
      <div className="hidden lg:flex lg:flex-1 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 split-bg-pattern">
        <div className="w-full animate-slide-in-left">
          <RegisterIllustration />
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-8 bg-white lg:px-8 overflow-y-auto">
        <div className="w-full max-w-md space-y-6 animate-slide-in-right my-auto">
          {/* Header */}
          <div className="text-center">
            <div className="mx-auto h-16 w-16 bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl flex items-center justify-center shadow-lg mb-6">
              <span className="text-white font-bold text-xl">P</span>
            </div>
            <h2 className="text-3xl font-bold text-secondary-900 mb-2">
              Create your workspace
            </h2>
            <p className="text-secondary-600">
              Register your organization and become its Admin
            </p>
          </div>

          {/* Form */}
          <div className="mt-6 space-y-4">
            {serverError && (
              <div className="p-4 bg-error-50 border border-error-200 rounded-lg animate-fade-in">
                <p className="text-sm text-error-600">{serverError}</p>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input
                label="Organization name"
                placeholder="Enter your organization name"
                autoComplete="organization"
                error={errors.organization_name?.message}
                {...register('organization_name', validationRules.organizationName)}
              />

              <Input
                label="Full name"
                placeholder="Enter your full name"
                autoComplete="name"
                error={errors.name?.message}
                {...register('name', validationRules.fullName)}
              />

              <Input
                label="Email address"
                type="email"
                placeholder="Enter your email"
                autoComplete="email"
                error={errors.email?.message}
                {...register('email', validationRules.email)}
              />

              <div className="relative">
                <Input
                  label="Password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a secure password"
                  className="pr-10"
                  autoComplete="new-password"
                  error={errors.password?.message}
                  {...register('password', validationRules.passwordWithMin)}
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
                  label="Confirm password"
                  type={showConfirm ? "text" : "password"}
                  placeholder="Confirm your password"
                  className="pr-10"
                  autoComplete="new-password"
                  error={errors.confirm_password?.message}
                  {...register('confirm_password', {
                    ...validationRules.confirmPassword,
                    validate: (value) => value === password || "Passwords don't match",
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

              <div className="flex items-start">
                <input
                  id="terms"
                  name="terms"
                  type="checkbox"
                  required
                  className="h-4 w-4 text-primary-600 border-secondary-300 rounded focus:ring-primary-500 mt-1"
                />
                <label htmlFor="terms" className="ml-3 text-sm text-secondary-600">
                  I agree to the{' '}
                  <Link to="#" className="text-primary-600 hover:text-primary-500 font-medium">
                    Terms of Service
                  </Link>{' '}
                  and{' '}
                  <Link to="#" className="text-primary-600 hover:text-primary-500 font-medium">
                    Privacy Policy
                  </Link>
                </label>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={isSubmitting}
                className="w-full"
              >
                {isSubmitting ? 'Creating workspace...' : 'Create workspace'}
              </Button>
            </form>

            {/* Footer */}
            <div className="text-center space-y-3">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-secondary-200" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-white text-secondary-500">or</span>
                </div>
              </div>

              <p className="text-sm text-secondary-600">
                Already have an account?{' '}
                <Link
                  to={ROUTES.LOGIN}
                  className="font-semibold text-primary-600 hover:text-primary-500"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
