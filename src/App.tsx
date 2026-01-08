import React from 'react';
import axios from 'axios';
import * as z from 'zod';
import { useForm } from 'react-hook-form'; // Этого не хватало
import { zodResolver } from '@hookform/resolvers/zod'; // И этого

// 1. СХЕМА (Правила)
const characterSchema = z.object({ 
   nickName: z.string().min(2, "Минимум 2 буквы").max(12, "Максимум 12 букв"),
  level: z.coerce.number().min(14).max(88),
    email: z.string().email("Некорректная почта"),
});
type CharacterForm = z.infer<typeof characterSchema>;// звужуння повіксіл проблему с ані

// 2. КОМПОНЕНТ
        export default function App() {
        
        const { 
                register, 
                handleSubmit, 
                formState: { errors } 
        } = useForm({
                resolver: zodResolver(characterSchema),
        });

    // 3. ФУНКЦИЯ ОТПРАВКИ
    // Состояние загрузки (true — отправляем, false — отдыхаем)
    const [isSubmitting, setIsSubmitting] = React.useState(false);

    const onSubmit = async (data: CharacterForm) => {
        setIsSubmitting(true); // Включаем режим загрузки
        
        try {
            // Отправляем данные на тестовый сервер
            const response = await axios.post('https://jsonplaceholder.typicode.com/posts', data);
            
            console.log("Успех! Сервер вернул:", response.data);
            alert(`Персонаж ${data.nickName} успешно сохранен в базе!`);
        } catch (error) {
            console.error("Ошибка сети:", error);
            alert("Не удалось связаться с сервером");
        } finally {
            setIsSubmitting(false); // Выключаем загрузку в любом случае (успех или ошибка)
        }
    };
    return (
        /* Этот div центрирует форму по центру экрана */
        <div className="flex items-center justify-center min-h-screen bg-slate-900 p-4">
            
            {/* А этот div создает саму карточку героя */}
            <div className="w-full max-w-md bg-slate-800 p-8 rounded-2xl shadow-2xl border border-slate-700">
                <h1 className="text-3xl font-black mb-6 text-center bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent uppercase tracking-tight">
                    Potuzno 3000
                </h1>
                
                <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
                    
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Никнейм</label>
                        <input 
                            {...register('nickName')} 
                            placeholder="Potuzno3000" 
                            className="bg-slate-900 border border-slate-700 p-3 w-full text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all" 
                        />
                        {errors.nickName && <p className="text-red-400 text-xs mt-1">{String(errors.nickName.message)}</p>}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Уровень</label>
                        <input 
                            type="number" 
                            {...register('level')} 
                            placeholder="18" 
                            className="bg-slate-900 border border-slate-700 p-3 w-full text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        />
                        {errors.level && <p className="text-red-400 text-xs mt-1">{String(errors.level.message)}</p>}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Email</label>
                        <input 
                            {...register('email')} 
                            placeholder="hero@mail.com" 
                            className="bg-slate-900 border border-slate-700 p-3 w-full text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        />
                        {errors.email && <p className="text-red-400 text-xs mt-1">{String(errors.email.message)}</p>}
                    </div>

                    <button 
                        type="submit" 
                        disabled={isSubmitting} 
                        className={`py-3 px-6 rounded-lg font-bold mt-2 transition-all shadow-lg active:scale-95 text-white
                            ${isSubmitting 
                                ? 'bg-slate-700 text-slate-500 cursor-not-allowed' 
                                : 'bg-blue-600 hover:bg-blue-500 hover:shadow-blue-500/20'}`}
                    >
                        {isSubmitting ? 'СИНХРОНИЗАЦИЯ...' : 'В БОЙ!'}
                    </button>
                </form>
            </div>
        </div>
    );
}