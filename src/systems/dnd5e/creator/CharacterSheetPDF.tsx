import { Page, Text, View, Document, StyleSheet, Font } from '@react-pdf/renderer';

// Регистрируем шрифты
Font.register({
  family: 'Roboto',
  src: 'https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Roboto/Roboto-Regular.ttf',
});
Font.register({
  family: 'RobotoBold',
  src: 'https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Roboto/Roboto-Bold.ttf',
});

// === ИСПРАВЛЕНИЕ: Описываем типы данных вместо any ===
export interface PdfData {
  name: string;
  race: string;
  class: string;
  background: string;
  abilities: {
    str: number;
    dex: number;
    con: number;
    int: number;
    wis: number;
    cha: number;
  };
  stats: {
    ac: number;
    hp: number;
    speed: number;
    hit_die: number;
  };
  skills: string[];
  equipment: string;
}

const styles = StyleSheet.create({
  page: { padding: 20, fontFamily: 'Roboto', fontSize: 9, color: '#333' },
  header: { flexDirection: 'row', marginBottom: 15, borderBottomWidth: 2, borderBottomColor: '#ccc', paddingBottom: 10 },
  headerName: { width: '40%', borderRightWidth: 1, borderColor: '#eee', paddingRight: 10 },
  nameText: { fontSize: 20, fontFamily: 'RobotoBold' },
  headerMeta: { width: '60%', flexDirection: 'row', flexWrap: 'wrap', paddingLeft: 10 },
  metaItem: { width: '33%', marginBottom: 5 },
  label: { fontSize: 6, textTransform: 'uppercase', color: '#666' },
  value: { fontSize: 9, fontFamily: 'RobotoBold' },
  container: { flexDirection: 'row', gap: 10 },
  colLeft: { width: '25%' },
  colCenter: { width: '40%' },
  colRight: { width: '35%' },
  statBox: { alignItems: 'center', marginBottom: 8, borderWidth: 1, borderColor: '#333', borderRadius: 4, padding: 4 },
  statLabel: { fontSize: 7, fontWeight: 'bold' },
  statMod: { fontSize: 16, fontFamily: 'RobotoBold', marginVertical: 2 },
  statScore: { fontSize: 8, borderTopWidth: 1, borderColor: '#ccc', width: '100%', textAlign: 'center', paddingTop: 1 },
  miniBox: { borderWidth: 1, borderColor: '#ccc', padding: 4, marginBottom: 5, borderRadius: 3, flexDirection: 'row', alignItems: 'center' },
  miniBoxValue: { fontSize: 10, fontFamily: 'RobotoBold', width: 20 },
  combatRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10, gap: 5 },
  combatBox: { borderWidth: 2, borderColor: '#333', borderRadius: 6, flexGrow: 1, height: 50, alignItems: 'center', justifyContent: 'center' },
  combatLabel: { fontSize: 6, textTransform: 'uppercase', marginTop: 2 },
  combatValue: { fontSize: 16, fontFamily: 'RobotoBold' },
  hpBox: { borderWidth: 1, borderColor: '#333', borderRadius: 4, padding: 5, marginBottom: 10 },
  sectionTitle: { fontSize: 8, fontFamily: 'RobotoBold', textTransform: 'uppercase', borderBottomWidth: 1, borderColor: '#333', marginBottom: 4 },
  attackRow: { flexDirection: 'row', borderBottomWidth: 1, borderColor: '#eee', paddingVertical: 3 },
  panel: { backgroundColor: '#f5f5f5', padding: 8, borderRadius: 4, marginBottom: 10, flexGrow: 1 },
});

const ABILITY_KEYS = ['str', 'dex', 'con', 'int', 'wis', 'cha'] as const;
function getMod(score: number) { return Math.floor((score - 10) / 2); }
function fmtMod(score: number) { const m = getMod(score); return m >= 0 ? `+${m}` : `${m}`; }

