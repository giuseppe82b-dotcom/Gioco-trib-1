import { Improvement, Player, Tribe, GameLog } from './types';

// Default list of 40 epic tribal names for players
export const DEFAULT_PLAYER_NAMES = [
  "Thorg", "Lyra", "Grog", "Kala", "Taran", "Sari", "Vahn", "Brena", 
  "Roran", "Dara", "Torin", "Mora", "Zane", "Vera", "Odin", "Freya", 
  "Loki", "Thor", "Kratos", "Atreus", "Ymir", "Surtr", "Barl", "Zog",
  "Ulf", "Gerta", "Sven", "Astrid", "Rollo", "Bjorn", "Floki", "Helga",
  "Ugga", "Harek", "Erika", "Leif", "Sigrid", "Ivar", "Ragnar", "Frida"
];

// 6 Tribe Templates
export interface TribeTemplate {
  name: string;
  color: string;
  borderClass: string;
  bgClass: string;
  textClass: string;
  badgeClass: string;
  bannerEmoji: string;
}

export const TRIBE_TEMPLATES: TribeTemplate[] = [
  {
    name: "Tribù del Fuoco 🔥",
    color: "#ef4444", // Red-500
    borderClass: "border-red-500",
    bgClass: "bg-red-500/10 hover:bg-red-500/20",
    textClass: "text-red-400",
    badgeClass: "bg-red-500/20 text-red-300 border-red-500/30",
    bannerEmoji: "🌋"
  },
  {
    name: "Tribù dell'Acqua 💧",
    color: "#3b82f6", // Blue-500
    borderClass: "border-blue-500",
    bgClass: "bg-blue-500/10 hover:bg-blue-500/20",
    textClass: "text-blue-400",
    badgeClass: "bg-blue-500/20 text-blue-300 border-blue-500/30",
    bannerEmoji: "🌊"
  },
  {
    name: "Tribù della Terra 🗻",
    color: "#10b981", // Emerald-500
    borderClass: "border-emerald-500",
    bgClass: "bg-emerald-500/10 hover:bg-emerald-500/20",
    textClass: "text-emerald-400",
    badgeClass: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    bannerEmoji: "🌳"
  },
  {
    name: "Tribù dell'Aria ⚡",
    color: "#f59e0b", // Amber-500
    borderClass: "border-amber-500",
    bgClass: "bg-amber-500/10 hover:bg-amber-500/20",
    textClass: "text-amber-400",
    badgeClass: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    bannerEmoji: "🌪️"
  },
  {
    name: "Tribù delle Ombre 🌌",
    color: "#a855f7", // Purple-500
    borderClass: "border-purple-500",
    bgClass: "bg-purple-500/10 hover:bg-purple-500/20",
    textClass: "text-purple-400",
    badgeClass: "bg-purple-500/20 text-purple-300 border-purple-500/30",
    bannerEmoji: "🔮"
  },
  {
    name: "Tribù del Sole ☀️",
    color: "#f97316", // Orange-500
    borderClass: "border-orange-500",
    bgClass: "bg-orange-500/10 hover:bg-orange-500/20",
    textClass: "text-orange-400",
    badgeClass: "bg-orange-500/20 text-orange-300 border-orange-500/30",
    bannerEmoji: "⚔️"
  }
];

