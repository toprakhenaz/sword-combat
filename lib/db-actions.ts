// Demo mode - no server actions needed
// All data stored in localStorage

import { logger } from './logger'
import { storage } from './storage'
import {
  DEMO_USER,
  DEMO_USER_BOOSTS,
  DEFAULT_ITEMS,
  DEFAULT_TASKS,
  TRANSACTION_TYPES,
  User,
  UserBoost,
  Item,
  Task,
  UserItem,
  UserCard,
  Referral
} from './mock-data'

// Storage keys
const KEYS = {
  USER: 'sword_user',
  BOOSTS: 'sword_boosts',
  ITEMS: 'sword_items',
  USER_ITEMS: 'sword_user_items',
  TASKS: 'sword_tasks',
  USER_TASKS: 'sword_user_tasks',
  COIN_TRANSACTIONS: 'sword_coin_transactions',
  USER_CARDS: 'sword_user_cards',
  REFERRALS: 'sword_referrals',
} as const

// Initialize demo data on first load
function initializeIfNeeded() {
  if (!storage.has(KEYS.USER)) {
    storage.set(KEYS.USER, DEMO_USER)
    storage.set(KEYS.BOOSTS, DEMO_USER_BOOSTS)
    storage.set(KEYS.ITEMS, DEFAULT_ITEMS)
    storage.set(KEYS.TASKS, DEFAULT_TASKS)
    storage.set(KEYS.USER_ITEMS, [])
    storage.set(KEYS.USER_TASKS, [])
    storage.set(KEYS.COIN_TRANSACTIONS, [])
    logger.info('Demo data initialized')
  }
}

// User related actions
export async function getUserByTelegramId(telegramId: string) {
  initializeIfNeeded()
  const user = storage.get<User>(KEYS.USER)
  if (user && user.telegram_id === telegramId) {
    return user
  }
  return null
}

export async function createUser(telegramId: string, username: string) {
  initializeIfNeeded()
  const newUser: User = {
    ...DEMO_USER,
    telegram_id: telegramId,
    username,
  }
  storage.set(KEYS.USER, newUser)
  storage.set(KEYS.BOOSTS, DEMO_USER_BOOSTS)
  logger.info('User created', { telegramId, username })
  return newUser
}

export async function getOrCreateUser(telegramId: string, username: string) {
  let user = await getUserByTelegramId(telegramId)
  if (!user) {
    user = await createUser(telegramId, username)
  }
  return user
}

// Export Item type from mock-data
export type { Item, Task, User, UserBoost, UserItem } from './mock-data'

export async function getAllItems() {
  initializeIfNeeded()
  return storage.get<Item[]>(KEYS.ITEMS, DEFAULT_ITEMS)
}

export async function getAllTasks() {
  initializeIfNeeded()
  return storage.get<Task[]>(KEYS.TASKS, DEFAULT_TASKS)
}

// Update user coins
export async function updateUserCoins(userId: string, amount: number, transactionType: string, description?: string) {
  initializeIfNeeded()

  const user = storage.get<User>(KEYS.USER)
  if (!user) {
    logger.error('User not found', { userId })
    return null
  }

  const currentCoins = Number(user.coins) || 0
  const newCoins = Math.floor(Math.max(0, currentCoins + amount))

  user.coins = newCoins
  user.updated_at = new Date().toISOString()
  storage.set(KEYS.USER, user)

  // Log transaction
  const transactions = storage.get<any[]>(KEYS.COIN_TRANSACTIONS, [])
  transactions.push({
    user_id: userId,
    amount,
    transaction_type: transactionType,
    description: description || transactionType,
    created_at: new Date().toISOString(),
  })
  storage.set(KEYS.COIN_TRANSACTIONS, transactions)

  logger.info('Coins updated', { userId, oldCoins: currentCoins, newCoins, amount })
  return newCoins
}

// Update user energy
export async function updateUserEnergy(userId: string, amount: number) {
  initializeIfNeeded()

  const user = storage.get<User>(KEYS.USER)
  if (!user) {
    logger.error('User not found', { userId })
    return null
  }

  const currentEnergy = Number(user.energy) || 0
  const maxEnergy = Number(user.max_energy) || 100
  const newEnergy = Math.max(0, Math.min(maxEnergy, currentEnergy + amount))

  user.energy = newEnergy
  user.last_energy_regen = new Date().toISOString()
  storage.set(KEYS.USER, user)

  return newEnergy
}

