import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast, { Toaster } from 'react-hot-toast';
import { Eye, EyeOff, CheckCircle2, XCircle } from 'lucide-react';

// --- Sub-componente para Inputs ---
const FormInput = ({ label, type, value, onChange, placeholder, children, ...props }) => (
  <div className="w-full">
    <label className="block text-white text-sm font-medium mb-2">{label}</label>
    <div className="relative">
      <input
        {...props}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-4 py-3 bg-white/20 backdrop-blur-sm border border-white/30 rounded-xl text-white placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all"
      />
      {children}
    </div>
  </div>
);

const Register = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const { register } = useAuth();
  const navigate = useNavigate();

  // Definición de reglas de validación
  const passwordRules = [
    { label: 'At least 6 characters', valid: formData.password.length >= 6 },
    { label: 'Contains letters', valid: /[a-zA-Z]/.test(formData.password) },
    { label: 'Contains numbers', valid: /\d/.test(formData.password) },
    { label: 'Special characters', valid: /[!@#$%^&*(),.?":{}|<>]/.test(formData.password) },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validación rápida antes de enviar
    const firstError = passwordRules.find(rule => !rule.valid);
    if (formData.name.trim().length < 2) return toast.error('Name too short');
    if (firstError) return toast.error(firstError.label);

    setLoading(true);
    const result = await register(formData.name, formData.email, formData.password);
    
    if (result.success) {
      toast.success('¡Cuenta creada exitosamente! ');
      toast.dismiss();
      setTimeout(() => navigate('/login'), 1500);
    } else {
      toast.error(result.message || 'Error al crear la cuenta');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 flex items-center justify-center p-4 relative overflow-hidden">
      <Toaster position="top-center" />

      <div className="w-full max-w-5xl grid md:grid-cols-2 gap-8 items-center relative z-10">
        {/* Lado Izquierdo: Info (Podrías extraerlo a <AuthHero />) */}
        <div className="text-white space-y-6 p-8 hidden md:block">
          <h1 className="text-6xl font-bold">Join Us!</h1>
          <p className="text-slate-300 text-lg">Create your account and start organizing your tasks.</p>
        </div>

        {/* Lado Derecho: Formulario */}
        <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/20">
          <h2 className="text-3xl font-bold text-white text-center mb-8">Create Account</h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <FormInput 
              label="Full Name" 
              placeholder="John Doe" 
              value={formData.name} 
              onChange={(val) => setFormData({...formData, name: val})} 
              required 
            />
            
            <FormInput 
              label="Email" 
              type="email" 
              placeholder="mail@example.com" 
              value={formData.email} 
              onChange={(val) => setFormData({...formData, email: val})} 
              required 
            />

            <FormInput 
              label="Password" 
              type={showPassword ? 'text' : 'password'} 
              value={formData.password} 
              onChange={(val) => setFormData({...formData, password: val})} 
              required
            >
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 hover:text-white"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </FormInput>

            {/* Hints Dinámicos */}
            {formData.password.length > 0 && (
              <div className="grid grid-cols-2 gap-2 mt-2">
                {passwordRules.map((rule, i) => (
                  <div key={i} className={`flex items-center gap-2 text-[10px] ${rule.valid ? 'text-green-400' : 'text-red-400'}`}>
                    {rule.valid ? <CheckCircle2 size={17} /> : <XCircle size={17} />}
                    {rule.label}
                  </div>
                ))}
              </div>
            )}

            <button
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-full font-semibold hover:scale-105 transition-transform disabled:opacity-50"
            >
              {loading ? 'Processing...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-slate-300 mt-6 text-sm">
            Already have an account? <Link to="/login" className="text-cyan-400 font-semibold">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;