/**
 * Mock Data Service
 * Default data structures and demo user for offline/demo mode
 * Enhanced with full database schema features + Isekai Fantasy Card System
 */

export interface User {
    id: string
    telegram_id: string
    username: string
    coins: number
    league: number
    hourly_earn: number
    earn_per_tap: number
    energy: number
    max_energy: number
    last_energy_regen: string
    last_hourly_collect: string
    total_hourly_coins: number
    daily_streak?: number
    last_daily_claim?: string | null
    last_daily_claimed?: string | null
    is_banned?: boolean
    created_at?: string
    updated_at?: string
}

export interface UserBoost {
    user_id: string
    multi_touch_level: number
    energy_limit_level: number
    charge_speed_level: number
    daily_rockets: number
    max_daily_rockets: number
    energy_full_used: boolean
}

// Legacy Item interface (backward compatibility)
export interface Item {
    id: number
    name: string
    image: string
    base_hourly_income: number
    base_upgrade_cost: number
    category?: string
    description?: string
}

// New Card interface (Isekai Fantasy Cards)
export interface Card {
    id: number
    name: string
    image: string
    category: 'adventurer' | 'equipment' | 'companion' | 'monster' | 'special'
    rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'
    rank?: string // For adventurers: G, F, E, D, C, B, A, H, S
    base_hourly_income: number
    base_upgrade_cost: number
    description: string
    max_level: number
}

export interface UserCard {
    id: string
    user_id: string
    card_id: number
    level: number
    hourly_income: number
    upgrade_cost: number
    acquired_at: string
    card?: Card
}

export interface Task {
    id: number
    title: string
    description: string
    reward: number
    url?: string
    required_action?: string
}

export interface UserItem {
    id: string
    user_id: string
    item_id: number
    level: number
    hourly_income: number
    upgrade_cost: number
    items?: Item
}

export interface League {
    id: number
    name: string
    min_coins: number
    max_coins: number
    earn_per_tap_bonus: number
    max_energy_bonus: number
    icon?: string
}

export interface DailyReward {
    id: number
    day_number: number
    reward_amount: number
    reward_type: string
}

export interface UserDailyReward {
    id: string
    user_id: string
    current_streak: number
    last_claim_date: string | null
    total_claims: number
    created_at: string
    updated_at: string
}

export interface Referral {
    id: string
    referrer_id: string
    referred_id: string
    reward_claimed: boolean
    created_at: string
}

// Default demo user (enhanced with all DB fields)
export const DEMO_USER: User = {
    id: 'demo-user-123',
    telegram_id: '123456789',
    username: 'Demo User',
    coins: 1000,
    league: 1,
    hourly_earn: 10,
    earn_per_tap: 1,
    energy: 100,
    max_energy: 100,
    last_energy_regen: new Date().toISOString(),
    last_hourly_collect: new Date().toISOString(),
    total_hourly_coins: 0,
    daily_streak: 0,
    last_daily_claim: null,
    last_daily_claimed: null,
    is_banned: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
}

// Default user boosts
export const DEMO_USER_BOOSTS: UserBoost = {
    user_id: 'demo-user-123',
    multi_touch_level: 0,
    energy_limit_level: 0,
    charge_speed_level: 0,
    daily_rockets: 3,
    max_daily_rockets: 3,
    energy_full_used: false,
}

