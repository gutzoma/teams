import { useState, Suspense } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { Eye, EyeOff, LogIn } from 'lucide-react'
import toast from 'react-hot-toast'
import { Canvas } from '@react-three/fiber'
import { Stars } from '@react-three/drei'
import { login } from '../api/api'

export default function Login() {
  const navigate = useNavigate()
  const [loading,  setLoading]  = useState(false)
  const [showPass, setShowPass] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm()

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      const res = await login(data)
      localStorage.setItem('sb_token', res.data.token)
      localStorage.setItem('sb_user',  JSON.stringify(res.data.user))
      toast.success('¡Bienvenido, ' + res.data.user.username + '!')
      navigate('/admin')
    } catch (err) {
      toast.error(err?.message ?? 'Credenciales inválidas')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#050a14] flex items-center justify-center relative overflow-hidden">
      {/* Starfield */}
      <div className="absolute inset-0">
        <Canvas camera={{ position: [0, 0, 1] }}>
          <Stars radius={100} depth={60} count={2000} factor={4} saturation={0} fade speed={0.5} />
        </Canvas>
      </div>

      {/* Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px]
                      bg-brand-600/10 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md mx-4"
      >
        <div className="glass-card p-8">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-brand-600 flex items-center justify-center mx-auto mb-4
                            shadow-xl shadow-brand-600/40">
              <span className="text-3xl">⚾</span>
            </div>
            <h1 className="font-display text-3xl gradient-text tracking-widest">SOLOBEIS</h1>
            <p className="text-white/40 text-sm mt-1">Panel de Administración</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Email */}
            <div>
              <label className="form-label">Email o Usuario</label>
              <input
                type="text"
                placeholder="admin@solobeis.com"
                className="form-input"
                {...register('email', { required: 'Este campo es requerido' })}
              />
              {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="form-label">Contraseña</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="form-input pr-10"
                  {...register('password', { required: 'La contraseña es requerida' })}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 transition-colors"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary justify-center py-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="spinner w-5 h-5 border-2" />
              ) : (
                <>
                  <LogIn size={18} />
                  Iniciar Sesión
                </>
              )}
            </button>
          </form>

          <p className="text-center text-white/20 text-xs mt-6">
            Credenciales por defecto: admin@solobeis.com / password
          </p>
        </div>
      </motion.div>
    </div>
  )
}