// Upgrade boost function  
export async function upgradeBoost(userId: string, boostType: string) {
  initializeIfNeeded()
  const user = storage.get<User>(KEYS.USER)
  const boosts = storage.get<UserBoost>(KEYS.BOOSTS, DEMO_USER_BOOSTS)

  if (!user || !boosts) {
    return { success: false, message: 'User or boosts not found' }
  }

  const costs = {
    multi_touch_level: [1000, 2000, 5000, 10000, 25000],
    energy_limit_level: [1000, 2000, 5000, 10000, 25000],
    charge_speed_level: [1000, 2000, 5000, 10000, 25000],
  }

  // Determine the field name for the boost type
  let boostFieldName: keyof typeof costs | undefined;
  switch (boostType) {
    case 'multiTouch':
      boostFieldName = 'multi_touch_level';
      break;
    case 'energyLimit':
      boostFieldName = 'energy_limit_level';
      break;
    case 'chargeSpeed':
      boostFieldName = 'charge_speed_level';
      break;
    default:
      return { success: false, message: 'Invalid boost type' };
  }

  const currentLevel = boosts[boostFieldName] as number; // Cast to number as levels are numbers
  if (currentLevel === undefined || currentLevel >= 5) {
    return { success: false, message: 'Max level reached or invalid boost type' }
  }

  const cost = costs[boostFieldName][currentLevel]
  if (user.coins < cost) {
    return { success: false, message: 'Not enough coins' }
  }

  // Update boost level
  const newLevel = currentLevel + 1
    ; (boosts as any)[boostFieldName] = newLevel
  storage.set(KEYS.BOOSTS, boosts)

  // Update user
  user.coins = user.coins - cost
  if (boostType === 'multiTouch') {
    const baseEarnPerTap = user.earn_per_tap - currentLevel * 2
    user.earn_per_tap = baseEarnPerTap + newLevel * 2
  } else if (boostType === 'energyLimit') {
    const baseMaxEnergy = user.max_energy - currentLevel * 500
    user.max_energy = baseMaxEnergy + newLevel * 500
  }
  storage.set(KEYS.USER, user)

  logger.info('Boost upgraded', { userId, boostType, newLevel, cost })

  return {
    success: true,
    message: `Successfully upgraded ${boostType} to level ${newLevel}`,
    newLevel,
    cost,
    newStats: boostType === 'multiTouch' ? user.earn_per_tap : boostType === 'energyLimit' ? user.max_energy : null,
  }
}

export async function useRocketBoost(userId: string) {
  initializeIfNeeded()

  const user = storage.get<User>(KEYS.USER)
  const boosts = storage.get<UserBoost>(KEYS.BOOSTS)

  if (!user || !boosts) {
    return { success: false, message: 'User or boosts not found' }
  }

  if (boosts.daily_rockets <= 0) {
    return { success: false, message: 'No rockets left' }
  }

  boosts.daily_rockets -= 1
  storage.set(KEYS.BOOSTS, boosts)

  const newEnergy = Math.min(user.max_energy, user.energy + 500)
  user.energy = newEnergy
  user.last_energy_regen = new Date().toISOString()
  storage.set(KEYS.USER, user)

  logger.info('Rocket boost used', { userId, rocketsLeft: boosts.daily_rockets })

  return {
    success: true,
    rocketsLeft: boosts.daily_rockets,
    newEnergy,
  }
}

export async function useFullEnergyBoost(userId: string) {
  initializeIfNeeded()

  const user = storage.get<User>(KEYS.USER)
  const boosts = storage.get<UserBoost>(KEYS.BOOSTS)

  if (!user || !boosts) {
    return { success: false, message: 'User or boosts not found' }
  }

  if (boosts.energy_full_used) {
    return { success: false, message: 'Full energy already used today' }
  }

  boosts.energy_full_used = true
  storage.set(KEYS.BOOSTS, boosts)

  user.energy = user.max_energy
  user.last_energy_regen = new Date().toISOString()
  storage.set(KEYS.USER, user)

  logger.info('Full energy boost used', { userId })

  return {
    success: true,
    newEnergy: user.max_energy,
  }
}

