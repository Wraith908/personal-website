import type {
    PatronEntry,
    PatronCategory
} from './models/DataEntry';

type AlignmentGroup =
    'good' | 'neutral' | 'evil' | 'unknown';

type AlignmentProfile =
    Record<AlignmentGroup, number>;

const alignmentProfiles: Record<string, AlignmentProfile> = {
    Character: {
        good: 25, neutral: 25, evil: 25, unknown: 25
    },
    Hero: {
        good: 62, neutral: 17, evil: 3, unknown: 18
    },
    Villain: {
        good: 2, neutral: 15, evil: 67, unknown: 16
    },
    Lackey: {
        good: 7, neutral: 22, evil: 50, unknown: 21
    },
    Sidekick: {
        good: 35, neutral: 25, evil: 15, unknown: 25
    }
};

export function alignmentGroup(
    patron: PatronEntry
): AlignmentGroup {
    const alignment =
        patron.alignment?.trim().toUpperCase();

    switch (alignment) {
        case 'LG':
        case 'NG':
        case 'CG':
            return 'good';

        case 'LN':
        case 'NN':
        case 'TN':
        case 'N':
        case 'CN':
            return 'neutral';

        case 'LE':
        case 'NE':
        case 'CE':
            return 'evil';

        default:
            return 'unknown';
    }
}

// Explicit category overrides take precedence.
// These mappings retain the original type descriptions.
const namedCategories: Record<string, PatronCategory> = {
    'lolth': 'deity',
    'blibdoolpoolp': 'deity',
    'maglubiyet': 'deity',
    'dendar': 'elder-evil',
    'meershaulk': 'deity',
    'sseth': 'deity',
    'queen titania': 'fey',
    'queen of air and darkness': 'fey',
    'strahd von zarovich': 'undead',
    'xanathar': 'aberration',
    'acererak': 'undead',
    'kas': 'undead',
    'primus': 'legendary',
    'kolyarut': 'legendary',
    'lady of pain': 'legendary',
    'zaerith menyar-ag-gith': 'legendary',
    'amlaruil moonflower': 'legendary'
};

export function patronCategory(
    patron: PatronEntry
): PatronCategory {
    if (patron.category) {
        return patron.category;
    }

    const name = patron.text.trim().toLowerCase();
    const type = patron.type?.trim().toLowerCase() ?? '';

    if (type === 'god') return 'deity';
    if (type === 'demigod') return 'demigod';
    if (type === 'faction') return 'faction';

    if (namedCategories[name]) {
        return namedCategories[name];
    }

    const description =
        type === 'patron' || !type ? name : type;

    if (/dracolich|lich\b|vampire|undead/.test(description))
        return 'undead';

    if (/archduke|archduchess|duke of|duchess of|devil|demon|fiend|succubus|incubus|yugoloth/.test(description))
        return 'fiend';

    if (/elder evil|chained god/.test(description))
        return 'elder-evil';

    if (/genie|djinni|efreet|marid|dao\b/.test(description))
        return 'genie';

    if (/elemental/.test(description))
        return 'elemental';

    if (/dragon|greatwyrm/.test(description))
        return 'dragon';

    if (/archfey|fey\b|hag\b|summer queen|gloaming queen/.test(description))
        return 'fey';

    if (/angel|deva\b|planetar|solar\b|celestial|ki-rin|unicorn/.test(description))
        return 'celestial';

    if (/beholder|aboleth|morkoth|mind flayer|aberration/.test(description))
        return 'aberration';

    if (/legendary mage|wizard|archmage/.test(description))
        return 'mage';

    if (/artificer|alchemist/.test(description))
        return 'artisan';

    if (/legendary|ancient elf|ancient dwarf|warlord/.test(description))
        return 'legendary';

    if (/^(nature|the sun|the moon|mother earth|the sea)$/.test(name))
        return 'nature';

    return 'unknown';
}

const classPreferences: Record<
    string, PatronCategory[]
