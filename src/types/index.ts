export interface Member {
  id: number
  name: string
  group_id: number
}

export interface Expense {
  id: number
  title: string
  amount: number
  category: string
  paid_by: number
  paid_by_name?: string
  group_id: number
  created_at: string
}

export interface Group {
  id: number
  name: string
  description?: string
  emoji: string
  created_at: string
  member_count: number
  total_expenses: number
}

export interface GroupDetail {
  id: number
  name: string
  description?: string
  emoji: string
  created_at: string
  members: Member[]
  expenses: Expense[]
}

export interface MemberBalance {
  member_id: number
  name: string
  total_paid: number
  total_owed: number
  net_balance: number
}

export interface Settlement {
  from_member: string
  to_member: string
  amount: number
}

export interface HisaabOut {
  group_id: number
  group_name: string
  total_expenses: number
  member_balances: MemberBalance[]
  settlements: Settlement[]
}

export interface ExpenseCreate {
  title: string
  amount: number
  category?: string
  paid_by: number
  split_among?: number[]
}

export const CATEGORIES = [
  { label: 'Food', emoji: '🍕' },
  { label: 'Travel', emoji: '✈️' },
  { label: 'Hotel', emoji: '🏨' },
  { label: 'Shopping', emoji: '🛍️' },
  { label: 'Entertainment', emoji: '🎬' },
  { label: 'Drinks', emoji: '🍻' },
  { label: 'General', emoji: '💰' },
]