export async function calculateUserHourlyIncome(userId: string) {
  initializeIfNeeded()

  const userItems = storage.get<UserItem[]>(KEYS.USER_ITEMS, [])
  let totalIncome = userItems.reduce((sum: number, item: { hourly_income?: number }) => sum + (item.hourly_income || 0), 0)

  const boosts = storage.get<UserBoost>(KEYS.BOOSTS)
  if (boosts && boosts.multi_touch_level) {
    const multiplier = 1 + (boosts.multi_touch_level - 1) * 0.05
    totalIncome = Math.floor(totalIncome * multiplier)
  }

  return totalIncome
}

export async function collectHourlyEarnings(userId: string) {
  initializeIfNeeded()

  const user = storage.get<User>(KEYS.USER)
  if (!user) {
    return { success: false, message: 'User not found' }
  }

  const now = new Date()
  const lastCollect = new Date(user.last_hourly_collect)
  const hoursPassed = (now.getTime() - lastCollect.getTime()) / (1000 * 60 * 60)

  if (hoursPassed < 1) {
    return {
      success: false,
      message: 'Not enough time has passed',
      timeLeft: 60 - Math.floor(hoursPassed * 60),
    }
  }

  const hourlyIncome = await calculateUserHourlyIncome(userId)
  const hoursToCount = Math.min(hoursPassed, 24)
  const coinsToCollect = Math.floor(hourlyIncome * hoursToCount)

  user.last_hourly_collect = now.toISOString()
  storage.set(KEYS.USER, user)

  await updateUserCoins(userId, coinsToCollect, 'hourly_earnings', `Collected ${hoursToCount.toFixed(1)} hours of earnings`)

  logger.info('Hourly earnings collected', { userId, coins: coinsToCollect, hours: hoursToCount })

  return { success: true, coins: coinsToCollect, hours: hoursToCount, hourlyIncome }
}

export async function getUserItems(userId: string) {
  initializeIfNeeded()
  return storage.get<UserItem[]>(KEYS.USER_ITEMS, [])
}

export async function getUserBoosts(userId: string) {
  initializeIfNeeded()
  return storage.get<UserBoost>(KEYS.BOOSTS, DEMO_USER_BOOSTS)
}

export async function getUserTasks(userId: string) {
  initializeIfNeeded()
  return storage.get<any[]>(KEYS.USER_TASKS, [])
}

export async function upgradeItem(userId: string, itemId: number) {
  initializeIfNeeded()

  const user = storage.get<User>(KEYS.USER)
  const userItems = storage.get<UserItem[]>(KEYS.USER_ITEMS, [])
  const items = storage.get<Item[]>(KEYS.ITEMS, DEFAULT_ITEMS)

  if (!user) {
    return { success: false, message: 'User not found' }
  }

  // Find or create user item
  let userItem = userItems.find((item: UserItem) => item.item_id === itemId)
  const baseItem = items.find((item: Item) => item.id === itemId)

  if (!baseItem) {
    return { success: false, message: 'Item not found' }
  }

  if (!userItem) {
    // First time buying
    const cost = baseItem.base_upgrade_cost
    if (user.coins < cost) {
      return { success: false, message: 'Not enough coins' }
    }

    userItem = {
      id: `user-item-${Date.now()}`,
      user_id: userId,
      item_id: itemId,
      level: 1,
      hourly_income: baseItem.base_hourly_income,
      upgrade_cost: Math.floor(baseItem.base_upgrade_cost * 1.5),
    }

    userItems.push(userItem)
    user.coins -= cost
    user.hourly_earn = (user.hourly_earn || 0) + baseItem.base_hourly_income
  } else {
    // Upgrading existing item
    const cost = userItem.upgrade_cost
    if (user.coins < cost) {
      return { success: false, message: 'Not enough coins' }
    }

    const oldIncome = userItem.hourly_income
    userItem.level += 1
    userItem.hourly_income = Math.floor(baseItem.base_hourly_income * Math.pow(1.1, userItem.level))
    userItem.upgrade_cost = Math.floor(userItem.upgrade_cost * 1.5)

    user.coins -= cost
    user.hourly_earn = (user.hourly_earn || 0) - oldIncome + userItem.hourly_income
  }

  storage.set(KEYS.USER, user)
  storage.set(KEYS.USER_ITEMS, userItems)

  logger.info('Item upgraded', { userId, itemId, level: userItem.level })

  return {
    success: true,
    message: 'Item upgraded successfully',
    item: userItem,
  }
}