> = {
    cleric: ['deity', 'demigod', 'celestial'],
    paladin: ['deity', 'celestial', 'faction'],
    warlock: [
        'fiend', 'fey', 'celestial', 'elder-evil',
        'aberration', 'undead', 'genie', 'elemental'
    ],
    druid: ['nature', 'fey', 'elemental'],
    ranger: ['nature', 'faction', 'fey'],
    wizard: ['mage', 'elder-evil', 'legendary'],
    sorcerer: ['dragon', 'elemental', 'celestial'],
    artificer: ['artisan', 'mage'],
    bard: ['legendary', 'fey', 'deity'],
    rogue: ['faction', 'legendary'],
    fighter: ['legendary', 'faction', 'deity'],
    barbarian: ['nature', 'legendary', 'elemental'],
    monk: ['legendary', 'deity', 'faction']
};

const warlockPreferences: Record<
    string, PatronCategory[]
> = {
    archfey: ['fey'],
    fiend: ['fiend'],
    'great old one': ['elder-evil', 'aberration'],
    celestial: ['celestial'],
    genie: ['genie'],
    undead: ['undead'],
    undying: ['undead'],
    fathomless: ['aberration', 'elemental']
};

function warlockCategories(
    className: string
): PatronCategory[] | undefined {
    const name = className.toLowerCase();

    if (!/\bwarlock\b/.test(name)) return undefined;

    for (const [subclass, categories] of
        Object.entries(warlockPreferences)) {
        if (name.includes(subclass)) {
            return categories;
        }
    }

    return undefined;
}

export function compatibilityWeight(
    patron: PatronEntry,
    className: string
): number {
    const name = className.toLowerCase();
    const category = patronCategory(patron);

    const subclass = warlockCategories(name);

    if (subclass) {
        if (subclass.includes(category)) return 12;
        if (category === 'unknown') return 0.5;
        return 0.15;
    }

    for (const [baseClass, categories] of
        Object.entries(classPreferences)) {
        const pattern = new RegExp(
            `\\b${baseClass}\\b`
        );

        if (pattern.test(name)) {
            return categories.includes(category)
                ? 3
                : 1;
        }
    }

    return 1;
}

export function patronWeights(
    patrons: readonly PatronEntry[],
    charType: string,
    className: string
): number[] {
    const profile =
        alignmentProfiles[charType] ??
        alignmentProfiles.Character;

    const groups = patrons.map(alignmentGroup);

    const counts: AlignmentProfile = {
        good: 0, neutral: 0, evil: 0, unknown: 0
    };

    for (const group of groups) {
        counts[group]++;
    }

    return patrons.map((patron, index) => {
        const group = groups[index];

        const alignmentWeight =
            profile[group] / counts[group];

        return alignmentWeight *
            compatibilityWeight(patron, className);
    });
}

export function pickPatron(
    patrons: readonly PatronEntry[],
    charType: string,
    className: string,
    excludeText?: string
): PatronEntry {
    if (!patrons.length) {
        throw new Error('No patrons available');
    }

    const alternatives = patrons.filter(
        patron => patron.text !== excludeText
    );

    const candidates = alternatives.length
        ? alternatives
        : patrons;

    const weights = patronWeights(
        candidates, charType, className
    );

    const total = weights.reduce(
        (sum, weight) => sum + weight, 0
    );

    let roll = Math.random() * total;

    for (let i = 0; i < candidates.length; i++) {
        roll -= weights[i];

        if (roll < 0) {
            return candidates[i];
        }
    }

    return candidates[candidates.length - 1];
}

// Returns the sentence prefix, keeping the patron
// name separate for the individual re-roll control.
export function patronPrefix(
    patron: PatronEntry,
    className: string
): string {
    const category = patronCategory(patron);
    const subclass = warlockCategories(className);

    if (subclass?.includes(category)) {
        return 'They draw their power from ';
    }

    switch (category) {
        case 'deity':
        case 'demigod':
            return 'They worship ';

        case 'faction':
            return 'They are affiliated with ';

        case 'nature':
            return 'They revere ';

        case 'mage':
        case 'artisan':
            return 'They study the works of ';

        case 'fiend':
        case 'elder-evil':
            return 'They are devoted to ';

        case 'dragon':
        case 'undead':
            return 'They serve ';

        case 'legendary':
            return 'They are inspired by ';

        default:
            return 'They follow ';
    }
}