// Legacy items (for backward compatibility)
export const DEFAULT_ITEMS: Item[] = [
    { id: 1, name: 'Wooden Sword', category: 'weapon', image: '/items/sword1.png', base_hourly_income: 10, base_upgrade_cost: 100 },
    { id: 2, name: 'Iron Sword', category: 'weapon', image: '/items/sword2.png', base_hourly_income: 50, base_upgrade_cost: 500 },
    { id: 3, name: 'Steel Sword', category: 'weapon', image: '/items/sword3.png', base_hourly_income: 200, base_upgrade_cost: 2000 },
    { id: 4, name: 'Diamond Sword', category: 'weapon', image: '/items/sword4.png', base_hourly_income: 1000, base_upgrade_cost: 10000 },
    { id: 5, name: 'Wooden Shield', category: 'shield', image: '/items/shield1.png', base_hourly_income: 15, base_upgrade_cost: 150 },
    { id: 6, name: 'Iron Shield', category: 'shield', image: '/items/shield2.png', base_hourly_income: 75, base_upgrade_cost: 750 },
    { id: 7, name: 'Steel Shield', category: 'shield', image: '/items/shield3.png', base_hourly_income: 300, base_upgrade_cost: 3000 },
    { id: 8, name: 'Diamond Shield', category: 'shield', image: '/items/shield4.png', base_hourly_income: 1500, base_upgrade_cost: 15000 },
    { id: 9, name: 'Leather Armor', category: 'armor', image: '/items/armor1.png', base_hourly_income: 25, base_upgrade_cost: 250 },
    { id: 10, name: 'Chain Armor', category: 'armor', image: '/items/armor2.png', base_hourly_income: 100, base_upgrade_cost: 1000 },
]