// Simplified implementations for other functions
export async function getOrCreateDailyCombo(userId?: string) {
  return {
    card_ids: [1, 2, 3],
    found_card_ids: [],
    reward: 100000,
    is_completed: false,
  }
}

export async function getUserDailyCombo(userId: string) {
  return getOrCreateDailyCombo(userId)
}

export async function findDailyComboCard(userId: string, cardIndex: number) {
  return {
    success: false,
    message: 'Daily combo not implemented in demo mode',
  }
}

export async function startTask(userId: string, taskId: number, taskUrl?: string) {
  return { success: true, message: 'Task started' }
}

export async function completeTask(userId: string, taskId: number) {
  const tasks = storage.get<Task[]>(KEYS.TASKS, DEFAULT_TASKS)
  const task = tasks.find((t: Task) => t.id === taskId)

  if (task) {
    await updateUserCoins(userId, task.reward, 'task_reward', `Completed task: ${task.title}`)
    return { success: true, reward: task.reward }
  }

  return { success: false, message: 'Task not found' }
}

export async function checkAndUpdateUserLeague(userId: string) {
  const user = storage.get<User>(KEYS.USER)
  if (!user) return

  const leagueThresholds = [
    { level: 1, threshold: 0 },
    { level: 2, threshold: 10000 },
    { level: 3, threshold: 100000 },
    { level: 4, threshold: 1000000 },
    { level: 5, threshold: 10000000 },
    { level: 6, threshold: 100000000 },
    { level: 7, threshold: 1000000000 },
  ]

  let newLeague = 1
  for (let i = leagueThresholds.length - 1; i >= 0; i--) {
    if (user.coins >= leagueThresholds[i].threshold) {
      newLeague = leagueThresholds[i].level
      break
    }
  }

  if (newLeague > user.league) {
    user.league = newLeague
    storage.set(KEYS.USER, user)
    logger.info('League updated', { userId, newLeague })
  }
}

export async function getTasksWithUrls() {
  return getAllTasks()
}

export async function resetDailyBoosts() {
  const boosts = storage.get<UserBoost>(KEYS.BOOSTS, DEMO_USER_BOOSTS)
  boosts.daily_rockets = boosts.max_daily_rockets
  boosts.energy_full_used = false
  storage.set(KEYS.BOOSTS, boosts)
  logger.info('Daily boosts reset')
}

export async function getUserDailyStreak(userId: string) {
  return { streak: 0, last_claim_date: null }
}

export async function getTokenListingDate() {
  return { listing_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() }
}

// Batch and sync functions
export async function batchUpdateCoins(updates: Array<{ userId: string; amount: number; type: string; description: string }>) {
  for (const update of updates) {
    await updateUserCoins(update.userId, update.amount, update.type, update.description)
  }
}

export async function updateUserHourlyEarn(userId: string) {
  const hourlyIncome = await calculateUserHourlyIncome(userId)
  const user = storage.get<User>(KEYS.USER)
  if (user) {
    user.hourly_earn = hourlyIncome
    storage.set(KEYS.USER, user)
  }
}

export async function syncHourlyEarnings(userId: string, totalHourlyCoins: number) {
  await updateUserCoins(userId, totalHourlyCoins, 'hourly_sync', 'Hourly earnings sync')
}

export async function syncUserCoins(userId: string) {
  // No-op in demo mode
}

// ============================================================================
// CARD SYSTEM FUNCTIONS (Isekai Fantasy Cards)
// ============================================================================

export async function getAllCards() {
  const { DEFAULT_CARDS } = await import('./mock-data')
  return DEFAULT_CARDS
}

export async function getUserCards(userId: string) {
  const cards = storage.get<UserCard[]>(KEYS.USER_CARDS, [])
  return cards.filter(card => card.user_id === userId)
}

