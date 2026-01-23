import { useEffect, useMemo } from 'react';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Roll20Preview } from './Roll20Preview';
import classesRaw from '../data/5e-SRD-Classes.json';
import racesRaw from '../data/5e-SRD-Races.json';
import backgroundsRaw from '../data/backgrounds.json';


// =====================
// SRD TYPES
// =====================
type SRDReference = {
  index: string;
  name: string;
  url?: string;
};

type SRDStartingEquipment = {
  quantity: number;
  equipment: SRDReference;
};

type SRDBackground = {
  index: string;
  name: string;
  starting_proficiencies?: SRDReference[];
  starting_equipment?: SRDStartingEquipment[];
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

// =====================
// ABILITIES
// =====================
type AbilityKey = 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha';
const ABILITY_KEYS: AbilityKey[] = ['str', 'dex', 'con', 'int', 'wis', 'cha'];

type AbilityMethod = 'standard' | 'pointbuy';

type Abilities = Record<AbilityKey, number>;
type StandardAssignments = Record<AbilityKey, number | null>;

export type CharacterFormValues = {

  name: string;
  raceIndex: string;
  classIndex: string;

  backgroundIndex: string;
  background: {
    skillProficiencies: string[];
    languages: string[];
    toolProficiencies: string[];
    equipmentText: string;
  };

  abilityMethod: AbilityMethod;

  standard: {
    assignments: StandardAssignments;
  };

  abilities: Abilities;

  stats: {
    hit_die: number;
    speed: number;
    saving_throws: string[];
  };
};

// ✅ строгая типизация данных из JSON (без any)
const classes: DndClass[] = classesRaw as DndClass[];
const races: DndRace[] = racesRaw as DndRace[];
const backgrounds: SRDBackground[] = backgroundsRaw as SRDBackground[];

const STANDARD_ARRAY: number[] = [15, 14, 13, 12, 10, 8];

function abilityLabel(k: AbilityKey): string {
  switch (k) {
    case 'str':
      return 'STR';
    case 'dex':
      return 'DEX';
    case 'con':
      return 'CON';
    case 'int':
      return 'INT';
    case 'wis':
      return 'WIS';
    case 'cha':
      return 'CHA';
  }
}

function mod(score: number): number {
  return Math.floor((score - 10) / 2);
}

function formatMod(score: number): string {
  const m = mod(score);
  return m >= 0 ? `+${m}` : `${m}`;
}

function pointBuyCost(score: number): number {
  if (score <= 8) return 0;
  if (score === 9) return 1;
  if (score === 10) return 2;
  if (score === 11) return 3;
  if (score === 12) return 4;
  if (score === 13) return 5;
  if (score === 14) return 7;
  return 9; // 15
}

function totalPointBuy(abilities: Abilities): number {
  return ABILITY_KEYS.reduce((sum, k) => sum + pointBuyCost(abilities[k]), 0);
}

export const CharacterCreator = () => {
  const { t } = useTranslation();

  const methods = useForm<CharacterFormValues>({
    defaultValues: {
      name: '',
      raceIndex: '',
      classIndex: '',

      backgroundIndex: '',
      background: {
        skillProficiencies: [],
        languages: [],
        toolProficiencies: [],
        equipmentText: '',
      },

      abilityMethod: 'standard',

      standard: {
        assignments: {
          str: null,
          dex: null,
          con: null,
          int: null,
          wis: null,
          cha: null,
        },
      },

      abilities: {
        str: 8,
        dex: 8,
        con: 8,
        int: 8,
        wis: 8,
        cha: 8,
      },

      stats: {
        hit_die: 0,
        speed: 0,
        saving_throws: [],
      },
    },
    mode: 'onChange',
  });

  const { register, control, setValue, handleSubmit } = methods;

  const selectedRaceIndex = useWatch({ control, name: 'raceIndex' });
  const selectedClassIndex = useWatch({ control, name: 'classIndex' });
  const selectedBackgroundIndex = useWatch({ control, name: 'backgroundIndex' });

  const abilityMethod = useWatch({ control, name: 'abilityMethod' });
  const standardAssignments = useWatch({ control, name: 'standard.assignments' });
  const pointBuyAbilities = useWatch({ control, name: 'abilities' });

  const usedStandardValues = useMemo(() => {
    const used = new Set<number>();
    ABILITY_KEYS.forEach((k) => {
      const v = standardAssignments?.[k];
      if (typeof v === 'number') used.add(v);
    });
    return used;
  }, [standardAssignments]);

  useEffect(() => {
    if (abilityMethod !== 'standard') return;
    ABILITY_KEYS.forEach((k) => {
      const v = standardAssignments?.[k];
      if (typeof v === 'number') setValue(`abilities.${k}`, v);
    });
  }, [abilityMethod, standardAssignments, setValue]);

  // Class -> hit die / saves
  useEffect(() => {
    if (!selectedClassIndex) return;
    const foundClass = classes.find((c) => c.index === selectedClassIndex);
    if (!foundClass) return;

    setValue('stats.hit_die', foundClass.hit_die);
    setValue('stats.saving_throws', foundClass.saving_throws.map((s) => s.name));
  }, [selectedClassIndex, setValue]);

  // Race -> speed
  useEffect(() => {
    if (!selectedRaceIndex) return;
    const foundRace = races.find((r) => r.index === selectedRaceIndex);
    if (!foundRace) return;

    setValue('stats.speed', foundRace.speed);
  }, [selectedRaceIndex, setValue]);

  // Background -> parse profs/equipment (строго типизировано)
  useEffect(() => {
    if (!selectedBackgroundIndex) {
      setValue('background.skillProficiencies', []);
      setValue('background.toolProficiencies', []);
      setValue('background.languages', []);
      setValue('background.equipmentText', '');
      return;
    }

    const bg = backgrounds.find((b) => b.index === selectedBackgroundIndex);
    if (!bg) return;

    const profNames = (bg.starting_proficiencies ?? [])
      .map((p) => p.name)
      .filter((n) => n.length > 0);

    const skillProficiencies = profNames
      .filter((n) => n.startsWith('Skill: '))
      .map((n) => n.replace('Skill: ', ''));

    const toolProficiencies = profNames.filter((n) => !n.startsWith('Skill: '));

    const equipmentText = (bg.starting_equipment ?? [])
      .map((e) => `${e.quantity}× ${e.equipment.name}`)
      .join(', ');

    setValue('background.skillProficiencies', skillProficiencies);
    setValue('background.toolProficiencies', toolProficiencies);
    setValue('background.languages', []); // позже докрутим language_options нормально
    setValue('background.equipmentText', equipmentText);
  }, [selectedBackgroundIndex, setValue]);

  // Point buy helpers
  const pbTotal = totalPointBuy(pointBuyAbilities);
  const pbLeft = 27 - pbTotal;

  function canInc(key: AbilityKey): boolean {
    const cur = pointBuyAbilities[key];
    if (cur >= 15) return false;
    const next = cur + 1;
    const delta = pointBuyCost(next) - pointBuyCost(cur);
    return pbLeft >= delta;
  }

  function canDec(key: AbilityKey): boolean {
    return pointBuyAbilities[key] > 8;
  }

  function inc(key: AbilityKey): void {
    if (!canInc(key)) return;
    setValue(`abilities.${key}`, pointBuyAbilities[key] + 1);
  }

  function dec(key: AbilityKey): void {
    if (!canDec(key)) return;
    setValue(`abilities.${key}`, pointBuyAbilities[key] - 1);
  }

  const onSubmit = (data: CharacterFormValues) => {
    const raceName = races.find((r) => r.index === data.raceIndex)?.name ?? 'Unknown';
    const className = classes.find((c) => c.index === data.classIndex)?.name ?? 'Unknown';
    const bgName = backgrounds.find((b) => b.index === data.backgroundIndex)?.name ?? 'Unknown';

    const exportData = {
      name: data.name || 'Unnamed Hero',
      race_name: raceName,
      class_name: className,
      background_name: bgName,

      ability_method: data.abilityMethod,
      abilities: data.abilities,

      stats: data.stats,
      background_details: data.background,

      meta: {
        system: 'D&D 5e',
        created_at: new Date().toISOString(),
      },
    };

    const jsonString = JSON.stringify(exportData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `${exportData.name.replace(/\s+/g, '_')}_character.json`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const bgSkills = useWatch({ control, name: 'background.skillProficiencies' });
  const bgTools = useWatch({ control, name: 'background.toolProficiencies' });
  const bgEq = useWatch({ control, name: 'background.equipmentText' });
  const finalAbilities = useWatch({ control, name: 'abilities' });

  return (
    <div className="min-h-screen bg-slate-900 text-white flex justify-center p-6">
      <FormProvider {...methods}>
        <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-2xl space-y-6">
          <h1 className="text-3xl font-bold text-center text-blue-400 mb-8">{t('app_title')}</h1>

          <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
            <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Character Name</label>
            <input
              {...register('name')}
              placeholder="Aragorn, son of Arathorn"
              className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-lg focus:border-blue-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
              <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Race</label>
              <select {...register('raceIndex')} className="w-full bg-slate-900 border border-slate-600 rounded p-2">
                <option value="">- Select -</option>
                {races.map((r) => (
                  <option key={r.index} value={r.index}>{r.name}</option>
                ))}
              </select>
            </div>

            <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
              <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Background</label>
              <select {...register('backgroundIndex')} className="w-full bg-slate-900 border border-slate-600 rounded p-2">
                <option value="">- Select -</option>
                {backgrounds.map((b) => (
                  <option key={b.index} value={b.index}>{b.name}</option>
                ))}
              </select>
            </div>

            <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
              <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Class</label>
              <select {...register('classIndex')} className="w-full bg-slate-900 border border-slate-600 rounded p-2">
                <option value="">- Select -</option>
                {classes.map((c) => (
                  <option key={c.index} value={c.index}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-slate-800/50 p-6 rounded-xl border border-dashed border-slate-600">
            <h3 className="text-xl font-bold mb-4 text-slate-300">Auto-Filled Stats</h3>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="bg-slate-900 p-3 rounded border border-slate-700">
                <div className="text-xs text-slate-500 uppercase">Hit Die</div>
                <div className="text-2xl font-mono text-green-400">d{useWatch({ control, name: 'stats.hit_die' }) || '?'}</div>
              </div>
              <div className="bg-slate-900 p-3 rounded border border-slate-700">
                <div className="text-xs text-slate-500 uppercase">Speed</div>
                <div className="text-2xl font-mono text-blue-400">{useWatch({ control, name: 'stats.speed' }) || '?'} ft.</div>
              </div>
              <div className="bg-slate-900 p-3 rounded border border-slate-700">
                <div className="text-xs text-slate-500 uppercase">Saves</div>
                <div className="text-lg font-mono text-purple-400">
                  {useWatch({ control, name: 'stats.saving_throws' })?.join(', ') || '-'}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-800/50 p-6 rounded-xl border border-dashed border-slate-600 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xl font-bold text-slate-300">Ability Scores</h3>

              <select {...register('abilityMethod')} className="bg-slate-900 border border-slate-600 rounded px-3 py-2 text-sm">
                <option value="standard">Standard Array (15,14,13,12,10,8)</option>
                <option value="pointbuy">Point Buy (27 points)</option>
              </select>
            </div>

            {abilityMethod === 'standard' && (
              <div className="space-y-3">
                <div className="text-sm text-slate-300">Assign each value once. Unused values are disabled.</div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {ABILITY_KEYS.map((k) => {
                    const current = standardAssignments?.[k];
                    return (
                      <div key={k} className="bg-slate-900 border border-slate-700 rounded p-3">
                        <div className="flex items-center justify-between">
                          <div className="font-bold">{abilityLabel(k)}</div>
                          <div className="text-slate-400 text-sm">
                            {typeof current === 'number' ? formatMod(current) : '--'}
                          </div>
                        </div>

                        <select
                          value={current === null ? '' : String(current)}
                          onChange={(e) => {
                            const v = e.target.value === '' ? null : Number(e.target.value);
                            setValue(`standard.assignments.${k}`, v);
                          }}
                          className="mt-2 w-full bg-slate-800 border border-slate-600 rounded p-2"
                        >
                          <option value="">-</option>
                          {STANDARD_ARRAY.map((v) => {
                            const disabled = usedStandardValues.has(v) && v !== current;
                            return (
                              <option key={v} value={String(v)} disabled={disabled}>
                                {v}
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {abilityMethod === 'pointbuy' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <div className="text-slate-300">Points left:</div>
                  <div className={`font-mono ${pbLeft < 0 ? 'text-red-400' : 'text-green-400'}`}>{pbLeft}/27</div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {ABILITY_KEYS.map((k) => {
                    const score = pointBuyAbilities[k];
                    return (
                      <div key={k} className="bg-slate-900 border border-slate-700 rounded p-3">
                        <div className="flex items-center justify-between">
                          <div className="font-bold">{abilityLabel(k)}</div>
                          <div className="text-slate-400 text-sm">{formatMod(score)}</div>
                        </div>

                        <div className="mt-2 flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => dec(k)}
                            disabled={!canDec(k)}
                            className="px-3 py-1 rounded bg-slate-800 border border-slate-600 disabled:opacity-40"
                          >
                            -
                          </button>

                          <div className="text-2xl font-mono">{score}</div>

                          <button
                            type="button"
                            onClick={() => inc(k)}
                            disabled={!canInc(k)}
                            className="px-3 py-1 rounded bg-slate-800 border border-slate-600 disabled:opacity-40"
                          >
                            +
                          </button>
                        </div>

                        <div className="mt-2 text-xs text-slate-500">cost: {pointBuyCost(score)}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="text-sm text-slate-300 pt-2 border-t border-slate-700">
              <div className="font-bold mb-2">Final Abilities</div>
              <div className="grid grid-cols-3 gap-2 font-mono">
                {ABILITY_KEYS.map((k) => (
                  <div key={k} className="bg-slate-900 border border-slate-700 rounded px-3 py-2 text-center">
                    {abilityLabel(k)} {finalAbilities[k]} ({formatMod(finalAbilities[k])})
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-slate-800/50 p-6 rounded-xl border border-dashed border-slate-600">
            <h3 className="text-xl font-bold mb-4 text-slate-300">Background</h3>
            <div className="space-y-2 text-sm text-slate-200">
              <div><span className="text-slate-500">Skills:</span> {bgSkills?.join(', ') || '-'}</div>
              <div><span className="text-slate-500">Tools:</span> {bgTools?.join(', ') || '-'}</div>
              <div><span className="text-slate-500">Equipment:</span> {bgEq || '-'}</div>
            </div>
          </div>
                <Roll20Preview
  control={control}
  races={races}
  classes={classes}
  backgrounds={backgrounds}
  abilityLabel={abilityLabel}
  ABILITY_KEYS={ABILITY_KEYS}
  formatMod={formatMod}
/>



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