// Isekai Fantasy Cards (53 cards total)
export const DEFAULT_CARDS: Card[] = [
    // ADVENTURERS - G Rank (Common)
    { id: 1, name: 'Novice Adventurer', category: 'adventurer', rarity: 'common', rank: 'G', image: '/mine/inexperienced-adventurous-person-g-rank.svg', base_hourly_income: 50, base_upgrade_cost: 500, description: 'Just starting their journey', max_level: 10 },
    { id: 2, name: 'Rookie Explorer', category: 'adventurer', rarity: 'common', rank: 'G', image: '/mine/inexperienced-adventurous-person-g-rank (1).svg', base_hourly_income: 50, base_upgrade_cost: 500, description: 'Learning the basics', max_level: 10 },

    // ADVENTURERS - F Rank (Common)
    { id: 3, name: 'Trained Adventurer', category: 'adventurer', rarity: 'common', rank: 'F', image: '/mine/slightly-more-experienced-adventurer-f-rank.svg', base_hourly_income: 75, base_upgrade_cost: 750, description: 'Gaining experience', max_level: 10 },

    // ADVENTURERS - D-C Rank (Uncommon)
    { id: 4, name: 'Skilled Fighter', category: 'adventurer', rarity: 'uncommon', rank: 'D', image: '/mine/slightly-stronger-adventurous-human-d-rank.svg', base_hourly_income: 150, base_upgrade_cost: 1500, description: 'Proven in battle', max_level: 15 },
    { id: 5, name: 'Veteran Warrior', category: 'adventurer', rarity: 'uncommon', rank: 'C', image: '/mine/most-stronger-adventurous-human-c-rank.svg', base_hourly_income: 250, base_upgrade_cost: 2500, description: 'Battle-hardened', max_level: 15 },

    // ADVENTURERS - B-H Rank (Rare)
    { id: 6, name: 'Elite Champion', category: 'adventurer', rarity: 'rare', rank: 'B', image: '/mine/most-most-stronger-adventurous-human-b-rank.svg', base_hourly_income: 500, base_upgrade_cost: 5000, description: 'Among the elite', max_level: 20 },
    { id: 7, name: 'Seasoned Hero', category: 'adventurer', rarity: 'rare', rank: 'H', image: '/mine/an-experienced-adventurous-person-of-h-rank.svg', base_hourly_income: 750, base_upgrade_cost: 7500, description: 'Legendary tales told', max_level: 20 },

    // ADVENTURERS - A Rank (Epic)
    { id: 8, name: 'A-Rank Champion', category: 'adventurer', rarity: 'epic', rank: 'A', image: '/mine/fantastic-stronger-adventurous-human-a-rank.svg', base_hourly_income: 1000, base_upgrade_cost: 10000, description: 'Near legendary status', max_level: 25 },
    { id: 9, name: 'Ruby Swordmaster', category: 'adventurer', rarity: 'epic', rank: 'A', image: '/mine/-most-fantastic-stronger-adventurous-ruby-man-a-ra.svg', base_hourly_income: 1200, base_upgrade_cost: 12000, description: 'Crimson blade master', max_level: 25 },

    // ADVENTURERS - S Rank (Legendary)
    { id: 10, name: 'S-Rank Legend', category: 'adventurer', rarity: 'legendary', rank: 'S', image: '/mine/iseaki-most-fantastic-stronger-adventurous-human-s.svg', base_hourly_income: 2500, base_upgrade_cost: 25000, description: 'Living legend', max_level: 30 },
    { id: 11, name: 'Golden Champion', category: 'adventurer', rarity: 'legendary', rank: 'S', image: '/mine/-most-fantastic-stronger-adventurous-gold--man-s-r.svg', base_hourly_income: 3000, base_upgrade_cost: 30000, description: 'Blessed by gods', max_level: 30 },
    { id: 12, name: 'Silver Valkyrie', category: 'adventurer', rarity: 'legendary', rank: 'S', image: '/mine/-most-fantastic-stronger-adventurous-woman-s-rank.svg', base_hourly_income: 3000, base_upgrade_cost: 30000, description: 'Divine warrior', max_level: 30 },
    { id: 13, name: 'Moonlight Hero', category: 'adventurer', rarity: 'legendary', rank: 'S', image: '/mine/-most-fantastic-most-stronger-adventurous-silver-w.svg', base_hourly_income: 2800, base_upgrade_cost: 28000, description: 'Night guardian', max_level: 30 },

    // EQUIPMENT - Swords & Blades (Rare-Legendary)
    { id: 14, name: 'Chrono Blade', category: 'equipment', rarity: 'legendary', image: '/mine/fantastic-equipment-chrono-blade.svg', base_hourly_income: 400, base_upgrade_cost: 4000, description: 'Controls time itself', max_level: 30 },
    { id: 15, name: 'Void Reaver', category: 'equipment', rarity: 'legendary', image: '/mine/fantastic-equipment-void-reaver.svg', base_hourly_income: 450, base_upgrade_cost: 4500, description: 'Tears through dimensions', max_level: 30 },
    { id: 16, name: 'Phantom Dagger', category: 'equipment', rarity: 'epic', image: '/mine/fantastic-equipment-phantom-dagger.svg', base_hourly_income: 300, base_upgrade_cost: 3000, description: 'Strikes from shadows', max_level: 25 },

    // EQUIPMENT - Axes & Hammers (Rare-Epic)
    { id: 17, name: 'Frostbite Axe', category: 'equipment', rarity: 'epic', image: '/mine/fantastic-equipment-frostbite-axe.svg', base_hourly_income: 350, base_upgrade_cost: 3500, description: 'Freezes enemies solid', max_level: 25 },
    { id: 18, name: 'Abyssal Hammer', category: 'equipment', rarity: 'epic', image: '/mine/fantastic-equipment-abyssal-hammer.svg', base_hourly_income: 380, base_upgrade_cost: 3800, description: 'Crushes with dark power', max_level: 25 },
    { id: 19, name: 'Obsidian Maul', category: 'equipment', rarity: 'rare', image: '/mine/fantastic-equipment-obsidian-maul.svg', base_hourly_income: 280, base_upgrade_cost: 2800, description: 'Heavy volcanic hammer', max_level: 20 },

    // EQUIPMENT - Special Weapons (Epic-Legendary)
    { id: 20, name: 'Inferno Scythe', category: 'equipment', rarity: 'legendary', image: '/mine/fantastic-equipment-inferno-scythe.svg', base_hourly_income: 500, base_upgrade_cost: 5000, description: 'Burns with hellfire', max_level: 30 },
    { id: 21, name: 'Radiant Spear', category: 'equipment', rarity: 'epic', image: '/mine/fantastic-equipment-radiant-spear.svg', base_hourly_income: 320, base_upgrade_cost: 3200, description: 'Pierces with holy light', max_level: 25 },

    // EQUIPMENT - Ranged (Rare-Epic)
    { id: 22, name: 'Stormcaller Bow', category: 'equipment', rarity: 'epic', image: '/mine/fantastic-equipment-stormcaller-bow-.svg', base_hourly_income: 340, base_upgrade_cost: 3400, description: 'Summons lightning arrows', max_level: 25 },
    { id: 23, name: 'Solar Crossbow', category: 'equipment', rarity: 'rare', image: '/mine/fantastic-equipment-solar-flare-crossbow-for-keep.svg', base_hourly_income: 290, base_upgrade_cost: 2900, description: 'Sun-powered bolts', max_level: 20 },

    // EQUIPMENT - Magic (Rare-Epic)
    { id: 24, name: 'Arcane Orb', category: 'equipment', rarity: 'epic', image: '/mine/fantastic-equipment-arcane-orb.svg', base_hourly_income: 360, base_upgrade_cost: 3600, description: 'Pure magical essence', max_level: 25 },

    // EQUIPMENT - Defensive & Gauntlets (Rare-Epic)
    { id: 25, name: 'Celestial Shield', category: 'equipment', rarity: 'legendary', image: '/mine/fantastic-equipment-celestial-shield-.svg', base_hourly_income: 420, base_upgrade_cost: 4200, description: 'Divine protection', max_level: 30 },
    { id: 26, name: 'Starlight Gauntlet', category: 'equipment', rarity: 'epic', image: '/mine/fantastic-equipment-starlight-gauntlet-.svg', base_hourly_income: 310, base_upgrade_cost: 3100, description: 'Cosmic power fists', max_level: 25 },
    { id: 27, name: 'Thunderstrike Gauntlet', category: 'equipment', rarity: 'epic', image: '/mine/fantastic-equipment-thunderstrike-gauntlet-for-han.svg', base_hourly_income: 330, base_upgrade_cost: 3300, description: 'Lightning punches', max_level: 25 },

    // COMPANIONS - Elves (Rare)
    { id: 28, name: 'Elven Archer', category: 'companion', rarity: 'rare', image: '/mine/a-beautiful-elf-featured-in-isekai-anime.svg', base_hourly_income: 350, base_upgrade_cost: 3500, description: 'Forest guardian', max_level: 20 },
    { id: 29, name: 'Ancient Elf Sage', category: 'companion', rarity: 'epic', image: '/mine/a-beautiful-mature-elf-featured-in-isekai-anime.svg', base_hourly_income: 450, base_upgrade_cost: 4500, description: 'Wisdom of ages', max_level: 25 },

    // COMPANIONS - Cat-Folk (Uncommon-Rare)
    { id: 30, name: 'Felix Scout', category: 'companion', rarity: 'uncommon', image: '/mine/a-beautiful-half-cat-featured-in-isekai-anime.svg', base_hourly_income: 200, base_upgrade_cost: 2000, description: 'Agile cat warrior', max_level: 15 },
    { id: 31, name: 'Felix Sentinel', category: 'companion', rarity: 'rare', image: '/mine/beatiful-felix-sentinel---half-cat-.svg', base_hourly_income: 300, base_upgrade_cost: 3000, description: 'Elite cat guardian', max_level: 20 },
    { id: 32, name: 'White Felix Noble', category: 'companion', rarity: 'epic', image: '/mine/beatiful-white-cat-felix-sentinel.svg', base_hourly_income: 400, base_upgrade_cost: 4000, description: 'Royal cat lineage', max_level: 25 },

    // COMPANIONS - Rabbit-Folk (Uncommon)
    { id: 33, name: 'Harefolk Runner', category: 'companion', rarity: 'uncommon', image: '/mine/a-beautiful-half-rabbit-featured-in-isekai-anime.svg', base_hourly_income: 180, base_upgrade_cost: 1800, description: 'Swift as wind', max_level: 15 },
    { id: 34, name: 'Harefolk Mystic', category: 'companion', rarity: 'rare', image: '/mine/harefolk--half-woman--.svg', base_hourly_income: 320, base_upgrade_cost: 3200, description: 'Moon magic wielder', max_level: 20 },

    // COMPANIONS - Wolf-Folk (Rare-Epic)
    { id: 35, name: 'Canis Warrior', category: 'companion', rarity: 'rare', image: '/mine/a-powerful-half-wolf-featured-in-isekai-anime.svg', base_hourly_income: 380, base_upgrade_cost: 3800, description: 'Pack alpha', max_level: 20 },
    { id: 36, name: 'Canis Guardian', category: 'companion', rarity: 'epic', image: '/mine/canis-guardian---half-man--.svg', base_hourly_income: 480, base_upgrade_cost: 4800, description: 'Legendary protector', max_level: 25 },

    // MONSTERS - Goblins (Common)
    { id: 37, name: 'Dungeon Goblin', category: 'monster', rarity: 'common', image: '/mine/dungeon-monster-goblin-shown-in-isekai-anime.svg', base_hourly_income: 60, base_upgrade_cost: 300, description: 'Sneaky dungeon dweller', max_level: 10 },
    { id: 38, name: 'Hobgoblin', category: 'monster', rarity: 'uncommon', image: '/mine/dungeon-monster-hobgoblin-shown-in-isekai-anime.svg', base_hourly_income: 120, base_upgrade_cost: 600, description: 'Larger, meaner goblin', max_level: 15 },

    // MONSTERS - Ogres (Uncommon-Rare)
    { id: 39, name: 'Cave Ogre', category: 'monster', rarity: 'uncommon', image: '/mine/dungeon-monster-ogre-shown-in-isekai-anime.svg', base_hourly_income: 150, base_upgrade_cost: 750, description: 'Brutish giant', max_level: 15 },
    { id: 40, name: 'Blue Ogre', category: 'monster', rarity: 'rare', image: '/mine/dungeon-monster-blue-ogre-shown-in-isekai-anime.svg', base_hourly_income: 250, base_upgrade_cost: 1250, description: 'Ice-powered brute', max_level: 20 },

    // MONSTERS - Orcs (Uncommon)
    { id: 41, name: 'Orc Berserker', category: 'monster', rarity: 'uncommon', image: '/mine/dungeon-monster-ork-shown-in-isekai-anime.svg', base_hourly_income: 140, base_upgrade_cost: 700, description: 'Rage-fueled warrior', max_level: 15 },
    { id: 42, name: 'Pink Orc Champion', category: 'monster', rarity: 'rare', image: '/mine/dungeon-monster-pink-ork-shown-in-isekai-anime.svg', base_hourly_income: 270, base_upgrade_cost: 1350, description: 'Elite orc commander', max_level: 20 },

    // SPECIAL - Legendary (Legendary)
    { id: 43, name: 'Dungeon Chest', category: 'special', rarity: 'epic', image: '/mine/dungeon-chest-shown-in-isekai-anime.svg', base_hourly_income: 800, base_upgrade_cost: 8000, description: 'Infinite treasure', max_level: 25 },
    { id: 44, name: 'Blue Dragon', category: 'special', rarity: 'legendary', image: '/mine/blue-dragon-shown-in-isekai-anime.svg', base_hourly_income: 5000, base_upgrade_cost: 50000, description: 'Ancient dragon lord', max_level: 30 },
]

