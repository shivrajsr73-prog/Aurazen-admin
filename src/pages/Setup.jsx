import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import { Eye, EyeOff } from 'lucide-react';

const Setup = () => {
  const [email, setEmail] = useState('preetpassi570@gmail.com');
  const [password, setPassword] = useState('Preet@9911');
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Debugging: Log Supabase configuration on mount
  useEffect(() => {
    console.log("Supabase Client initialized:", !!supabase);
    // Log the first part of the URL to ensure it's loaded correctly
    console.log("Supabase Auth URL:", supabase?.auth?.url);
  }, []);

  const handleSetup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus('Creating user...');
    setError('');

    try {
      console.log("Attempting to sign in user first with email:", email);
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInData?.user && !signInError) {
        console.log("User already exists, logged in.");
        
        // Check if they have a role in the database
        const { data: roleData, error: roleError } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', signInData.user.id)
          .maybeSingle();

        if (roleError) {
          console.error("Supabase DB Fetch Error:", roleError);
        }

        if (!roleData || !roleData.role) {
          console.log("User exists in Auth but has no role in DB. Assigning owner role...");
          setStatus('Assigning owner role to existing user...');
          const { error: insertError } = await supabase.from('user_roles').insert([
            { user_id: signInData.user.id, role: 'owner' },
          ]);

          if (insertError) {
            console.error("Supabase DB Insert Error:", insertError);
            throw new Error(`Role assignment failed: ${insertError.message}`);
          }
          console.log("Role assignment successful for existing user.");
        }

        setStatus('Account verified. Redirecting to dashboard...');
        setTimeout(() => {
          navigate('/');
        }, 1000);
        return;
      }

      console.log("Sign in failed (likely doesn't exist). Attempting to sign up...");
      // 1. Create the user in Supabase Auth
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (signUpError) {
        console.error("Supabase Auth Error:", signUpError);
        throw new Error(signUpError.message || 'Auth signup failed');
      }

      console.log("Sign up successful. User data:", data);

      const user = data?.user;
      if (!user) {
        throw new Error('User creation failed or requires email verification.');
      }

      setStatus('Assigning owner role...');
      console.log("Attempting to insert owner role for user ID:", user.id);

      // 2. Set the owner role in user_roles table
      const { error: roleError } = await supabase.from('user_roles').insert([
        { user_id: user.id, role: 'owner' },
      ]);

      if (roleError) {
        console.error("Supabase DB Insert Error:", roleError);
        throw new Error(`Role assignment failed: ${roleError.message}`);
      }

      console.log("Role assignment successful.");
      setStatus('Success! Redirecting to dashboard...');
      
      // 3. Redirect to dashboard after a short delay
      setTimeout(() => {
        navigate('/');
      }, 2000);

    } catch (err) {
      console.error("Caught Setup Error:", err);
      // If it's a network error, add a specific hint
      if (err.message === 'Failed to fetch') {
        setError('Network error (Failed to fetch). Check if the Supabase URL is correct, your project is unpaused, or if there is a CORS/ad-blocker issue.');
      } else {
        setError(err.message || 'An unexpected error occurred during setup.');
      }
      setStatus('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md p-8 bg-dark-800 rounded-2xl border border-brand-purple/50 shadow-[0_0_30px_rgba(176,38,255,0.15)] relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute -right-10 -top-10 w-32 h-32 bg-brand-purple/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -left-10 -bottom-10 w-32 h-32 bg-brand-cyan/20 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="relative z-10">
          <h1 className="text-2xl font-black text-white uppercase tracking-widest text-center mb-2">
            Initial Admin Setup
          </h1>
          <p className="text-gray-400 text-sm text-center mb-8">
            Create the first owner account for AuraX Dashboard.
          </p>

          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded-lg mb-6 text-sm font-medium">
              {error}
            </div>
          )}
          
          {status && (
            <div className="bg-brand-cyan/10 border border-brand-cyan/30 text-brand-cyan p-3 rounded-lg mb-6 text-sm font-medium">
              {status}
            </div>
          )}

          <form onSubmit={handleSetup} className="space-y-6">
            <div>
              <label className="block text-gray-400 text-sm font-bold uppercase tracking-wider mb-2">
                Admin Email
              </label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@aurawear.com"
                className="w-full bg-dark-900 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-brand-purple transition-colors"
                required 
                disabled={loading}
              />
            </div>
            
            <div>
              <label className="block text-gray-400 text-sm font-bold uppercase tracking-wider mb-2">
                Secure Password
              </label>
              <div className="relative">
                <input 
                  type={showPassword ? "text" : "password"} 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full bg-dark-900 border border-white/10 rounded-lg pl-4 pr-12 py-3 text-white focus:outline-none focus:border-brand-purple transition-colors"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                  disabled={loading}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            
            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-brand-purple text-white font-black uppercase tracking-widest py-4 rounded-lg hover:bg-brand-purple/90 transition-colors shadow-[0_0_15px_rgba(var(--accent-purple-rgb),0.2)] hover:shadow-[0_0_20px_rgba(var(--accent-purple-rgb),0.3)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Processing...' : 'Create Owner Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Setup;
