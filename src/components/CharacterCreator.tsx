import { useEffect } from 'react';
import { useForm, useWatch, FormProvider } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
// Импортируем скачанные JSON
import classesRaw from '../data/5e-SRD-Classes.json';
import racesRaw from '../data/5e-SRD-Races.json';

// === ТИПИЗАЦИЯ ===
type CharacterFormValues = {
  name: string;
  raceIndex: string;
  classIndex: string;
  stats: {
    hit_die: number;
    speed: number;
    saving_throws: string[];
  };
};

type DndClass = {
  index: string;
  name: string;
  hit_die: number;
  saving_throws: { name: string }[];
};

type DndRace = {
  index: string;
  name: string;
  speed: number;
  alignment: string;
};

export const CharacterCreator = () => {
  const { t } = useTranslation();
  
  // ИСПРАВЛЕНИЕ 1: Добавили <CharacterFormValues>, чтобы форма знала типы
  const methods = useForm<CharacterFormValues>({
    defaultValues: {
      name: '',
      raceIndex: '', 
      classIndex: '',
      stats: {
        hit_die: 0,
        speed: 0,
        saving_throws: [] as string[]
      }
    }
  });

  const { register, control, setValue, handleSubmit } = methods;

  // === СЛЕЖКА ЗА ИЗМЕНЕНИЯМИ ===
  const selectedRaceIndex = useWatch({ control, name: 'raceIndex' });
  const selectedClassIndex = useWatch({ control, name: 'classIndex' });

  // 1. Логика Класса
  useEffect(() => {
    if (!selectedClassIndex) return;
    const foundClass = (classesRaw as DndClass[]).find(c => c.index === selectedClassIndex);

    if (foundClass) {
      setValue('stats.hit_die', foundClass.hit_die);
      const saves = foundClass.saving_throws.map(s => s.name);
      setValue('stats.saving_throws', saves);
    }
  }, [selectedClassIndex, setValue]);

  // 2. Логика Расы
  useEffect(() => {
    if (!selectedRaceIndex) return;
    const foundRace = (racesRaw as DndRace[]).find(r => r.index === selectedRaceIndex);
    
    if (foundRace) {
      setValue('stats.speed', foundRace.speed);
    }
  }, [selectedRaceIndex, setValue]);

  // === ФУНКЦИЯ СКАЧИВАНИЯ ФАЙЛА ===
  // ИСПРАВЛЕНИЕ 2: Убрали Record<string...>, теперь тут чистый тип формы
  const onSubmit = (data: CharacterFormValues) => {
    // 1. Собираем красивые данные для JSON
    const exportData = {
      name: data.name || "Unnamed Hero",
      race: racesRaw.find(r => r.index === data.raceIndex)?.name || "Unknown",
      class: classesRaw.find(c => c.index === data.classIndex)?.name || "Unknown",
      stats: data.stats,
      meta: {
        system: "D&D 5e",
        created_at: new Date().toISOString()
      }
    };

    // 2. Превращаем в строку
    const jsonString = JSON.stringify(exportData, null, 2);

    // 3. Создаем Blob (файл в памяти)
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    // 4. Создаем ссылку и кликаем по ней
    const link = document.createElement("a");
    link.href = url;
    // Имя файла: HeroName_character.json (пробелы меняем на _)
    const safeName = exportData.name.replace(/\s+/g, '_'); 
    link.download = `${safeName}_character.json`;
    
    document.body.appendChild(link);
    link.click();

    // 5. Убираем за собой
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white flex justify-center p-6">
      <FormProvider {...methods}>
        <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-2xl space-y-6">
          
          <h1 className="text-3xl font-bold text-center text-blue-400 mb-8">{t('app_title')}</h1>

          {/* ВВОД ИМЕНИ */}
          <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
            <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Character Name</label>
            <input 
              {...register('name')} 
              placeholder="Aragorn, son of Arathorn"
              className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-lg focus:border-blue-500 outline-none"
            />
          </div>

          {/* БЛОК ВЫБОРА */}
          <div className="grid grid-cols-2 gap-4">
            {/* Выбор Расы */}
            <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
              <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Race</label>
              <select {...register('raceIndex')} className="w-full bg-slate-900 border border-slate-600 rounded p-2">
                <option value="">- Select -</option>
                {racesRaw.map((r) => (
                  <option key={r.index} value={r.index}>{r.name}</option>
                ))}
              </select>
            </div>

            {/* Выбор Класса */}
            <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
              <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Class</label>
              <select {...register('classIndex')} className="w-full bg-slate-900 border border-slate-600 rounded p-2">
                <option value="">- Select -</option>
                {classesRaw.map((c) => (
                  <option key={c.index} value={c.index}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* БЛОК ПРЕДПРОСМОТРА */}
          <div className="bg-slate-800/50 p-6 rounded-xl border border-dashed border-slate-600">
            <h3 className="text-xl font-bold mb-4 text-slate-300">Auto-Filled Stats</h3>
            <div className="grid grid-cols-3 gap-4 text-center">
              
              <div className="bg-slate-900 p-3 rounded border border-slate-700">
                <div className="text-xs text-slate-500 uppercase">Hit Die</div>
                <div className="text-2xl font-mono text-green-400">
                  d{useWatch({ control, name: 'stats.hit_die' }) || '?'}
                </div>
              </div>

              <div className="bg-slate-900 p-3 rounded border border-slate-700">
                <div className="text-xs text-slate-500 uppercase">Speed</div>
                <div className="text-2xl font-mono text-blue-400">
                  {useWatch({ control, name: 'stats.speed' }) || '?'} ft.
                </div>
              </div>

              <div className="bg-slate-900 p-3 rounded border border-slate-700">
                <div className="text-xs text-slate-500 uppercase">Saves</div>
                <div className="text-lg font-mono text-purple-400">
                  {useWatch({ control, name: 'stats.saving_throws' })?.join(', ') || '-'}
                </div>
              </div>

            </div>
          </div>

          <button 
            type="submit" 
            className="w-full bg-gradient-to-r from-green-600 to-emerald-600 py-4 rounded-xl font-bold text-lg hover:from-green-500 hover:to-emerald-500 shadow-lg shadow-green-900/20 transition-all transform active:scale-95"
          >
            Download JSON 📥
          </button>

        </form>
      </FormProvider>
    </div>
  );
};