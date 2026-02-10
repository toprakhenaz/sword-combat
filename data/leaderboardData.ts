export interface LeaderboardUser {
  id: string
  username: string
  coins: number
  league: number
  rank: number
  avatar?: string
  hourlyEarn?: number
}

export const MOCK_LEADERBOARD_DATA: LeaderboardUser[] = [
  {
    id: "1",
    username: "Sword Master",
    coins: 15420000,
    league: 7,
    rank: 1,
    hourlyEarn: 125000,
  },
  {
    id: "2",
    username: "Dragon Slayer",
    coins: 12350000,
    league: 7,
    rank: 2,
    hourlyEarn: 98000,
  },
  {
    id: "3",
    username: "Shadow Ninja",
    coins: 9870000,
    league: 6,
    rank: 3,
    hourlyEarn: 75000,
  },
  {
    id: "4",
    username: "Thunder Knight",
    coins: 7540000,
    league: 6,
    rank: 4,
    hourlyEarn: 62000,
  },
  {
    id: "5",
    username: "Fire Mage",
    coins: 6120000,
    league: 5,
    rank: 5,
    hourlyEarn: 51000,
  },
  {
    id: "6",
    username: "Ice Warrior",
    coins: 4890000,
    league: 5,
    rank: 6,
    hourlyEarn: 42000,
  },
  {
    id: "7",
    username: "Wind Archer",
    coins: 3760000,
    league: 4,
    rank: 7,
    hourlyEarn: 35000,
  },
  {
    id: "8",
    username: "Earth Guardian",
    coins: 2840000,
    league: 4,
    rank: 8,
    hourlyEarn: 28000,
  },
  {
    id: "9",
    username: "Light Paladin",
    coins: 2120000,
    league: 3,
    rank: 9,
    hourlyEarn: 22000,
  },
  {
    id: "10",
    username: "Dark Assassin",
    coins: 1650000,
    league: 3,
    rank: 10,
    hourlyEarn: 18000,
  },
  {
    id: "11",
    username: "Storm Ranger",
    coins: 1280000,
    league: 2,
    rank: 11,
    hourlyEarn: 14000,
  },
  {
    id: "12",
    username: "Crystal Mage",
    coins: 985000,
    league: 2,
    rank: 12,
    hourlyEarn: 11000,
  },
  {
    id: "13",
    username: "Steel Berserker",
    coins: 756000,
    league: 2,
    rank: 13,
    hourlyEarn: 8500,
  },
  {
    id: "14",
    username: "Mystic Shaman",
    coins: 589000,
    league: 1,
    rank: 14,
    hourlyEarn: 6500,
  },
  {
    id: "15",
    username: "Frost Hunter",
    coins: 432000,
    league: 1,
    rank: 15,
    hourlyEarn: 5000,
  },
]

export async function getLeaderboardData(): Promise<LeaderboardUser[]> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500))
  return MOCK_LEADERBOARD_DATA
}

export async function getUserRank(userId: string): Promise<number> {
  const data = await getLeaderboardData()
  const user = data.find(u => u.id === userId)
  return user?.rank || 999
}
