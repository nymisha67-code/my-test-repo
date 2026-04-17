import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../hooks';
import { useToggle } from '../hooks';
import { validationRules } from '../schemas';
import { ROUTES } from '../constants';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import LoginIllustration from '../components/illustrations/LoginIllustration';
import { extractApiErrorMessage } from '../utils/apiError';

export default function Login() {
  const { login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { value: showPassword, toggle: togglePassword } = useToggle(false);

  useEffect(() => {
    if (typeof location.state?.message === 'string' && location.state.message) {
      setSuccessMessage(location.state.message);
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    setServerError('');
    setSuccessMessage('');

    try {
      await login(data.email, data.password);
      navigate(ROUTES.HOME);
    } catch (err) {
      setServerError(extractApiErrorMessage(err, 'Unable to login. Please check your credentials.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Illustration */}
      <div className="hidden lg:flex lg:flex-1 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 split-bg-pattern">
        <div className="w-full animate-slide-in-left">
          <LoginIllustration />
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-white lg:px-8">
        <div className="w-full max-w-md space-y-8 animate-slide-in-right">
          {/* Header */}
          <div className="text-center">
            <div className="mx-auto h-16 w-16 bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl flex items-center justify-center shadow-lg mb-6">
              <span className="text-white font-bold text-xl">P</span>
            </div>
            <h2 className="text-3xl font-bold text-secondary-900 mb-2">
              Welcome back
            </h2>
            <p className="text-secondary-600">
              Sign in to your ProManage workspace
            </p>
          </div>

          {/* Form */}
          <div className="mt-8 space-y-6">
            {successMessage && (
              <div className="p-4 bg-success-50 border border-success-200 rounded-lg animate-fade-in">
                <p className="text-sm text-success-700">{successMessage}</p>
              </div>
            )}

            {serverError && (
              <div className="p-4 bg-error-50 border border-error-200 rounded-lg animate-fade-in">
                <p className="text-sm text-error-600">{serverError}</p>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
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
                  placeholder="Enter your password"
                  className="pr-10"
                  autoComplete="current-password"
                  error={errors.password?.message}
                  {...register('password', validationRules.password)}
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

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    className="h-4 w-4 text-primary-600 border-secondary-300 rounded focus:ring-primary-500"
                  />
                  <label htmlFor="remember-me" className="ml-2 text-sm text-secondary-600">
                    Remember me
                  </label>
                </div>
                <Link
                  to={ROUTES.FORGOT_PASSWORD}
                  className="text-sm text-primary-600 hover:text-primary-500 font-medium"
                >
                  Forgot password?
                </Link>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={isSubmitting}
                className="w-full"
              >
                {isSubmitting ? 'Signing in...' : 'Sign in'}
              </Button>
            </form>

            {/* Footer */}
            <div className="text-center space-y-4">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-secondary-200" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-white text-secondary-500">or</span>
                </div>
              </div>

              <p className="text-sm text-secondary-600">
                Don't have an account?{' '}
                <Link
                  to={ROUTES.REGISTER}
                  className="font-semibold text-primary-600 hover:text-primary-500"
                >
                  Create workspace
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