// Initial Improvements Pool
export const INITIAL_IMPROVEMENTS: Improvement[] = [
  // TECH improvements (Cost: Stone + Gold, Give points)
  {
    id: "tech_irrigation",
    name: "Sistemi di Irrigazione 🌊",
    type: "tech",
    cost: { gold: 3, metal: 0, stone: 5 },
    bonus: 15,
    description: "Migliora l'agricoltura. Fornisce +15 punti."
  },
  {
    id: "tech_writing",
    name: "Alfabeto e Scrittura 📜",
    type: "tech",
    cost: { gold: 5, metal: 0, stone: 8 },
    bonus: 25,
    description: "Consente l'archiviazione del sapere. Fornisce +25 punti."
  },
  {
    id: "tech_wheel",
    name: "La Ruota Dentata ⚙️",
    type: "tech",
    cost: { gold: 6, metal: 0, stone: 10 },
    bonus: 30,
    description: "Rivoluziona il trasporto e la manifattura. Fornisce +30 punti."
  },
  {
    id: "tech_calendar",
    name: "Calendario Solare 🗓️",
    type: "tech",
    cost: { gold: 8, metal: 0, stone: 12 },
    bonus: 40,
    description: "Permette di prevedere le stagioni. Fornisce +40 punti."
  },
  {
    id: "tech_masonry",
    name: "Architettura in Pietra 🏛️",
    type: "tech",
    cost: { gold: 10, metal: 0, stone: 15 },
    bonus: 50,
    description: "Costruisci monumenti immortali. Fornisce +50 punti."
  },

  // MILITARY improvements (Cost: Metal + Gold, Give Battle bonus & points)
  {
    id: "mil_spears",
    name: "Lance Temprate 🗡️",
    type: "military",
    cost: { gold: 3, metal: 5, stone: 0 },
    bonus: 1, // Battle bonus
    description: "Punte indurite con il fuoco. +1 ai dadi in battaglia e +10 punti."
  },
  {
    id: "mil_shields",
    name: "Scudi Rinforzati 🛡️",
    type: "military",
    cost: { gold: 5, metal: 8, stone: 0 },
    bonus: 2, // Battle bonus
    description: "Scudi in legno rivestiti di rame. +2 ai dadi in battaglia e +15 punti."
  },
  {
    id: "mil_tactics",
    name: "Tattiche di Falange 👥",
    type: "military",
    cost: { gold: 6, metal: 12, stone: 0 },
    bonus: 3, // Battle bonus
    description: "Unione e sincronia dei guerrieri. +3 ai dadi in battaglia e +20 punti."
  },
  {
    id: "mil_bronze",
    name: "Armi in Bronzo ⚔️",
    type: "military",
    cost: { gold: 8, metal: 15, stone: 0 },
    bonus: 4, // Battle bonus
    description: "Fusione del rame e stagno. +4 ai dadi in battaglia e +25 punti."
  },
  {
    id: "mil_siege",
    name: "Catapulte d'Assedio ☄️",
    type: "military",
    cost: { gold: 12, metal: 20, stone: 0 },
    bonus: 6, // Battle bonus
    description: "Colossi di legno e metallo per abbattere mura. +6 ai dadi in battaglia e +45 punti."
  }
];

// Function to generate new developments when decades pass
export function generateDecadeImprovements(decadeCount: number): Improvement[] {
  const seed = decadeCount * 3;
  return [
    {
      id: `tech_decade_${decadeCount}_1`,
      name: `Filosofia Naturale 🌌 (${decadeCount}0 Turni)`,
      type: "tech",
      cost: { gold: 12 + seed, metal: 0, stone: 18 + seed },
      bonus: 60 + seed * 2,
      description: "Comprensione delle leggi dell'universo. Fornisce molti punti."
    },
    {
      id: `tech_decade_${decadeCount}_2`,
      name: `Codice delle Leggi ⚖️ (${decadeCount}0 Turni)`,
      type: "tech",
      cost: { gold: 10 + seed, metal: 0, stone: 20 + seed },
      bonus: 65 + seed * 2,
      description: "Un impero basato sulle regole e armonia civica. Fornisce molti punti."
    },
    {
      id: `mil_decade_${decadeCount}_3`,
      name: `Armatura a Piastre 🏋️ (${decadeCount}0 Turni)`,
      type: "military",
      cost: { gold: 15 + seed, metal: 22 + seed, stone: 0 },
      bonus: 5,
      description: "La difesa impenetrabile in acciaio. +5 ai dadi in battaglia."
    }
  ];
}

// 8 Interesting Tribal Events with localized descriptions
export interface GameEventTemplate {
  title: string;
  description: string;
  trigger: (tribe: Tribe) => {
    updatedTribe: Tribe;
    logMessage: string;
  };
}