export const Roll20SheetPDF = ({ data }: { data: PdfData }) => {
  const { abilities, stats, name, race, class: className, background, skills, equipment } = data;
  
  const pb = 2;
  const passiveWis = 10 + getMod(abilities.wis);
  const strMod = getMod(abilities.str);
  const atkBonus = pb + strMod;
  const dmg = strMod;
  const dmgText = `1d6 ${dmg >= 0 ? '+' : ''}${dmg}`;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View style={styles.headerName}>
            <Text style={styles.nameText}>{name || 'Unnamed'}</Text>
            <Text style={styles.label}>Character Name</Text>
          </View>
          <View style={styles.headerMeta}>
            <View style={styles.metaItem}><Text style={styles.value}>{className} 1</Text><Text style={styles.label}>Class & Level</Text></View>
            <View style={styles.metaItem}><Text style={styles.value}>{background}</Text><Text style={styles.label}>Background</Text></View>
            <View style={styles.metaItem}><Text style={styles.value}>{name}</Text><Text style={styles.label}>Player Name</Text></View>
            <View style={styles.metaItem}><Text style={styles.value}>{race}</Text><Text style={styles.label}>Race</Text></View>
          </View>
        </View>

        <View style={styles.container}>
          <View style={styles.colLeft}>
            {ABILITY_KEYS.map((k) => (
              <View key={k} style={styles.statBox}>
                <Text style={styles.statLabel}>{k.toUpperCase()}</Text>
                <Text style={styles.statMod}>{fmtMod(abilities[k])}</Text>
                <Text style={styles.statScore}>{abilities[k]}</Text>
              </View>
            ))}
            <View style={{ ...styles.miniBox, marginTop: 10 }}>
              <Text style={styles.miniBoxValue}>{passiveWis}</Text>
              <Text style={{ fontSize: 7, color: '#555' }}>PASSIVE WISDOM</Text>
            </View>
            <View style={{ marginTop: 10 }}>
                <Text style={styles.sectionTitle}>Proficiencies</Text>
                <Text style={{ fontSize: 8 }}>{skills.join(', ') || 'None'}</Text>
            </View>
          </View>

          <View style={styles.colCenter}>
            <View style={styles.combatRow}>
              <View style={styles.combatBox}><Text style={styles.combatValue}>{stats.ac}</Text><Text style={styles.combatLabel}>AC</Text></View>
              <View style={styles.combatBox}><Text style={styles.combatValue}>{fmtMod(abilities.dex)}</Text><Text style={styles.combatLabel}>INIT</Text></View>
              <View style={styles.combatBox}><Text style={styles.combatValue}>{stats.speed}</Text><Text style={styles.combatLabel}>SPEED</Text></View>
            </View>
            <View style={styles.hpBox}>
              <Text style={styles.label}>Current Hit Points (Max: {stats.hp})</Text>
              <Text style={{ fontSize: 24, textAlign: 'center', fontFamily: 'RobotoBold' }}>{stats.hp}</Text>
            </View>
            <View>
              <Text style={styles.sectionTitle}>Attacks</Text>
              <View style={styles.attackRow}>
                <Text style={{ width: '40%', fontSize: 9 }}>Melee</Text>
                <Text style={{ width: '25%', fontSize: 9 }}>+{atkBonus}</Text>
                <Text style={{ width: '35%', fontSize: 9 }}>{dmgText}</Text>
              </View>
            </View>
             <View style={{ marginTop: 10 }}>
              <Text style={styles.sectionTitle}>Equipment</Text>
              <Text style={{ fontSize: 8 }}>{equipment || 'None'}</Text>
            </View>
          </View>

          <View style={styles.colRight}>
            <View style={{ ...styles.panel, backgroundColor: '#fff', borderWidth: 1, borderColor: '#ccc' }}>
              <Text style={styles.sectionTitle}>Features & Traits</Text>
              <Text style={{ fontSize: 8 }}>Race: {race}{'\n'}Size: Medium{'\n'}Languages: Common</Text>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
};