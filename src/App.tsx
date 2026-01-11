import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { supabase } from './supabaseClient'; // <--- Убедись, что файл существует

// 1. СХЕМА ВАЛИДАЦИИ
const authSchema = z.object({
  email: z.string().email("Некорректная почта"),
  // Пароль делаем опциональным в схеме, чтобы он не мешал при "Сбросе пароля".
  // Но мы проверим его вручную при Входе и Регистрации.
  password: z.string().optional(),
  nickName: z.string().optional(),
});

type AuthForm = z.infer<typeof authSchema>;

// --- КОМПОНЕНТ АВТОРИЗАЦИИ ---
const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [isReset, setIsReset] = useState(false); // Режим восстановления пароля
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors }, reset } = useForm<AuthForm>({
    resolver: zodResolver(authSchema),
  });

  // Очистка формы при переключении режимов
  useEffect(() => {
    reset();
  }, [isLogin, isReset, reset]);

  const onSubmit = async (data: AuthForm) => {
    setIsSubmitting(true);
    
    try {
      // === 1. ЛОГИКА СБРОСА ПАРОЛЯ ===
      if (isReset) {
        const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
            // Сюда вернется юзер после клика. Можно указать просто localhost:3000
            redirectTo: window.location.origin, 
        });

        if (error) {
            alert("Ошибка сброса: " + error.message);
        } else {
            alert("Ссылка для сброса пароля отправлена на почту!\nПроверьте входящие и папку Спам.");
            setIsReset(false); // Возвращаем на экран входа
            setIsLogin(true);
        }
        setIsSubmitting(false);
        return; // Стоп
      }

      // === 2. ЛОГИКА ВХОДА ===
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

        if (error) {
          alert("Ошибка входа: " + error.message); 
          setIsSubmitting(false);
          return;
        }
        // Если ошибок нет — код пойдет ниже к навигации

      } else {
        // === 3. ЛОГИКА РЕГИСТРАЦИИ ===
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

        if (error) {
          alert("Ошибка регистрации: " + error.message);
          setIsSubmitting(false);
          return;
        }

        // ПРОВЕРКА ПОДТВЕРЖДЕНИЯ ПОЧТЫ
        // Если user создан, но session нет — значит Supabase ждет подтверждения email
        if (signUpData.user && !signUpData.session) {
             alert("Аккаунт успешно создан! 🚀\n\nМы отправили письмо на " + data.email + ".\nПожалуйста, подтвердите почту перед входом.");
             setIsLogin(true); // Переключаем на вкладку входа
             setIsSubmitting(false);
             return; // ВАЖНО: Не пускаем дальше на LandingPage
        }
      }

      // Сюда попадаем только при успешном ВХОДЕ
      console.log("Доступ разрешен. Летим на базу...");
      navigate('/landing');

    } catch (err) {
      console.error("Критическая ошибка:", err);
      alert("Ошибка приложения");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Текст заголовка
  const getTitle = () => {
      if (isReset) return 'ВОССТАНОВЛЕНИЕ';
      return isLogin ? 'ВХОД В СИСТЕМУ' : 'РЕГИСТРАЦИЯ';
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-900 p-4 font-sans">
      <div className="w-full max-w-md bg-slate-800 p-8 rounded-2xl shadow-2xl border border-slate-700">
        <h1 className="text-3xl font-black mb-2 text-center bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent uppercase">
          {getTitle()}
        </h1>
        <p className="text-slate-500 text-center mb-6 text-sm">POTUZNO 3000 EDITION</p>
        
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          
          {/* Поле Никнейм (только регистрация) */}
          {!isLogin && !isReset && (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase ml-1">Никнейм</label>
              <input {...register('nickName')} className="bg-slate-900 border border-slate-700 p-3 text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Potuzno3000" />
              {errors.nickName && <span className="text-red-400 text-xs">{errors.nickName.message}</span>}
            </div>
          )}

          {/* Поле Email (всегда) */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase ml-1">Email</label>
            <input {...register('email')} className="bg-slate-900 border border-slate-700 p-3 text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="hero@mail.com" />
            {errors.email && <span className="text-red-400 text-xs">{errors.email.message}</span>}
          </div>

          {/* Поле Пароль (скрыто при восстановлении) */}
          {!isReset && (
            <div className="flex flex-col gap-1.5">
               <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-slate-400 uppercase ml-1">Пароль</label>
                    {/* Кнопка "Забыл пароль" только при входе */}
                    {isLogin && (
                        <button type="button" onClick={() => setIsReset(true)} className="text-xs text-blue-400 hover:text-blue-300 transition-colors">
                            Забыл пароль?
                        </button>
                    )}
               </div>
              <input type="password" {...register('password')} className="bg-slate-900 border border-slate-700 p-3 text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="••••••" />
              {errors.password && <span className="text-red-400 text-xs">{errors.password.message}</span>}
            </div>
          )}

          <button type="submit" disabled={isSubmitting} className={`py-3 rounded-lg font-bold mt-2 transition-all text-white ${isSubmitting ? 'bg-slate-700' : 'bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-500/20'}`}>
            {isSubmitting ? 'ЗАГРУЗКА...' : isReset ? 'ВЫСЛАТЬ ССЫЛКУ' : isLogin ? 'ВОЙТИ' : 'СОЗДАТЬ АККАУНТ'}
          </button>
        </form>

        {/* Кнопка "Назад" при восстановлении */}
        {isReset && (
            <button onClick={() => setIsReset(false)} className="w-full mt-4 text-slate-400 text-sm hover:text-white transition-colors">
                Вернуться назад
            </button>
        )}

        {/* Переключатель Вход <-> Регистрация */}
        {!isReset && (
            <button onClick={() => setIsLogin(!isLogin)} className="w-full mt-4 text-slate-400 text-sm hover:text-white transition-colors">
            {isLogin ? 'Нет аккаунта? Зарегистрируйся' : 'Уже есть аккаунт? Войди'}
            </button>
        )}
      </div>
    </div>
  );
};

// --- КОМПОНЕНТ ЛЕНДИНГА ---
const LandingPage = () => {
    const [userEmail, setUserEmail] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        const checkUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                navigate('/');
            } else {
                setUserEmail(user.email || "Боец");
            }
        }
        checkUser();
    }, [navigate]);

    return (
        <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white animate-in fade-in duration-700">
            <div className="w-20 h-20 bg-blue-500 rounded-full mb-4 animate-bounce" />
            <h1 className="text-5xl font-black italic tracking-tighter">ПРИВЕТ, {userEmail}!</h1>
            <p className="mt-4 text-slate-400">Ты успешно вошел в систему.</p>
            <button 
                onClick={async () => { await supabase.auth.signOut(); navigate('/'); }}
                className="mt-8 px-6 py-2 bg-red-600 rounded hover:bg-red-700 font-bold transition-colors"
            >
                ВЫЙТИ
            </button>
        </div>
    );
}

// --- ГЛАВНЫЙ КОМПОНЕНТ ---
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AuthPage />} />
        <Route path="/landing" element={<LandingPage />} />
      </Routes>
    </BrowserRouter>
  );
}