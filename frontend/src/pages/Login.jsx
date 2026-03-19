import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast, { Toaster } from 'react-hot-toast';
import { Eye, EyeOff, Facebook, Instagram, Twitter, Layout, CheckCircle2, XCircle } from 'lucide-react';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  // Lógica de validación
  const pass = formData.password;
  const validations = {
    hasMinLength: pass.length >= 6,
    hasLetter: /[a-zA-Z]/.test(pass),
    hasNumber: /\d/.test(pass),
    hasSpecialChar: /[!@#$%^&*(),.?":{}|<>]/.test(pass),
  };
  const isPassValid = Object.values(validations).every(Boolean);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isPassValid) {
      toast.error('La contraseña no cumple con los requisitos');
      return;
    }
    setLoading(true);
    const result = await login(formData.email, formData.password);
    if (result.success) {
      toast.success('¡Bienvenido!');
      setTimeout(() => navigate('/dashboard'), 600);
    } else {
      toast.error(result.message || 'Error de acceso');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 flex items-center justify-center p-4 relative overflow-hidden">
      <CustomToasterConfig />
      <BackgroundDecorations />

      <div className="w-full max-w-6xl grid md:grid-cols-2 gap-8 items-center relative z-10">
        
        {/* Branding */}
        <div className="text-white space-y-6 p-8 hidden md:block">
          <Logo />
          <h1 className="text-6xl font-bold tracking-tight">Welcome!</h1>
          <p className="text-slate-300 text-lg max-w-md">Manage your tasks efficiently and boost your productivity.</p>
          <button className="px-8 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full font-semibold hover:scale-105 transition-all">
            Learn More
          </button>
        </div>

        {/* Formulario */}
        <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/20">
          <h2 className="text-3xl font-bold text-white text-center mb-8">Sign in</h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <InputField 
              label="Email Address"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="your@email.com"
            />

            <div className="relative">
              <InputField 
                label="Password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-10 text-slate-300 hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            <PasswordRequirementHints 
              hints={validations} 
              visible={pass.length > 0} 
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 mt-4 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-full font-bold hover:shadow-2xl hover:scale-[1.02] transition-all disabled:opacity-50"
            >
              {loading ? 'Authenticating...' : 'Sign In'}
            </button>

            {/* Forgot Password Link */}
            <div className="text-center mt-4">
              <Link 
                to="/forgot-password" 
                className="text-sm text-cyan-400 hover:text-cyan-300 transition-colors font-medium"
              >
                Forgot your password?
              </Link>
            </div>
          </form>

          <SocialAuthButtons />

          <p className="text-center text-slate-300 mt-8 text-sm">
            Don't have an account? {' '}
            <Link to="/register" className="text-cyan-400 hover:underline font-semibold">Sign up here</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

// --- SUB-COMPONENTES ---

const PasswordRequirementHints = ({ hints, visible }) => {
  if (!visible) return null;

  const requirements = [
    { label: 'At least 6 characters', met: hints.hasMinLength },
    { label: 'Contains letters', met: hints.hasLetter },
    { label: 'Contains numbers', met: hints.hasNumber },
    { label: 'Special characters', met: hints.hasSpecialChar },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4 pt-2 animate-in fade-in slide-in-from-top-1 duration-300">
      {requirements.map((req, i) => (
        <div key={i} className="flex items-center gap-2">
          {req.met ? (
            <CheckCircle2 size={18} className="text-emerald-500" />
          ) : (
            <XCircle size={18} className="text-red-400" />
          )}
          <span className={`text-sm ${req.met ? 'text-emerald-500/90' : 'text-red-400/90'}`}>
            {req.label}
          </span>
        </div>
      ))}
    </div>
  );
};

const InputField = ({ label, ...props }) => (
  <div className="flex flex-col gap-2">
    <label className="text-white text-sm font-medium ml-1">{label}</label>
    <input
      {...props}
      className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all shadow-inner"
      required
    />
  </div>
);

const Logo = () => (
  <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center mb-6 shadow-xl">
    <Layout className="text-blue-600" size={32} />
  </div>
);

const SocialAuthButtons = () => (
  <div className="mt-8">
    <div className="relative mb-6 text-center">
      <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/10"></div></div>
      <span className="relative bg-transparent px-2 text-xs uppercase text-slate-400">Or continue with</span>
    </div>
    <div className="flex justify-center gap-4">
      {[Facebook, Instagram, Twitter].map((Icon, i) => (
        <button key={i} type="button" className="p-3 rounded-xl bg-white/5 border border-white/10 text-white hover:bg-white/20 transition-all">
          <Icon size={20} />
        </button>
      ))}
    </div>
  </div>
);

const BackgroundDecorations = () => (
  <div className="absolute inset-0 z-0 pointer-events-none">
    <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[120px]"></div>
    <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-cyan-600/20 rounded-full blur-[120px]"></div>
  </div>
);

const CustomToasterConfig = () => (
  <Toaster toastOptions={{
    style: { background: '#1e293b', color: '#fff', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)' },
  }} />
);

export default Login;