// Default tasks (enhanced - 7 tasks from DB)
export const DEFAULT_TASKS: Task[] = [
    { id: 1, title: 'Join Telegram Channel', description: 'Join our official Telegram channel', reward: 500, url: 'https://t.me/swordcombat' },
    { id: 2, title: 'Follow on Twitter', description: 'Follow us on Twitter for updates', reward: 300, url: 'https://twitter.com/swordcombat' },
    { id: 3, title: 'Invite 3 Friends', description: 'Invite 3 friends to earn bonus coins', reward: 1000, required_action: 'invite_friends' },
    { id: 4, title: 'Reach Bronze League', description: 'Collect 10,000 coins to reach Bronze League', reward: 2000, required_action: 'reach_league_2' },
    { id: 5, title: 'Complete Daily Quest', description: 'Tap 100 times in one day', reward: 500, required_action: 'daily_taps' },
    { id: 6, title: 'Upgrade 5 Cards', description: 'Upgrade any 5 cards to level 2+', reward: 1500, required_action: 'upgrade_cards' },
    { id: 7, title: 'Collect 10 Cards', description: 'Collect 10 different cards', reward: 2000, required_action: 'collect_cards' },
]

// League definitions (from database)
export const DEFAULT_LEAGUES: League[] = [
    { id: 1, name: 'Wood', min_coins: 0, max_coins: 9999, earn_per_tap_bonus: 0, max_energy_bonus: 0, icon: '🪵' },
    { id: 2, name: 'Bronze', min_coins: 10000, max_coins: 99999, earn_per_tap_bonus: 2, max_energy_bonus: 50, icon: '🥉' },
    { id: 3, name: 'Silver', min_coins: 100000, max_coins: 999999, earn_per_tap_bonus: 4, max_energy_bonus: 100, icon: '🥈' },
    { id: 4, name: 'Gold', min_coins: 1000000, max_coins: 9999999, earn_per_tap_bonus: 6, max_energy_bonus: 200, icon: '🥇' },
    { id: 5, name: 'Platinum', min_coins: 10000000, max_coins: 99999999, earn_per_tap_bonus: 8, max_energy_bonus: 300, icon: '💎' },
    { id: 6, name: 'Diamond', min_coins: 100000000, max_coins: 999999999, earn_per_tap_bonus: 10, max_energy_bonus: 500, icon: '💠' },
    { id: 7, name: 'Master', min_coins: 1000000000, max_coins: 999999999999, earn_per_tap_bonus: 15, max_energy_bonus: 1000, icon: '👑' },
]

