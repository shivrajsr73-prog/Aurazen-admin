import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  // Clear inputs and storage on mount to guarantee fresh fields after logout
  useEffect(() => {
    setEmail('');
    setPassword('');
    try {
      sessionStorage.clear();
      // Only remove our specific auth tokens, leave other app preferences intact
      localStorage.removeItem('supabase.auth.token');
    } catch (e) {
      console.warn('Storage clear failed:', e);
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      setError('');
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Failed to login.');
    }
  };

  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center">
      <div className="w-full max-w-md p-8 bg-dark-800 rounded-2xl border border-white/10 shadow-2xl">
        <h1 className="text-3xl font-black text-white uppercase tracking-widest text-center mb-8">
          AuraX <span className="text-brand-cyan">Admin</span>
        </h1>
        {error && <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded-lg mb-6 text-sm font-medium">{error}</div>}
        
        <form onSubmit={handleLogin} className="space-y-6" autoComplete="off">
          {/* Dummy inputs to intercept and block aggressive browser autofill algorithms */}
          <input style={{ display: 'none' }} type="text" name="prevent_autofill_email" />
          <input style={{ display: 'none' }} type="password" name="prevent_autofill_password" />

          <div>
            <label className="block text-gray-400 text-sm font-bold uppercase tracking-wider mb-2">Email</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-dark-900 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-brand-cyan transition-colors"
              required 
              autoComplete="off"
              name="admin-sec-email"
            />
          </div>
          <div>
            <label className="block text-gray-400 text-sm font-bold uppercase tracking-wider mb-2">Password</label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"} 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-dark-900 border border-white/10 rounded-lg pl-4 pr-12 py-3 text-white focus:outline-none focus:border-brand-cyan transition-colors"
                required 
                autoComplete="new-password"
                name="admin-sec-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          <button 
            type="submit"
            className="w-full bg-brand-cyan text-black font-black uppercase tracking-widest py-4 rounded-lg hover:bg-brand-cyan/90 transition-colors shadow-[0_0_15px_rgba(var(--accent-cyan-rgb),0.15)] hover:shadow-[0_0_20px_rgba(var(--accent-cyan-rgb),0.25)]"
          >
            Login to Dashboard
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
