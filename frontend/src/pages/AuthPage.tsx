import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';


interface AuthResponse {
  token: string;
}

function AuthPage() {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();


  const loginMutation = useMutation<AuthResponse, Error, { email: string; password: string }>({
    mutationFn: (credentials) => api.post('/auth/login', credentials).then(res => res.data),
    onSuccess: (data) => {
      localStorage.setItem('authToken', data.token);
      navigate('/'); // Redirect to dashboard on success
    },
  });

  const signupMutation = useMutation<AuthResponse, Error, { name: string; email: string; password: string }>({
    mutationFn: (userData) => api.post('/auth/register', userData).then(res => res.data),
    onSuccess: (data) => {
      localStorage.setItem('authToken', data.token);
      navigate('/'); // Redirect to dashboard on success
    },
  });


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoginMode) {
      loginMutation.mutate({ email, password });
    } else {
      signupMutation.mutate({ name, email, password });
    }
  };

  const toggleMode = () => {
    setIsLoginMode(prevMode => !prevMode);
    loginMutation.reset();
    signupMutation.reset();
  };

  const isPending = loginMutation.isPending || signupMutation.isPending;
  const error = loginMutation.error || signupMutation.error;

  return (

    <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-950">

      <div className="w-full max-w-md p-8 space-y-6 bg-white dark:bg-gray-900 rounded-lg shadow-xl border border-transparent dark:border-gray-800">

        <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-gray-50">
          {isLoginMode ? 'Welcome Back!' : 'Create an Account'}
        </h2>
        <h2 className="text-sm font-semibold text-center text-gray-900 dark:text-gray-50">
          {isLoginMode ? 'Enter your credentials to access School Payment Microservice' : 'Create an Account to access School Payment Microservice'}
        </h2>
        <form className="space-y-6" onSubmit={handleSubmit}>
          {!isLoginMode && (
            <div>

              <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Full Name</label>

              <input
                id="name" type="text" value={name} onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-3 py-2 mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 dark:text-gray-50"
              />
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email address</label>
            <input
              id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              required autoComplete="email"
              className="w-full px-3 py-2 mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 dark:text-gray-50"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Password</label>
            <input
              id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              required autoComplete="current-password"
              className="w-full px-3 py-2 mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 dark:text-gray-50"
            />
          </div>

          <div>

            <button
              type="submit" disabled={isPending}
              className="w-full px-4 py-2 text-sm font-medium text-white bg-indigo-600 dark:bg-indigo-500 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 dark:hover:bg-indigo-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400 dark:disabled:bg-indigo-800 disabled:cursor-not-allowed"
            >
              {isPending ? 'Processing...' : (isLoginMode ? 'Sign in' : 'Create Account')}
            </button>
          </div>
          {error && (

            <p className="text-sm text-center text-red-600 dark:text-red-400">
              An error occurred: {error.message}
            </p>
          )}
        </form>


        <p className="text-sm text-center text-gray-600 dark:text-gray-400">
          {isLoginMode ? "Don't have an account?" : "Already have an account?"}
          <button onClick={toggleMode} className="ml-1 font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300">
            {isLoginMode ? 'Sign Up' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  );
}

export default AuthPage;
