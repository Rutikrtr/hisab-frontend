import axios from 'axios'
import type { Group, GroupDetail, Member, Expense, HisaabOut, ExpenseCreate } from '../types'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

// Groups
export const getGroups = () => api.get<Group[]>('/groups').then(r => r.data)
export const createGroup = (data: { name: string; description?: string; emoji?: string }) =>
  api.post<Group>('/groups', data).then(r => r.data)
export const getGroup = (id: number) =>
  api.get<GroupDetail>(`/groups/${id}`).then(r => r.data)
export const deleteGroup = (id: number) => api.delete(`/groups/${id}`)

// Members
export const addMember = (groupId: number, name: string) =>
  api.post<Member>(`/groups/${groupId}/members`, { name }).then(r => r.data)
export const removeMember = (groupId: number, memberId: number) =>
  api.delete(`/groups/${groupId}/members/${memberId}`)

// Expenses
export const addExpense = (groupId: number, data: ExpenseCreate) =>
  api.post<Expense>(`/groups/${groupId}/expenses`, data).then(r => r.data)
export const deleteExpense = (expenseId: number) => api.delete(`/expenses/${expenseId}`)

// Hisaab
export const getHisaab = (groupId: number) =>
  api.get<HisaabOut>(`/groups/${groupId}/hisaab`).then(r => r.data)
