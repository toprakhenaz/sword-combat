"use client"

import { createContext, useContext, useState, useEffect, type ReactNode, useCallback, useRef } from "react"
import {
  getUserByTelegramId,
  createUser,
  updateUserCoins,
  updateUserEnergy,
  upgradeBoost,
  useRocketBoost,
  useFullEnergyBoost,
  getUserBoosts,
  getUserDailyCombo,
  findDailyComboCard,
  getUserItems,
  getUserCards,
  calculateTotalCardIncome,
} from "@/lib/db-actions"
import { storage } from "@/lib/storage"
import { DEMO_USER } from "@/lib/mock-data"

// Demo constants
const DEMO_TELEGRAM_ID = "123456789"
const DEMO_USERNAME = "Demo User"

type UserContextType = {
  userId: string | null
  telegramId: string | null
  username: string | null
  coins: number
  energy: number
  maxEnergy: number
  earnPerTap: number
  hourlyEarn: number
  league: number
  isLoading: boolean
  boosts: {
    multiTouch: { level: number; cost: number }
    energyLimit: { level: number; cost: number }
    chargeSpeed: { level: number; cost: number }
    dailyRockets: number
    maxDailyRockets: number
    energyFullUsed: boolean
  }
  dailyCombo: {
    cardIds: number[]
    foundCardIds: number[]
    reward: number
    isCompleted: boolean
  }
  updateCoins: (amount: number, transactionType: string, description?: string) => Promise<boolean>
  updateEnergy: (amount: number) => void
  handleTap: () => void
  refreshUserData: () => Promise<void>
  upgradeBoost: (boostType: string) => Promise<void>
  useRocketBoost: () => Promise<void>
  useFullEnergyBoost: () => Promise<void>
  findComboCard: (cardIndex: number) => Promise<void>
  recalculateHourlyIncome: () => Promise<void>
}

const UserContext = createContext<UserContextType | undefined>(undefined)

