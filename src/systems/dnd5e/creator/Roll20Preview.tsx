import { useMemo } from 'react';
import { useWatch } from 'react-hook-form';
import type { Control } from 'react-hook-form';

import type { CharacterFormValues } from './CharacterCreator'; // путь как у тебя

type AbilityKey = 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha';
type Abilities = Record<AbilityKey, number>;

function abilityMod(s: number): number {
  return Math.floor((s - 10) / 2);
}

function calcAC(abilities: Abilities): number {
  // пока без брони: просто 10 + DEX
  return 10 + abilityMod(abilities.dex);
}

function calcAttackBonus(abilities: Abilities, pb: number): number {
  // MVP: ближняя атака от STR
  return pb + abilityMod(abilities.str);
}

function calcDamage(abilities: Abilities) {
  // MVP: d6 + STR
  const stat = abilityMod(abilities.str);
  const sign = stat >= 0 ? '+' : '';
  return { text: `d6 ${sign}${stat}`, avg: 3.5 + stat };
}

const DEFAULT_ABILITIES: Abilities = { str: 8, dex: 8, con: 8, int: 8, wis: 8, cha: 8 };

export function Roll20Preview({
  control,
  races,
  classes,
  backgrounds,
  abilityLabel,
  ABILITY_KEYS,
  formatMod,
}: {
  control: Control<CharacterFormValues>;
  races: { index: string; name: string }[];
  classes: { index: string; name: string }[];
  backgrounds: { index: string; name: string }[];
  abilityLabel: (k: AbilityKey) => string;
  ABILITY_KEYS: AbilityKey[];
  formatMod: (score: number) => string;
}) {
  const name = useWatch({ control, name: 'name' });
  const raceIndex = useWatch({ control, name: 'raceIndex' });
  const classIndex = useWatch({ control, name: 'classIndex' });
  const backgroundIndex = useWatch({ control, name: 'backgroundIndex' });

  const abilitiesRaw = useWatch({ control, name: 'abilities' });
  const stats = useWatch({ control, name: 'stats' });

  const abilities: Abilities = abilitiesRaw ?? DEFAULT_ABILITIES;

  const raceName = races.find((r) => r.index === raceIndex)?.name ?? '—';
  const className = classes.find((c) => c.index === classIndex)?.name ?? '—';
  const bgName = backgrounds.find((b) => b.index === backgroundIndex)?.name ?? '—';

  const pb = 2; // lvl1 MVP

  const conMod = abilityMod(abilities.con);
  const dexMod = abilityMod(abilities.dex);
  const wisMod = abilityMod(abilities.wis);

  const hpMax = (stats?.hit_die ?? 0) + conMod;

  const ac = useMemo(() => calcAC(abilities), [abilities]);
  const atk = useMemo(() => calcAttackBonus(abilities, pb), [abilities, pb]);
  const dmg = useMemo(() => calcDamage(abilities), [abilities]);

  const passivePerception = 10 + wisMod;

  const roll20Text =
    `name: ${name?.trim() || 'Unnamed Hero'}\n` +
    `race: ${raceName}\n` +
    `class: ${className}\n` +
    `background: ${bgName}\n\n` +
    `strength: ${abilities.str}\n` +
    `dexterity: ${abilities.dex}\n` +
    `constitution: ${abilities.con}\n` +
    `intelligence: ${abilities.int}\n` +
    `wisdom: ${abilities.wis}\n` +
    `charisma: ${abilities.cha}\n\n` +
    `pb: ${pb}\n` +
    `ac: ${ac}\n` +
    `hp|max: ${hpMax}\n` +
    `hp: ${hpMax}\n` +
    `speed: ${stats?.speed ?? 0}\n` +
    `passive_wisdom: ${passivePerception}\n` +
    `attack_bonus: ${atk}\n` +
    `damage: ${dmg.text}\n`;

  return (
    <div className="bg-slate-800/60 p-6 rounded-xl border border-slate-600 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs text-slate-500 uppercase">Roll20 Preview</div>
          <div className="text-2xl font-bold text-slate-100">
            {name?.trim() ? name.trim() : 'Unnamed Hero'}
          </div>
          <div className="text-sm text-slate-300">
            {raceName} • {className} • {bgName}
          </div>
        </div>

        <div className="text-right">
          <div className="text-xs text-slate-500 uppercase">PB</div>
          <div className="text-xl font-mono text-emerald-300">+{pb}</div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-slate-900 border border-slate-700 rounded p-3">
          <div className="text-xs text-slate-500 uppercase">AC</div>
          <div className="text-2xl font-mono">{ac || '—'}</div>
          <div className="text-xs text-slate-500">10 + DEX</div>
        </div>

        <div className="bg-slate-900 border border-slate-700 rounded p-3">
          <div className="text-xs text-slate-500 uppercase">HP</div>
          <div className="text-2xl font-mono">{hpMax > 0 ? hpMax : '—'}</div>
          <div className="text-xs text-slate-500">
            d{stats?.hit_die || '?'} {conMod >= 0 ? '+' : ''}
            {conMod}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-700 rounded p-3">
          <div className="text-xs text-slate-500 uppercase">Initiative</div>
          <div className="text-2xl font-mono">{dexMod >= 0 ? `+${dexMod}` : dexMod}</div>
          <div className="text-xs text-slate-500">DEX mod</div>
        </div>

        <div className="bg-slate-900 border border-slate-700 rounded p-3">
          <div className="text-xs text-slate-500 uppercase">Speed</div>
          <div className="text-2xl font-mono">{stats?.speed ? `${stats.speed}` : '—'}</div>
          <div className="text-xs text-slate-500">ft.</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="bg-slate-900 border border-slate-700 rounded p-3">
          <div className="text-xs text-slate-500 uppercase">Attack</div>
          <div className="text-xl font-mono">{atk >= 0 ? `+${atk}` : atk}</div>
          <div className="text-xs text-slate-500">PB + STR (MVP)</div>
        </div>

        <div className="bg-slate-900 border border-slate-700 rounded p-3">
          <div className="text-xs text-slate-500 uppercase">Damage</div>
          <div className="text-xl font-mono">{dmg.text ?? '—'}</div>
          <div className="text-xs text-slate-500">
            avg ~ {Number.isFinite(dmg.avg) ? dmg.avg.toFixed(1) : '—'}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-700 rounded p-3">
          <div className="text-xs text-slate-500 uppercase">Passive Perception</div>
          <div className="text-xl font-mono">{passivePerception}</div>
          <div className="text-xs text-slate-500">10 + WIS mod</div>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-700 rounded p-4">
        <div className="text-xs text-slate-500 uppercase mb-2">Abilities</div>
        <div className="grid grid-cols-3 gap-2 font-mono">
          {ABILITY_KEYS.map((k) => (
            <div
              key={k}
              className="bg-slate-950/40 border border-slate-800 rounded px-3 py-2 text-center"
            >
              <div className="text-slate-300">{abilityLabel(k)}</div>
              <div className="text-lg">{abilities[k]}</div>
              <div className="text-xs text-slate-500">{formatMod(abilities[k])}</div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(roll20Text);
            } catch {
              window.prompt('Copy this:', roll20Text);
            }
          }}
          className="mt-3 px-3 py-2 rounded bg-slate-900 border border-slate-600 text-sm hover:border-slate-400"
        >
          Copy Roll20 values
        </button>

        <div className="mt-3 text-sm text-slate-300">
          <span className="text-slate-500">Saving Throws:</span>{' '}
          {stats?.saving_throws?.length ? stats.saving_throws.join(', ') : '—'}
        </div>
      </div>
    </div>
  );
}