export const TRIBAL_EVENTS: GameEventTemplate[] = [
  {
    title: "Capotribù Malato 🤢",
    description: "Il capotribù è molto malato! Il potere passa temporaneamente ad un altro membro carismatico della tribù per guidare la riscossa.",
    trigger: (tribe) => {
      const updated = { ...tribe };
      if (updated.players.length > 1 && updated.chieftainId) {
        // Find current chieftain index
        const currentChief = updated.players.find(p => p.id === updated.chieftainId);
        const nonChiefs = updated.players.filter(p => p.id !== updated.chieftainId);
        if (nonChiefs.length > 0) {
          const randomIndex = Math.floor(Math.random() * nonChiefs.length);
          const tempChief = nonChiefs[randomIndex];
          
          // Switch chieftain roles
          updated.players = updated.players.map(p => {
            if (p.id === updated.chieftainId) return { ...p, isChieftain: false, role: "Anziano Malato" };
            if (p.id === tempChief.id) return { ...p, isChieftain: true, role: "Capotribù Reggente" };
            return p;
          });
          updated.chieftainId = tempChief.id;
          
          return {
            updatedTribe: updated,
            logMessage: `Il capotribù ${currentChief?.name || ""} si è ammalato gravemente! Il potere passa a ${tempChief.name} come Capotribù Reggente.`
          };
        }
      }
      return {
        updatedTribe: tribe,
        logMessage: "Il capotribù ha avuto un lieve malore ma ha stretto i denti ed è rimasto in carica."
      };
    }
  },
  {
    title: "Terremoto Devastante! 🌋",
    description: "Un tremendo terremoto scuote le terre! Tutto è stato distrutto. La tribù perde 10 punti oro per la ricostruzione e salta il prossimo turno.",
    trigger: (tribe) => {
      const updated = { ...tribe };
      updated.resources = {
        ...updated.resources,
        gold: Math.max(0, updated.resources.gold - 10)
      };
      updated.skippedTurnsCount = 1;
      return {
        updatedTribe: updated,
        logMessage: "Disastro naturale! Un terremoto colpisce la tribù: perdono 10 oro e salteranno il prossimo turno."
      };
    }
  },
  {
    title: "Raccolto Abbondante 🌽",
    description: "Un anno climatico miracoloso favorisce il raccolto. Il capotribù organizza un festival e ottiene cibo supplementare (+12 Cibo)!",
    trigger: (tribe) => {
      const updated = { ...tribe };
      updated.resources = {
        ...updated.resources,
        food: updated.resources.food + 12
      };
      return {
        updatedTribe: updated,
        logMessage: "Festa del Raccolto! La tribù festeggia un'annata strepitosa guadagnando +12 Cibo."
      };
    }
  },
  {
    title: "Miniera d'Oro Scoperta 🪙",
    description: "I minatori scoprono un ricco filone sotterraneo d'oro puro! La tribù guadagna +15 Oro.",
    trigger: (tribe) => {
      const updated = { ...tribe };
      updated.resources = {
        ...updated.resources,
        gold: updated.resources.gold + 15
      };
      return {
        updatedTribe: updated,
        logMessage: "Filone d'oro scovato nelle caverne! La tesoreria della tribù sale di +15 Oro."
      };
    }
  },
  {
    title: "Meteorite di Ferro Celeste ☄️",
    description: "Un meteorite metallico impatta vicino al villaggio. I fabbri forgiano armi divine con il metallo stellare (+10 Metallo)!",
    trigger: (tribe) => {
      const updated = { ...tribe };
      updated.resources = {
        ...updated.resources,
        metal: updated.resources.metal + 10
      };
      return {
        updatedTribe: updated,
        logMessage: "Stella cadente d'acciaio! I fabbri ricavano +10 Metallo purissimo dal meteorite."
      };
    }
  },
  {
    title: "Rivolta Interna 😠",
    description: "C'è maretta nel villaggio! I cittadini protestano per la scarsità di risorse. Il capotribù spende 5 oro per placare le folle.",
    trigger: (tribe) => {
      const updated = { ...tribe };
      const cost = Math.min(5, updated.resources.gold);
      updated.resources = {
        ...updated.resources,
        gold: updated.resources.gold - cost
      };
      return {
        updatedTribe: updated,
        logMessage: `Rivolta sventata! Il capotribù distribuisce ${cost} monete d'oro per riportare l'ordine.`
      };
    }
  },
  {
    title: "Pietra degli Antichi 🪨",
    description: "Trovato un antico cerchio megalitico. Sbloccata energia spirituale e pietre preziose (+10 Pietra)!",
    trigger: (tribe) => {
      const updated = { ...tribe };
      updated.resources = {
        ...updated.resources,
        stone: updated.resources.stone + 10
      };
      return {
        updatedTribe: updated,
        logMessage: "Altare antico profanato con successo: i cavatori estraggono +10 Pietra sacra."
      };
    }
  },
  {
    title: "Nomade Randagio 🏕️",
    description: "Un viandante smarrito bussa alle porte della tribù chiedendo asilo. Il capotribù accoglie il nuovo membro!",
    trigger: (tribe) => {
      const updated = { ...tribe };
      const newId = `player_nomad_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
      const randomNames = ["Kaelen", "Morrigan", "Garrick", "Saskia", "Bront", "Kira", "Orion"];
      const chosenName = randomNames[Math.floor(Math.random() * randomNames.length)];
      
      const newPlayer: Player = {
        id: newId,
        name: `${chosenName} il Viandante`,
        isChieftain: false,
        role: "Cacciatore Nomade"
      };
      
      updated.players = [...updated.players, newPlayer];
      return {
        updatedTribe: updated,
        logMessage: `Benvenuto straniero! ${newPlayer.name} si unisce stabilmente alla tribù.`
      };
    }
  }
];

// Helper to determine starting coordinates on a 10x10 board for N tribes
export function getStartingCoordinates(tribeIndex: number, totalTribes: number): { row: number, col: number } {
  // Balanced layout positions for up to 6 players on a 10x10 board from 0..9
  const positions = [
    { row: 1, col: 1 }, // Top-left
    { row: 8, col: 8 }, // Bottom-right
    { row: 1, col: 8 }, // Top-right
    { row: 8, col: 1 }, // Bottom-left
    { row: 4, col: 4 }, // Center-ish
    { row: 5, col: 8 }, // Right-mid
  ];
  return positions[tribeIndex % positions.length];
}

export interface InteractiveEventChoice {
  text: string;
  costDescription: string;
  effect: (tribe: Tribe) => {
    updatedTribe: Tribe;
    consequenceText: string;
    logText: string;
  };
}

export interface InteractiveEvent {
  id: string;
  title: string;
  description: string;
  icon: string;
  choices: InteractiveEventChoice[];
}

export const EXCLUSIVE_IMPROVEMENTS: Improvement[] = [
  // Tribù del Fuoco 🔥
  {
    id: "exc_fire_forge",
    name: "Santuario del Magma 🌋 [Fuoco]",
    type: "military",
    cost: { gold: 4, metal: 10, stone: 0 },
    bonus: 5,
    description: "Sblocca fucine vulcaniche sottomesse. +5 dadi in battaglia e +15 punti.",
    exclusiveTo: "Tribù del Fuoco 🔥"
  },
  {
    id: "exc_fire_pyre",
    name: "Altare della Fiamma Sacra 🔥 [Fuoco]",
    type: "tech",
    cost: { gold: 6, metal: 0, stone: 10 },
    bonus: 50,
    description: "Bracieri perpetui che rincuorano il villaggio. Fornisce +50 punti.",
    exclusiveTo: "Tribù del Fuoco 🔥"
  },
  // Tribù dell'Acqua 💧
  {
    id: "exc_water_ship",
    name: "Galee da Guerra Marittime ⚓ [Acqua]",
    type: "military",
    cost: { gold: 4, metal: 12, stone: 0 },
    bonus: 5,
    description: "Navi d'assalto cinetiche corazzate di bronzo. +5 dadi in battaglia.",
    exclusiveTo: "Tribù dell'Acqua 💧"
  },
  {
    id: "exc_water_canal",
    name: "Sistemi d'irrigazione Regali 🌊 [Acqua]",
    type: "tech",
    cost: { gold: 6, metal: 0, stone: 12 },
    bonus: 55,
    description: "Distribuzione idrica controllata dei fiumi regali. Fornisce +55 punti.",
    exclusiveTo: "Tribù dell'Acqua 💧"
  },
  // Tribù della Terra 🗻
  {
    id: "exc_earth_wall",
    name: "Bastione di Granito 🏰 [Terra]",
    type: "military",
    cost: { gold: 5, metal: 10, stone: 0 },
    bonus: 4,
    description: "Scudi sormontati da lamelle di granito. +4 dadi in battaglia.",
    exclusiveTo: "Tribù della Terra 🗻"
  },
  {
    id: "exc_earth_monument",
    name: "Monumento dei Megaliti 🗿 [Terra]",
    type: "tech",
    cost: { gold: 5, metal: 0, stone: 15 },
    bonus: 65,
    description: "Fondo cerimoniale scolpito nella sacra argilla grezza. Fornisce +65 punti.",
    exclusiveTo: "Tribù della Terra 🗻"
  },
  // Tribù dell'Aria ⚡
  {
    id: "exc_air_arrows",
    name: "Frecce del Fulmine 🏹 [Aria]",
    type: "military",
    cost: { gold: 6, metal: 8, stone: 0 },
    bonus: 5,
    description: "Dardi scagliati con la forza del vento teso. +5 dadi in battaglia.",
    exclusiveTo: "Tribù dell'Aria ⚡"
  },
  {
    id: "exc_air_tower",
    name: "Osservatorio del Vento 🌪️ [Aria]",
    type: "tech",
    cost: { gold: 4, metal: 0, stone: 10 },
    bonus: 45,
    description: "Pinnacolo che decifra correnti e variazioni astrali. Fornisce +45 punti.",
    exclusiveTo: "Tribù dell'Aria ⚡"
  },
  // Tribù delle Ombre 🌌
  {
    id: "exc_shadow_daggers",
    name: "Lame dell'Eclissi 🗡️ [Ombre]",
    type: "military",
    cost: { gold: 8, metal: 10, stone: 0 },
    bonus: 5,
    description: "Daghe d'osso infuse di resina velenosa silvestre. +5 dadi in battaglia.",
    exclusiveTo: "Tribù delle Ombre 🌌"
  },
  {
    id: "exc_shadow_shrine",
    name: "Cattedrale delle Tenebre 🔮 [Ombre]",
    type: "tech",
    cost: { gold: 5, metal: 0, stone: 12 },
    bonus: 55,
    description: "Altare che racchiude leggende primordiali di mezzanotte. Fornisce +55 punti.",
    exclusiveTo: "Tribù delle Ombre 🌌"
  },
  // Tribù del Sole ☀️
  {
    id: "exc_sun_chariots",
    name: "Carri di Guerra Solari 🏎️ [Sole]",
    type: "military",
    cost: { gold: 5, metal: 14, stone: 0 },
    bonus: 6,
    description: "Formazioni cinetiche veloci decorate con oro brillante. +6 dadi in battaglia.",
    exclusiveTo: "Tribù del Sole ☀️"
  },
  {
    id: "exc_sun_obelisk",
    name: "Obelisco dell'Alba ☀️ [Sole]",
    type: "tech",
    cost: { gold: 8, metal: 0, stone: 12 },
    bonus: 60,
    description: "Grande guglia che riflette la prima luce del sole. Fornisce +60 punti.",
    exclusiveTo: "Tribù del Sole ☀️"
  }
];

export const INTERACTIVE_EVENTS: InteractiveEvent[] = [
  {
    id: "event_diplomatic_crisis",
    title: "Crisi Geopolitica dei Confini 🤝",
    description: "I delegati dei clan indipendenti che confinano con le tue capanne accusano la tua tribù di profanare le foreste d'argilla sacra. Chiedono risarcimenti o vi sarà guerra.",
    icon: "🤝",
    choices: [
      {
        text: "Offri 8 Oro e scuse formali alla delegazione (Pacifico)",
        costDescription: "Consuma 8 Oro. Incrementa Morale (+15) e Stabilità (+15).",
        effect: (tribe) => {
          const goldCost = Math.min(tribe.resources.gold, 8);
          return {
            updatedTribe: {
              ...tribe,
              resources: { ...tribe.resources, gold: tribe.resources.gold - goldCost },
              morale: Math.min(100, tribe.morale + 15),
              stability: Math.min(100, tribe.stability + 15)
            },
            consequenceText: `Hai pagato ${goldCost} Oro ristabilendo la diplomazia ufficiale. Il tuo popolo è sollevato!`,
            logText: `Trattato rinnovato con diplomazia pagando ${goldCost} oro.`
          };
        }
      },
      {
        text: "Rivendica il predominio territoriale con la forza (Militare)",
        costDescription: "Nessun costo immediato. Ottieni +3 Metallo dalle guarnigioni, perdi 25 Stabilità.",
        effect: (tribe) => {
          return {
            updatedTribe: {
              ...tribe,
              resources: { ...tribe.resources, metal: tribe.resources.metal + 3 },
              stability: Math.max(0, tribe.stability - 25)
            },
            consequenceText: "Hai scacciato gli emissari urlando minacce. I soldati recuperano 3 metallo di guarnigione, ma la stabilità politica crolla di 25 punti!",
            logText: "Gesta autoritarie di espansione: scacciati messaggeri neutrali, rischio di tensioni interne."
          };
        }
      },
      {
        text: "Ignora superbamente la reclamazione (Negligente)",
        costDescription: "Perdi 20 Morale a causa della paura di imboscate esterne.",
        effect: (tribe) => {
          return {
            updatedTribe: {
              ...tribe,
              morale: Math.max(0, tribe.morale - 20)
            },
            consequenceText: "Non rispondi alla pergamena solenne. Il popolo teme ritorsioni nelle boscaglie: il morale di fazione crolla di 20 punti.",
            logText: "Ignorata minaccia diplomatica. Terrore silenzioso tra le capanne dei cacciatori."
          };
        }
      }
    ]
  },
  {
    id: "event_ancient_sarcophagus",
    title: "Il Sarcofago Primordiale Sepolto ⚰️",
    description: "Durante gli scavi di una miniera di pietra, i tuoi lavoratori dissotterrano un sarcofago inciso con antiche rune di maledizione. I sacerdoti intimano di non toccare il riposo degli avi.",
    icon: "⚰️",
    choices: [
      {
        text: "Forza il sigillo del sarcofago alla ricerca di preziosi (Avido)",
        costDescription: "Nessun costo. Ottieni +15 Oro, ma perdi 25 Morale per il sacrilegio.",
        effect: (tribe) => {
          return {
            updatedTribe: {
              ...tribe,
              resources: { ...tribe.resources, gold: tribe.resources.gold + 15 },
              morale: Math.max(0, tribe.morale - 25)
            },
            consequenceText: "Nel sarcofago trovate preziosi manufatti dorati (+15 Oro)! Tuttavia, una forte scossa e sussurri spettrali abbattono il morale dei lavoratori (-25 Morale).",
            logText: "Profanato sarcofago pagano per recuperare 15 oro rutilante. Terrore ancestrale."
          };
        }
      },
      {
        text: "Riconsacra il tumulo con mura cerimoniali (Pio)",
        costDescription: "Consuma 5 Pietra. Incrementa Morale (+20) e Stabilità (+15).",
        effect: (tribe) => {
          const stoneCost = Math.min(tribe.resources.stone, 5);
          return {
            updatedTribe: {
              ...tribe,
              resources: { ...tribe.resources, stone: tribe.resources.stone - stoneCost },
              morale: Math.min(100, tribe.morale + 20),
              stability: Math.min(100, tribe.stability + 15)
            },
            consequenceText: `Hai speso ${stoneCost} Pietra per blindare la tomba degli avi e onorarla. Un'aria di pace e benedizione pervade il villaggio (+20 Morale, +15 Stabilità).`,
            logText: `Protetta la cripta con templi votivi di sicurezza spendendo ${stoneCost} pietra.`
          };
        }
      }
    ]
  },
  {
    id: "event_conspirators",
    title: "Traditori e Dispacci Segreti 🕵️",
    description: "Le sentinelle intercettano un cittadino eminente mentre inviava una mappa delle vostre difese metalliche a una tribù rivale. I consiglieri ne esigono la punizione.",
    icon: "🕵️",
    choices: [
      {
        text: "Esecuzione pubblica esemplare sulla piazza (Pugno di Ferro)",
        costDescription: "Incrementa Stabilità (+25), riduce Morale (-15) per l'efferatezza.",
        effect: (tribe) => {
          return {
            updatedTribe: {
              ...tribe,
              stability: Math.min(100, tribe.stability + 25),
              morale: Math.max(0, tribe.morale - 15)
            },
            consequenceText: "L'esecuzione immediata reinstaura un ordine assoluto (+25 Stabilità). I fedeli approvano, ma la ferocia dell'atto spaventa la popolazione ordinaria (-15 Morale).",
            logText: "Traditore giustiziato pubblicamente con rigore. Stabilità assicurata nel sangue."
          };
        }
      },
      {
        text: "Confisca i beni e condannalo all'esilio perpetuo (Clemente)",
        costDescription: "Ottieni +6 Cibo e +6 Oro requisiti. Incrementa Morale (+15).",
        effect: (tribe) => {
          return {
            updatedTribe: {
              ...tribe,
              resources: {
                ...tribe.resources,
                food: tribe.resources.food + 6,
                gold: tribe.resources.gold + 6
              },
              morale: Math.min(100, tribe.morale + 15)
            },
            consequenceText: "I beni del traditore vengono requisiti (+6 Cibo, +6 Oro) ed egli viene scacciato a vita nel deserto. Il popolo elogia la tua saggia clemenza (+15 Morale).",
            logText: "Espulso cospiratore e confiscato il suo patrimonio per nutrire la piazza."
          };
        }
      }
    ]
  },
  {
    id: "event_great_plague",
    title: "Epidemia di Morbo Silvestre 🤢",
    description: "Uno strano morbo contagioso colpisce le greggi e si diffonde tra i granai. La sofferenza è palpabile e le madri invocano cure ancestrali.",
    icon: "🤢",
    choices: [
      {
        text: "Applica una stretta quarantena dei granai (Autoritario)",
        costDescription: "Perdi 6 Cibo per l'isolamento delle scorte. Ricevi +15 Stabilità per l'efficacia sanitaria.",
        effect: (tribe) => {
          const foodCost = Math.min(tribe.resources.food, 6);
          return {
            updatedTribe: {
              ...tribe,
              resources: { ...tribe.resources, food: tribe.resources.food - foodCost },
              stability: Math.min(100, tribe.stability + 15)
            },
            consequenceText: `Hai bloccato la circolazione carovaniera sacrificando ${foodCost} Cibo, impedendo la diffusione del focolaio (+15 Stabilità).`,
            logText: `Stretta quarantena dei magazzini sanitari superata spendendo ${foodCost} cibo.`
          };
        }
      },
      {
        text: "Sostieni i riti dei medici con oro cerimoniale (Spirituale)",
        costDescription: "Spendi 8 Oro per donazioni mediche sacerdotali. Ottieni +25 Morale.",
        effect: (tribe) => {
          const goldCost = Math.min(tribe.resources.gold, 8);
          return {
            updatedTribe: {
              ...tribe,
              resources: { ...tribe.resources, gold: tribe.resources.gold - goldCost },
              morale: Math.min(100, tribe.morale + 25)
            },
            consequenceText: `I sacerdoti usano ${goldCost} Oro per balsami risananti ed essenze spirituali. Il morale sale al massimo storico (+25 Morale) nei cieli dello spirito.`,
            logText: `Spesi ${goldCost} oro in balsamazioni collettive e riti risanti.`
          };
        }
      },
      {
        text: "Non intervenire e lascia che la natura decida (Negligenza)",
        costDescription: "Crollo di Morale (-25) e Stabilità (-25). Un membro casuale si ammala ed esce dalla tribù.",
        effect: (tribe) => {
          const updatedPlayers = [...tribe.players];
          let removedName = "";
          if (updatedPlayers.length > 2) {
            // Find index of non-chieftain, or random
            const idx = updatedPlayers.findIndex(p => !p.isChieftain);
            if (idx !== -1) {
              removedName = updatedPlayers[idx].name;
              updatedPlayers.splice(idx, 1);
            }
          }
          return {
            updatedTribe: {
              ...tribe,
              players: updatedPlayers,
              morale: Math.max(0, tribe.morale - 25),
              stability: Math.max(0, tribe.stability - 25)
            },
            consequenceText: `Hai abbandonato le popolazioni al loro destino selvaggio. Stabilità e morale crollano drammaticamente di 25 punti.${removedName ? ` Il cittadino ${removedName} socconde all'infezione ed esula per sempre di fazione.` : ""}`,
            logText: "Inerzia totale dinanzi all'epidemia di fazione: lutto civile e diserzioni."
          };
        }
      }
    ]
  }
];