// Daily rewards (from database)
export const DEFAULT_DAILY_REWARDS: DailyReward[] = [
    { id: 1, day_number: 1, reward_amount: 500, reward_type: 'coins' },
    { id: 2, day_number: 2, reward_amount: 1000, reward_type: 'coins' },
    { id: 3, day_number: 3, reward_amount: 2500, reward_type: 'coins' },
    { id: 4, day_number: 4, reward_amount: 5000, reward_type: 'coins' },
    { id: 5, day_number: 5, reward_amount: 10000, reward_type: 'coins' },
    { id: 6, day_number: 6, reward_amount: 25000, reward_type: 'coins' },
    { id: 7, day_number: 7, reward_amount: 100000, reward_type: 'coins' },
]

// Transaction types (from database)
export const TRANSACTION_TYPES = {
    TAP: 'tap',
    ITEM_UPGRADE: 'item_upgrade',
    CARD_UPGRADE: 'card_upgrade',
    BOOST_UPGRADE: 'boost_upgrade',
    TASK_REWARD: 'task_reward',
    DAILY_REWARD: 'daily_reward',
    REFERRAL_REWARD: 'referral_reward',
    HOURLY_EARNINGS: 'hourly_earnings',
    LEAGUE_REWARD: 'league_reward',
    CARD_PURCHASE: 'card_purchase',
} as const

// Rarity definitions
export const RARITY_CONFIG = {
    common: { multiplier: 1, max_level: 10, color: '#9CA3AF' },
    uncommon: { multiplier: 2, max_level: 15, color: '#10B981' },
    rare: { multiplier: 5, max_level: 20, color: '#3B82F6' },
    epic: { multiplier: 10, max_level: 25, color: '#A855F7' },
    legendary: { multiplier: 25, max_level: 30, color: '#F59E0B' },
} as const

// Initialize demo data if not exists
export function initializeDemoData() {
    // This will be called when app starts
    // Handled by storage service
}
