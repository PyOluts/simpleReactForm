import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { User } from '@supabase/supabase-js'; 
import { supabase } from './supabaseClient'; 

import { CharacterCreator } from './systems/dnd5e/creator/CharacterCreator';
import { CreateHome } from './app/routes/CreateHome';
import { MorkBorgPlaceholder } from './systems/morkborg/MorkBorgPlaceholder';

// 1. СХЕМА ВАЛИДАЦИИ
const authSchema = z.object({
  email: z.string().email("Некорректная почта"),
  password: z.string().optional(),
  nickName: z.string().optional(),
});

type AuthForm = z.infer<typeof authSchema>;

// --- КОМПОНЕНТ АВТОРИЗАЦИИ ---
const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [isReset, setIsReset] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors }, reset } = useForm<AuthForm>({
    resolver: zodResolver(authSchema),
  });

  useEffect(() => {
    reset();
  }, [isLogin, isReset, reset]);

  const onSubmit = async (data: AuthForm) => {
    setIsSubmitting(true);
    
    try {
      if (isReset) {
        const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
          redirectTo: window.location.origin,
        });
        if (error) throw error;
        alert("Ссылка отправлена на почту!");
        setIsReset(false);
        setIsLogin(true);
        setIsSubmitting(false);
        return;
      }

      if (isLogin) {
        if (!data.password || data.password.length < 6) {
           alert("Введите пароль (минимум 6 символов)");
           setIsSubmitting(false);
           return;
        }
        const { error } = await supabase.auth.signInWithPassword({
          email: data.email,
          password: data.password,
        });
        if (error) throw error;

      } else {
        if (!data.password || data.password.length < 6) {
           alert("Придумайте пароль (минимум 6 символов)");
           setIsSubmitting(false);
           return;
        }
        if (!data.nickName || data.nickName.length < 2) {
           alert("Введи нормальный никнейм!");
           setIsSubmitting(false);
           return;
        }
        const { data: signUpData, error } = await supabase.auth.signUp({
          email: data.email,
          password: data.password,
          options: { data: { full_name: data.nickName } }
        });
        if (error) throw error;
        
        if (signUpData.user && !signUpData.session) {
           alert(`Аккаунт создан! Подтверди почту: ${data.email}`);
           setIsLogin(true);
           setIsSubmitting(false);
           return;
        }
      }

      navigate('/landing');

    } catch (rawError) {
      const error = rawError as Error;
      console.error("Ошибка:", error);
      alert(error.message || "Произошла ошибка");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getTitle = () => {
      if (isReset) return 'ВОССТАНОВЛЕНИЕ';
      return isLogin ? 'ВХОД В СИСТЕМУ' : 'РЕГИСТРАЦИЯ';
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-900 p-4 font-sans text-slate-200">
      <div className="w-full max-w-md bg-slate-800 p-8 rounded-2xl shadow-2xl border border-slate-700">
        <h1 className="text-3xl font-black mb-2 text-center bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent uppercase tracking-wide">
          {getTitle()}
        </h1>
        <p className="text-slate-500 text-center mb-6 text-xs tracking-widest uppercase">
            DND Char Manager
        </p>
        
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          {!isLogin && !isReset && (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase ml-1">Никнейм</label>
              <input {...register('nickName')} className="bg-slate-900 border border-slate-700 p-3 text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="CyberHero" />
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase ml-1">Email</label>
            <input {...register('email')} className="bg-slate-900 border border-slate-700 p-3 text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="hero@net.com" />
            {errors.email && <span className="text-red-400 text-xs ml-1">{errors.email.message}</span>}
          </div>

          {!isReset && (
            <div className="flex flex-col gap-1.5">
               <div className="flex justify-between items-center px-1">
                    <label className="text-xs font-bold text-slate-400 uppercase">Пароль</label>
                    {isLogin && (
                        <button type="button" onClick={() => setIsReset(true)} className="text-xs text-blue-400 hover:text-blue-300">Забыл?</button>
                    )}
               </div>
              <input type="password" {...register('password')} className="bg-slate-900 border border-slate-700 p-3 text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="••••••••" />
            </div>
          )}

          <button type="submit" disabled={isSubmitting} className={`py-3 rounded-lg font-bold mt-2 text-white uppercase tracking-wider ${isSubmitting ? 'bg-slate-700' : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-lg shadow-blue-500/20'}`}>
            {isSubmitting ? '...' : isReset ? 'Выслать' : isLogin ? 'Войти' : 'Создать'}
          </button>
        </form>

        {isReset && (
            <button onClick={() => setIsReset(false)} className="w-full mt-4 text-slate-400 text-sm hover:text-white">← Назад</button>
        )}

        {!isReset && (
            <div className="mt-6 text-center">
                <button onClick={() => setIsLogin(!isLogin)} className="text-slate-400 text-sm hover:text-blue-400 transition-colors">
                    {isLogin ? <span>Нет аккаунта? <span className="font-bold text-slate-300 underline underline-offset-4">Регистрация</span></span> : <span>Уже есть аккаунт? <span className="font-bold text-slate-300 underline underline-offset-4">Войти</span></span>}
                </button>
            </div>
        )}
      </div>
    </div>
  );
};

// --- КОМПОНЕНТ ЛЕНДИНГА ---
const LandingPage = () => {
    const [user, setUser] = useState<User | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            if (!session) {
                navigate('/');
            } else {
                setUser(session.user);
            }
        });
        return () => subscription.unsubscribe();
    }, [navigate]);

    if (!user) return <div className="min-h-screen bg-slate-900 flex items-center justify-center text-slate-500">Загрузка...</div>;

    return (
        <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white p-4 animate-in fade-in duration-500">
            <div className="w-24 h-24 bg-gradient-to-tr from-blue-500 to-purple-500 rounded-full mb-6 shadow-xl shadow-blue-500/30" />
            <h1 className="text-4xl md:text-6xl font-black italic tracking-tighter text-center">
                ПРИВЕТ, <span className="text-blue-400">{user.user_metadata?.full_name || user.email?.split('@')[0]}</span>!
            </h1>
            
            {/* ДОБАВИЛИ КНОПКУ ПЕРЕХОДА К СОЗДАНИЮ */}
            <button 
              onClick={() => navigate('/create')}
              className="mt-8 px-8 py-4 bg-green-600 hover:bg-green-500 text-white rounded-xl font-bold text-xl shadow-lg shadow-green-500/30 transition-all"
            >
              + Создать Персонажа
            </button>

            <button onClick={() => supabase.auth.signOut()} className="mt-8 px-6 py-2 bg-red-500/10 border border-red-500/50 text-red-400 rounded-lg hover:bg-red-500 hover:text-white font-bold transition-all uppercase tracking-widest text-xs">
                Выйти
            </button>
        </div>
    );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AuthPage />} />
        <Route path="/landing" element={<LandingPage />} />
        {/* !!! ДОБАВИЛИ МАРШРУТ !!! */}
        <Route path="/create" element={<CreateHome />} />
<Route path="/create/dnd5e" element={<CharacterCreator />} />
<Route path="/create/morkborg" element={<MorkBorgPlaceholder />} />

      </Routes>
    </BrowserRouter>
  );
} 