import React from 'react';
import axios from 'axios';
import * as z from 'zod';
import { useForm } from 'react-hook-form'; // Этого не хватало
import { zodResolver } from '@hookform/resolvers/zod'; // И этого

// 1. СХЕМА (Правила)
const characterSchema = z.object({ 
  nickName: z.string().min(2, "Минимум 2 буквы").max(12, "Максимум 12 букв"),
  level: z.coerce.number().min(1).max(88),
  email: z.string().email("Некорректная почта"),
});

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

  const onSubmit = async (data: any) => {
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
    <div className="p-10 bg-gray-900 min-h-screen text-white">
      <h1 className="text-2xl mb-4">Регистрация Героя</h1>
      
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 max-w-xs">
        
        {/* Поле НИКНЕЙМ */}
        <div>
          <label className="text-sm text-gray-400">Никнейм</label>
          <input 
            {...register('nickName')} 
            placeholder="Nagibator3000" 
            className="border p-2 w-full text-black rounded" 
          />
          {errors.nickName && <p className="text-red-500 text-sm mt-1">{String(errors.nickName.message)}</p>}
        </div>

        {/* Поле УРОВЕНЬ */}
        <div>
          <label className="text-sm text-gray-400">Уровень</label>
          <input 
            type="number" 
            {...register('level')} 
            placeholder="1" 
            className="border p-2 w-full text-black rounded"
          />
          {errors.level && <p className="text-red-500 text-sm mt-1">{String(errors.level.message)}</p>}
        </div>

        {/* Поле EMAIL */}
        <div>
          <label className="text-sm text-gray-400">Email</label>
          <input 
            {...register('email')} 
            placeholder="hero@mail.com" 
            className="border p-2 w-full text-black rounded"
          />
          {errors.email && <p className="text-red-500 text-sm mt-1">{String(errors.email.message)}</p>}
        </div>

        <button 
  type="submit" 
  disabled={isSubmitting} // Блокируем кнопку, пока идет запрос
  className={`${isSubmitting ? 'bg-gray-500' : 'bg-blue-600 hover:bg-blue-500'} text-white p-2 rounded mt-2 transition`}
>
  {isSubmitting ? 'Отправка...' : 'Создать персонажа'}
</button>
      </form>
    </div>
  );
}