export function UserProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null)
  const [telegramId, setTelegramId] = useState<string | null>(null)
  const [username, setUsername] = useState<string | null>(null)
  const [coins, setCoins] = useState(0)
  const [energy, setEnergy] = useState(100)
  const [maxEnergy, setMaxEnergy] = useState(100)
  const [earnPerTap, setEarnPerTap] = useState(1)
  const [hourlyEarn, setHourlyEarn] = useState(10)
  const [league, setLeague] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [boosts, setBoosts] = useState({
    multiTouch: { level: 0, cost: 2000 },
    energyLimit: { level: 0, cost: 2000 },
    chargeSpeed: { level: 0, cost: 2000 },
    dailyRockets: 3,
    maxDailyRockets: 3,
    energyFullUsed: false,
  })
  const [dailyCombo, setDailyCombo] = useState({
    cardIds: [1, 2, 3],
    foundCardIds: [],
    reward: 100000,
    isCompleted: false,
  })

  const lastEnergyUpdate = useRef<Date>(new Date())
  const energyRegenInterval = useRef<NodeJS.Timeout | null>(null)

  // Initialize user
  useEffect(() => {
    const initUser = async () => {
      try {
        // Get Telegram ID (from WebApp or use demo)
        let tgId = DEMO_TELEGRAM_ID
        let tgUsername = DEMO_USERNAME

        if (typeof window !== "undefined" && window.Telegram?.WebApp?.initDataUnsafe?.user) {
          tgId = window.Telegram.WebApp.initDataUnsafe.user.id.toString()
          tgUsername = window.Telegram.WebApp.initDataUnsafe.user.username ||
            `${window.Telegram.WebApp.initDataUnsafe.user.first_name || ""} ${window.Telegram.WebApp.initDataUnsafe.user.last_name || ""}`.trim()
        }

        setTelegramId(tgId)
        setUsername(tgUsername)

        // Get or create user
        let user = await getUserByTelegramId(tgId)
        if (!user) {
          user = await createUser(tgId, tgUsername)
        }

        if (user) {
          setUserId(user.id)
          setCoins(Number(user.coins) || 0)
          setEnergy(user.energy)
          setMaxEnergy(user.max_energy)
          setEarnPerTap(user.earn_per_tap)
          setHourlyEarn(user.hourly_earn)
          setLeague(user.league)
          lastEnergyUpdate.current = new Date(user.last_energy_regen)

          // Load boosts
          const userBoosts = await getUserBoosts(user.id)
          if (userBoosts) {
            setBoosts({
              multiTouch: {
                level: userBoosts.multi_touch_level || 0,
                cost: 2000 * Math.pow(1.5, userBoosts.multi_touch_level || 0),
              },
              energyLimit: {
                level: userBoosts.energy_limit_level || 0,
                cost: 2000 * Math.pow(1.5, userBoosts.energy_limit_level || 0),
              },
              chargeSpeed: {
                level: userBoosts.charge_speed_level || 0,
                cost: 2000 * Math.pow(1.5, userBoosts.charge_speed_level || 0),
              },
              dailyRockets: userBoosts.daily_rockets,
              maxDailyRockets: userBoosts.max_daily_rockets,
              energyFullUsed: userBoosts.energy_full_used,
            })
          }

          // Load daily combo
          const combo = await getUserDailyCombo(user.id)
          if (combo) {
            setDailyCombo({
              cardIds: combo.card_ids || [1, 2, 3],
              foundCardIds: combo.found_card_ids || [],
              reward: combo.reward || 100000,
              isCompleted: combo.is_completed || false,
            })
          }
        }
      } catch (error) {
        console.error("Error initializing user:", error)
      } finally {
        setIsLoading(false)
      }
    }

    initUser()
  }, [])

  // Calculate and claim passive hourly income
  useEffect(() => {
    const claimPassiveIncome = async () => {
      if (!userId) return

      try {
        const user = await getUserByTelegramId(telegramId || DEMO_TELEGRAM_ID)
        if (!user) return

        const now = new Date()
        const lastLogin = new Date(user.last_login || now)
        const hoursPassed = Math.min((now.getTime() - lastLogin.getTime()) / (1000 * 60 * 60), 24) // Max 24 hours

        if (hoursPassed >= 0.1) { // At least 6 minutes passed
          const passiveIncome = Math.floor(hourlyEarn * hoursPassed)
          if (passiveIncome > 0) {
            await updateCoinsHandler(passiveIncome, 'passive_income', `Passive income for ${hoursPassed.toFixed(1)} hours`)
            console.log(`Claimed passive income: ${passiveIncome} coins`)
          }

          // Update last login
          const userFromStorage = storage.get('sword_user')
          if (userFromStorage) {
            userFromStorage.last_login = now.toISOString()
            storage.set('sword_user', userFromStorage)
          }
        }
      } catch (error) {
        console.error('Error claiming passive income:', error)
      }
    }

    // Claim on mount (after 2 seconds to ensure user is loaded)
    const timer = setTimeout(() => {
      claimPassiveIncome()
    }, 2000)

    return () => clearTimeout(timer)
  }, [userId, hourlyEarn, telegramId])

  // Recalculate hourly income from items and cards
  const recalculateHourlyIncome = useCallback(async () => {
    if (!userId) return

    try {
      // Get items income
      const userItems = await getUserItems(userId)
      const itemsIncome = userItems?.reduce((total, item) => total + (item.hourly_income || 0), 0) || 0

      // Get cards income
      const cardsIncome = await calculateTotalCardIncome(userId)

      // Total hourly income
      const totalHourlyIncome = itemsIncome + cardsIncome

      setHourlyEarn(totalHourlyIncome)

      // Update in storage
      const user = storage.get('sword_user')
      if (user) {
        user.hourly_earn = totalHourlyIncome
        storage.set('sword_user', user)
      }

      console.log(`Hourly income updated: Items ${itemsIncome} + Cards ${cardsIncome} = ${totalHourlyIncome}`)
    } catch (error) {
      console.error('Error recalculating hourly income:', error)
    }
  }, [userId])

  // Energy regeneration
  useEffect(() => {
    if (!userId) return

    const regenEnergy = () => {
      const now = new Date()
      const timeDiff = (now.getTime() - lastEnergyUpdate.current.getTime()) / 1000
      const energyToAdd = Math.floor(timeDiff)

      if (energyToAdd > 0) {
        setEnergy(prev => {
          const newEnergy = Math.min(maxEnergy, prev + energyToAdd)
          if (newEnergy !== prev) {
            updateUserEnergy(userId, energyToAdd)
            lastEnergyUpdate.current = now
          }
          return newEnergy
        })
      }
    }

    energyRegenInterval.current = setInterval(regenEnergy, 1000)
    return () => {
      if (energyRegenInterval.current) {
        clearInterval(energyRegenInterval.current)
      }
    }
  }, [userId, maxEnergy])

  // Update coins
  const updateCoinsHandler = useCallback(async (amount: number, transactionType: string, description?: string) => {
    if (!userId) return false

    const newCoins = coins + amount
    setCoins(newCoins)

    try {
      const result = await updateUserCoins(userId, amount, transactionType, description)
      if (result !== null) {
        // Check league update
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
          if (newCoins >= leagueThresholds[i].threshold) {
            newLeague = leagueThresholds[i].level
            break
          }
        }

        if (newLeague > league) {
          setLeague(newLeague)
          const newEarnPerTap = 1 + (newLeague - 1) * 2
          const newMaxEnergy = 100 + (newLeague - 1) * 50
          setEarnPerTap(newEarnPerTap)
          setMaxEnergy(newMaxEnergy)
        }

        return true
      }
    } catch (error) {
      console.error("Error updating coins:", error)
    }
    return false
  }, [userId, coins, league])

  // Update energy
  const updateEnergyHandler = useCallback((amount: number) => {
    setEnergy(prev => Math.max(0, Math.min(maxEnergy, prev + amount)))
  }, [maxEnergy])

  // Handle tap with multi-touch support
  const handleTap = useCallback(() => {
    if (energy < earnPerTap) return

    // Calculate tap value with multi-touch multiplier
    const multiTouchLevel = boosts.multiTouch?.level || 0
    const tapMultiplier = 1 + multiTouchLevel // Each level adds 1x multiplier
    const coinsToAdd = earnPerTap * tapMultiplier

    console.log(`[TAP] Multi-touch level: ${multiTouchLevel}, Multiplier: ${tapMultiplier}x, Coins: ${coinsToAdd}`)

    setCoins(prev => prev + coinsToAdd)
    setEnergy(prev => Math.max(0, prev - earnPerTap))
    updateUserCoins(userId!, coinsToAdd, "tap", "Tap earnings")
  }, [energy, earnPerTap, userId, boosts])

  // Refresh user data
  const refreshUserData = useCallback(async () => {
    if (!telegramId) return

    const user = await getUserByTelegramId(telegramId)
    if (user) {
      setCoins(Number(user.coins) || 0)
      setEnergy(user.energy)
      setMaxEnergy(user.max_energy)
      setEarnPerTap(user.earn_per_tap)
      setHourlyEarn(user.hourly_earn)
      setLeague(user.league)
    }
  }, [telegramId])

  // Upgrade boost
  const upgradeBoostHandler = useCallback(async (boostType: string) => {
    if (!userId) return

    const result = await upgradeBoost(userId, boostType)
    if (result.success) {
      // Refresh user data
      await refreshUserData()

      // Update boosts
      const userBoosts = await getUserBoosts(userId)
      if (userBoosts) {
        setBoosts({
          multiTouch: {
            level: userBoosts.multi_touch_level || 0,
            cost: 2000 * Math.pow(1.5, userBoosts.multi_touch_level || 0),
          },
          energyLimit: {
            level: userBoosts.energy_limit_level || 0,
            cost: 2000 * Math.pow(1.5, userBoosts.energy_limit_level || 0),
          },
          chargeSpeed: {
            level: userBoosts.charge_speed_level || 0,
            cost: 2000 * Math.pow(1.5, userBoosts.charge_speed_level || 0),
          },
          dailyRockets: userBoosts.daily_rockets,
          maxDailyRockets: userBoosts.max_daily_rockets,
          energyFullUsed: userBoosts.energy_full_used,
        })
      }
    }
  }, [userId, refreshUserData])

  // Use rocket boost
  const useRocketBoostHandler = useCallback(async () => {
    if (!userId) return

    const result = await useRocketBoost(userId)
    if (result.success) {
      setEnergy(result.newEnergy || maxEnergy)
      setBoosts(prev => ({ ...prev, dailyRockets: result.rocketsLeft || 0 }))
    }
  }, [userId, maxEnergy])

  // Use full energy boost
  const useFullEnergyBoostHandler = useCallback(async () => {
    if (!userId) return

    const result = await useFullEnergyBoost(userId)
    if (result.success) {
      setEnergy(result.newEnergy || maxEnergy)
      setBoosts(prev => ({ ...prev, energyFullUsed: true }))
    }
  }, [userId, maxEnergy])

  // Find combo card
  const findComboCard = useCallback(async (cardIndex: number) => {
    if (!userId) return

    const result = await findDailyComboCard(userId, cardIndex)
    if (result.success) {
      // Refresh combo data
      const combo = await getUserDailyCombo(userId)
      if (combo) {
        setDailyCombo({
          cardIds: combo.card_ids || [1, 2, 3],
          foundCardIds: combo.found_card_ids || [],
          reward: combo.reward || 100000,
          isCompleted: combo.is_completed || false,
        })
      }
    }
  }, [userId])

  const value: UserContextType = {
    userId,
    telegramId,
    username,
    coins,
    energy,
    maxEnergy,
    earnPerTap,
    hourlyEarn,
    league,
    isLoading,
    boosts,
    dailyCombo,
    updateCoins: updateCoinsHandler,
    updateEnergy: updateEnergyHandler,
    handleTap,
    refreshUserData,
    upgradeBoost: upgradeBoostHandler,
    useRocketBoost: useRocketBoostHandler,
    useFullEnergyBoost: useFullEnergyBoostHandler,
    findComboCard,
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950">
        <div className="text-white text-xl">Loading...</div>
      </div>
    )
  }

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>
}

export function useUser() {
  const context = useContext(UserContext)
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider")
  }
  return context
}

// Telegram WebApp type declaration
declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        initData: string
        initDataUnsafe: {
          user?: {
            id: number
            first_name: string
            last_name?: string
            username?: string
            language_code: string
          }
        }
      }
    }
  }
}