export async function purchaseCard(userId: string, cardId: number) {
  const cards = await getAllCards()
  const card = cards.find(c => c.id === cardId)

  if (!card) {
    return { success: false, message: 'Card not found' }
  }

  const user = storage.get<User>(KEYS.USER)
  if (!user) {
    return { success: false, message: 'User not found' }
  }

  const cost = card.base_upgrade_cost
  if (user.coins < cost) {
    return { success: false, message: 'Not enough coins' }
  }

  // Check if already owned
  const userCards = await getUserCards(userId)
  const existing = userCards.find(uc => uc.card_id === cardId)
  if (existing) {
    return { success: false, message: 'Card already owned' }
  }

  // Create new user card
  const newUserCard: UserCard = {
    id: `card-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    user_id: userId,
    card_id: cardId,
    level: 1,
    hourly_income: card.base_hourly_income,
    upgrade_cost: Math.floor(card.base_upgrade_cost * 1.5),
    acquired_at: new Date().toISOString(),
    card,
  }

  // Update user coins
  user.coins -= cost
  storage.set(KEYS.USER, user)

  // Add card to user collection
  const allUserCards = storage.get<UserCard[]>(KEYS.USER_CARDS, [])
  allUserCards.push(newUserCard)
  storage.set(KEYS.USER_CARDS, allUserCards)

  // Log transaction
  await updateUserCoins(userId, -cost, TRANSACTION_TYPES.CARD_PURCHASE, `Purchased ${card.name}`)

  return { success: true, message: 'Card purchased', card: newUserCard }
}

export async function upgradeCard(userId: string, userCardId: string) {
  const userCards = storage.get<UserCard[]>(KEYS.USER_CARDS, [])
  const cardIndex = userCards.findIndex(c => c.id === userCardId && c.user_id === userId)

  if (cardIndex === -1) {
    return { success: false, message: 'Card not found' }
  }

  const userCard = userCards[cardIndex]
  const cards = await getAllCards()
  const baseCard = cards.find(c => c.id === userCard.card_id)

  if (!baseCard) {
    return { success: false, message: 'Base card not found' }
  }

  // Check max level
  if (userCard.level >= baseCard.max_level) {
    return { success: false, message: 'Card at max level' }
  }

  const user = storage.get<User>(KEYS.USER)
  if (!user) {
    return { success: false, message: 'User not found' }
  }

  const upgradeCost = userCard.upgrade_cost
  if (user.coins < upgradeCost) {
    return { success: false, message: 'Not enough coins' }
  }

  // Calculate new values using DB formula: income = base * (1.1 ^ level)
  const newLevel = userCard.level + 1
  const newIncome = Math.floor(baseCard.base_hourly_income * Math.pow(1.1, newLevel))
  const newUpgradeCost = Math.floor(userCard.upgrade_cost * 1.5)

  const oldIncome = userCard.hourly_income

  // Update user card
  userCard.level = newLevel
  userCard.hourly_income = newIncome
  userCard.upgrade_cost = newUpgradeCost
  userCards[cardIndex] = userCard

  storage.set(KEYS.USER_CARDS, userCards)

  // Update user coins and hourly_earn (trigger simulation)
  user.coins -= upgradeCost
  user.hourly_earn = (user.hourly_earn || 0) - oldIncome + newIncome
  storage.set(KEYS.USER, user)

  // Log transaction
  await updateUserCoins(userId, -upgradeCost, TRANSACTION_TYPES.CARD_UPGRADE, `Upgraded ${baseCard.name} to level ${newLevel}`)

  return {
    success: true,
    message: 'Card upgraded',
    newLevel,
    newIncome,
    newUpgradeCost,
    card: userCard
  }
}

export async function calculateTotalCardIncome(userId: string) {
  const userCards = await getUserCards(userId)
  return userCards.reduce((total, card) => total + card.hourly_income, 0)
}

export async function getUserCardsByCategory(userId: string, category: string) {
  const userCards = await getUserCards(userId)
  return userCards.filter(card => card.card?.category === category)
}

export async function getUserCardsCount(userId: string) {
  const userCards = await getUserCards(userId)
  return {
    total: userCards.length,
    byCategory: {
      adventurer: userCards.filter(c => c.card?.category === 'adventurer').length,
      equipment: userCards.filter(c => c.card?.category === 'equipment').length,
      companion: userCards.filter(c => c.card?.category === 'companion').length,
      monster: userCards.filter(c => c.card?.category === 'monster').length,
      special: userCards.filter(c => c.card?.category === 'special').length,
    },
    byRarity: {
      common: userCards.filter(c => c.card?.rarity === 'common').length,
      uncommon: userCards.filter(c => c.card?.rarity === 'uncommon').length,
      rare: userCards.filter(c => c.card?.rarity === 'rare').length,
      epic: userCards.filter(c => c.card?.rarity === 'epic').length,
      legendary: userCards.filter(c => c.card?.rarity === 'legendary').length,
    }
  }
}

// ============================================================================
// DAILY REWARDS FUNCTIONS
// ============================================================================

export async function claimDailyReward(userId: string) {
  const user = storage.get<User>(KEYS.USER)
  if (!user) {
    return { success: false, message: 'User not found' }
  }

  const now = new Date()
  const today = now.toISOString().split('T')[0]

  // Check if already claimed today
  if (user.last_daily_claim && user.last_daily_claim.split('T')[0] === today) {
    return { success: false, message: 'Already claimed today' }
  }

  // Check streak
  const yesterday = new Date(now)
  yesterday.setDate(yesterday.getDate() - 1)
  const yesterdayDate = yesterday.toISOString().split('T')[0]

  let currentStreak = user.daily_streak || 0

  if (user.last_daily_claim && user.last_daily_claim.split('T')[0] === yesterdayDate) {
    // Continue streak
    currentStreak += 1
  } else if (!user.last_daily_claim || user.last_daily_claim.split('T')[0] !== yesterdayDate) {
    // Reset streak
    currentStreak = 1
  }

  // Cap at 7 days
  if (currentStreak > 7) currentStreak = 7

  const { DEFAULT_DAILY_REWARDS } = await import('./mock-data')
  const reward = DEFAULT_DAILY_REWARDS.find(r => r.day_number === currentStreak)

  if (!reward) {
    return { success: false, message: 'Reward not found' }
  }

  // Grant reward
  user.coins += reward.reward_amount
  user.daily_streak = currentStreak
  user.last_daily_claim = now.toISOString()
  user.last_daily_claimed = now.toISOString()
  storage.set(KEYS.USER, user)

  // Log transaction
  await updateUserCoins(userId, reward.reward_amount, TRANSACTION_TYPES.DAILY_REWARD, `Day ${currentStreak} reward`)

  return {
    success: true,
    message: 'Reward claimed',
    streak: currentStreak,
    reward: reward.reward_amount,
    nextDay: currentStreak + 1 <= 7 ? currentStreak + 1 : 1
  }
}

export async function getDailyRewardStatus(userId: string) {
  const user = storage.get<User>(KEYS.USER)
  if (!user) return null

  const now = new Date()
  const today = now.toISOString().split('T')[0]
  const canClaim = !user.last_daily_claim || user.last_daily_claim.split('T')[0] !== today

  return {
    currentStreak: user.daily_streak || 0,
    canClaim,
    lastClaim: user.last_daily_claim,
  }
}

// ============================================================================
// REFERRAL FUNCTIONS
// ============================================================================

export async function createReferral(referrerId: string, referredId: string) {
  const referrals = storage.get<Referral[]>(KEYS.REFERRALS, [])

  // Check if already exists
  const existing = referrals.find(r => r.referred_id === referredId)
  if (existing) {
    return { success: false, message: 'User already referred' }
  }

  const newReferral: Referral = {
    id: `ref-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    referrer_id: referrerId,
    referred_id: referredId,
    reward_claimed: false,
    created_at: new Date().toISOString(),
  }

  referrals.push(newReferral)
  storage.set(KEYS.REFERRALS, referrals)

  return { success: true, referral: newReferral }
}

export async function getReferrals(userId: string) {
  const referrals = storage.get<Referral[]>(KEYS.REFERRALS, [])
  return referrals.filter(r => r.referrer_id === userId)
}

export async function claimReferralReward(userId: string, referralId: string) {
  const referrals = storage.get<Referral[]>(KEYS.REFERRALS, [])
  const referral = referrals.find(r => r.id === referralId && r.referrer_id === userId)

  if (!referral) {
    return { success: false, message: 'Referral not found' }
  }

  if (referral.reward_claimed) {
    return { success: false, message: 'Reward already claimed' }
  }

  const REFERRAL_REWARD = 1000 // Coins per referral

  // Update user coins
  await updateUserCoins(userId, REFERRAL_REWARD, TRANSACTION_TYPES.REFERRAL_REWARD, 'Referral reward')

  // Mark as claimed
  referral.reward_claimed = true
  storage.set(KEYS.REFERRALS, referrals)

  return { success: true, reward: REFERRAL_REWARD }
}

// Additional missing functions
export async function getUserReferrals(userId: string) {
  return getReferrals(userId)
}

export async function updateDailyCombo(userId: string, cardId: number) {
  return { success: false, message: 'Demo mode' }
}

export async function getDailyComboReward(userId: string) {
  return null
}
