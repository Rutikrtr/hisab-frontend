import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { UserPlus, Plus, Trash2, Calculator, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { getGroup, addMember, removeMember, addExpense, deleteExpense } from '../api'
import type { GroupDetail, ExpenseCreate } from '../types'

export default function GroupPage() {
  const { id } = useParams<{ id: string }>()
  const groupId = Number(id)
  const navigate = useNavigate()

  const [group, setGroup] = useState<GroupDetail | null>(null)
  const [loading, setLoading] = useState(true)

  // Member form
  const [memberName, setMemberName] = useState('')
  const [addingMember, setAddingMember] = useState(false)

  // Expense form
  const [showExpenseForm, setShowExpenseForm] = useState(false)
  const [expForm, setExpForm] = useState<ExpenseCreate>({
    title: '', amount: 0, category: 'General', paid_by: 0, split_among: undefined
  })
  const [addingExpense, setAddingExpense] = useState(false)

  const load = useCallback(async () => {
    try {
      const data = await getGroup(groupId)
      setGroup(data)
      if (data.members.length > 0) {
        setExpForm(f => ({ ...f, paid_by: f.paid_by || data.members[0].id }))
      }
    } catch {
      toast.error('Could not load group')
    } finally {
      setLoading(false)
    }
  }, [groupId])

  useEffect(() => { load() }, [load])

  async function handleAddMember() {
    if (!memberName.trim()) return
    setAddingMember(true)
    try {
      const m = await addMember(groupId, memberName.trim())
      // ✅ Optimistic update — no re-fetch
      setGroup(g => g ? { ...g, members: [...g.members, m] } : g)
      setMemberName('')
      toast.success(`${m.name} added`)
    } catch {
      toast.error('Could not add member')
    } finally {
      setAddingMember(false)
    }
  }

  async function handleRemoveMember(memberId: number, name: string) {
    if (!confirm(`Remove ${name}?`)) return
    try {
      await removeMember(groupId, memberId)
      // ✅ Optimistic update
      setGroup(g => g ? { ...g, members: g.members.filter(m => m.id !== memberId) } : g)
      toast.success('Removed')
    } catch {
      toast.error('Could not remove')
    }
  }

  async function handleAddExpense() {
    if (!expForm.title.trim()) return toast.error('Enter expense title')
    if (!expForm.amount || expForm.amount <= 0) return toast.error('Enter a valid amount')
    if (!expForm.paid_by) return toast.error('Select who paid')

    setAddingExpense(true)
    try {
      const newExp = await addExpense(groupId, expForm)
      // ✅ Optimistic update — no re-fetch, this is why it was slow before
      setGroup(g => g ? { ...g, expenses: [...g.expenses, newExp] } : g)
      setShowExpenseForm(false)
      setExpForm(f => ({ ...f, title: '', amount: 0 }))
      toast.success('Expense added!')
    } catch {
      toast.error('Could not add expense')
    } finally {
      setAddingExpense(false)
    }
  }

  async function handleDeleteExpense(expenseId: number) {
    try {
      await deleteExpense(expenseId)
      // ✅ Optimistic update
      setGroup(g => g ? { ...g, expenses: g.expenses.filter(e => e.id !== expenseId) } : g)
      toast.success('Deleted')
    } catch {
      toast.error('Could not delete')
    }
  }

  if (loading) return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {[1, 2, 3].map(i => <div key={i} className="skeleton" style={{ height: 80 }} />)}
    </div>
  )

  if (!group) return <div style={{ color: 'var(--text2)' }}>Group not found</div>

  const totalExpenses = group.expenses.reduce((s, e) => s + e.amount, 0)

  return (
    <div className="anim-fade-up">

      {/* ── Group Header ── */}
      <div style={{ marginBottom: 24 }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: 12,
          flexWrap: 'wrap',
          marginBottom: 16,
        }}>
          <div>
            <h1 style={{
              fontSize: 'clamp(20px, 5vw, 26px)',
              fontWeight: 800,
              letterSpacing: '-0.5px',
              marginBottom: 4,
            }}>
              {group.emoji} {group.name}
            </h1>
            {group.description && (
              <p style={{ color: 'var(--text2)', fontSize: 14 }}>{group.description}</p>
            )}
          </div>
          <button
            className="btn btn-primary"
            onClick={() => navigate(`/group/${groupId}/hisaab`)}
            style={{ whiteSpace: 'nowrap' }}
          >
            <Calculator size={16} /> Final Hisaab
          </button>
        </div>

        {/* Stats row — 3 cards, wrap on mobile */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {[
            {
              label: 'Total Spent',
              value: `₹${totalExpenses.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`,
            },
            { label: 'Members', value: group.members.length },
            { label: 'Expenses', value: group.expenses.length },
          ].map(s => (
            <div
              key={s.label}
              className="card"
              style={{ padding: '10px 16px', flex: '1 1 90px', minWidth: 90 }}
            >
              <div style={{
                color: 'var(--text3)',
                fontSize: 10,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                marginBottom: 3,
              }}>
                {s.label}
              </div>
              <div style={{ fontSize: 'clamp(15px, 4vw, 20px)', fontWeight: 700 }}>{s.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Members ── */}
      <div style={{ marginBottom: 28 }}>
        <h2 style={{
          fontSize: 12,
          fontWeight: 700,
          color: 'var(--text2)',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          marginBottom: 10,
        }}>
          Members
        </h2>

        {/* Add member */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
          <input
            className="input"
            placeholder="Add member name"
            value={memberName}
            onChange={e => setMemberName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAddMember()}
            style={{ fontSize: 14, padding: '10px 14px' }}
          />
          <button
            className="btn btn-primary"
            style={{ padding: '10px 16px', flexShrink: 0 }}
            onClick={handleAddMember}
            disabled={addingMember}
          >
            <UserPlus size={15} />
          </button>
        </div>

        {/* Member chips */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {group.members.length === 0 && (
            <p style={{ color: 'var(--text3)', fontSize: 13 }}>No members yet</p>
          )}
          {group.members.map(m => (
            <div
              key={m.id}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                padding: '7px 12px',
                background: 'var(--bg2)',
                borderRadius: 24,
                border: '1px solid var(--border)',
              }}
            >
              <div style={{
                width: 22,
                height: 22,
                borderRadius: '50%',
                background: `hsl(${(m.id * 47) % 360}, 55%, 42%)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 11,
                fontWeight: 700,
                color: 'white',
                flexShrink: 0,
              }}>
                {m.name[0].toUpperCase()}
              </div>
              <span style={{ fontSize: 13, fontWeight: 500 }}>{m.name}</span>
              <button
                onClick={() => handleRemoveMember(m.id, m.name)}
                style={{
                  background: 'none',
                  color: 'var(--text3)',
                  padding: '0 2px',
                  borderRadius: 4,
                  cursor: 'pointer',
                  lineHeight: 1,
                  display: 'flex',
                }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--red)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--text3)')}
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* ── Expenses ── */}
      <div>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 12,
        }}>
          <h2 style={{
            fontSize: 12,
            fontWeight: 700,
            color: 'var(--text2)',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
          }}>
            Expenses
          </h2>
          <button
            className="btn btn-primary"
            style={{ padding: '8px 14px', fontSize: 13 }}
            onClick={() => {
              if (group.members.length === 0) return toast.error('Add members first')
              setExpForm(f => ({ ...f, paid_by: f.paid_by || group.members[0].id }))
              setShowExpenseForm(true)
            }}
          >
            <Plus size={14} /> Add
          </button>
        </div>

        {/* ── Add Expense Form — Title, Amount, Paid By only. No categories. ── */}
        {showExpenseForm && (
          <div
            className="card anim-scale-in"
            style={{ padding: 20, marginBottom: 14, border: '1px solid var(--accent)' }}
          >
            {/* Title + Amount */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
              gap: 10,
              marginBottom: 14,
            }}>
              <input
                className="input"
                placeholder="What was it? (e.g. Petrol, Biryani)"
                value={expForm.title}
                onChange={e => setExpForm(f => ({ ...f, title: e.target.value }))}
                autoFocus
              />
              <div style={{ position: 'relative' }}>
                <span style={{
                  position: 'absolute',
                  left: 13,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text2)',
                  fontSize: 16,
                  fontWeight: 700,
                  pointerEvents: 'none',
                }}>
                  ₹
                </span>
                <input
                  className="input"
                  type="number"
                  placeholder="Amount"
                  value={expForm.amount || ''}
                  onChange={e => setExpForm(f => ({ ...f, amount: parseFloat(e.target.value) || 0 }))}
                  onKeyDown={e => e.key === 'Enter' && handleAddExpense()}
                  style={{ paddingLeft: 30, fontWeight: 700, fontSize: 16 }}
                />
              </div>
            </div>

            {/* Paid by */}
            <div style={{ marginBottom: 16 }}>
              <label style={{
                fontSize: 11,
                color: 'var(--text3)',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                display: 'block',
                marginBottom: 8,
              }}>
                Paid by
              </label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {group.members.map(m => (
                  <button
                    key={m.id}
                    onClick={() => setExpForm(f => ({ ...f, paid_by: m.id }))}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 7,
                      padding: '8px 14px',
                      borderRadius: 24,
                      fontSize: 13,
                      fontWeight: 600,
                      background: expForm.paid_by === m.id ? 'var(--accent)' : 'var(--bg3)',
                      color: expForm.paid_by === m.id ? 'white' : 'var(--text2)',
                      border: expForm.paid_by === m.id
                        ? '2px solid var(--accent)'
                        : '2px solid transparent',
                      cursor: 'pointer',
                      transition: 'all 0.15s',
                    }}
                  >
                    <div style={{
                      width: 20,
                      height: 20,
                      borderRadius: '50%',
                      background: expForm.paid_by === m.id
                        ? 'rgba(255,255,255,0.3)'
                        : `hsl(${(m.id * 47) % 360}, 55%, 42%)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 10,
                      fontWeight: 700,
                      color: 'white',
                      flexShrink: 0,
                    }}>
                      {m.name[0].toUpperCase()}
                    </div>
                    {m.name}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                className="btn btn-ghost"
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={() => setShowExpenseForm(false)}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                style={{ flex: 2, justifyContent: 'center' }}
                onClick={handleAddExpense}
                disabled={addingExpense}
              >
                {addingExpense ? 'Adding…' : '+ Add Expense'}
              </button>
            </div>
          </div>
        )}

        {/* Empty state */}
        {group.expenses.length === 0 && !showExpenseForm && (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text3)' }}>
            <div style={{ fontSize: 40, marginBottom: 10 }}>🧾</div>
            <p style={{ fontSize: 14 }}>No expenses yet — add the first one!</p>
          </div>
        )}

        {/* Expense list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[...group.expenses].reverse().map(expense => {
            const perHead = group.members.length > 0
              ? expense.amount / group.members.length
              : expense.amount

            return (
              <div
                key={expense.id}
                className="card"
                style={{
                  padding: '12px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                {/* Avatar */}
                <div style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  flexShrink: 0,
                  background: `hsl(${((expense.paid_by_name?.[0]?.charCodeAt(0) ?? 65) * 47) % 360}, 50%, 32%)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 14,
                  fontWeight: 700,
                  color: 'white',
                }}>
                  {expense.paid_by_name?.[0]?.toUpperCase() ?? '?'}
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontWeight: 600,
                    fontSize: 14,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}>
                    {expense.title}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 1 }}>
                    Paid by{' '}
                    <span style={{ color: 'var(--text)', fontWeight: 600 }}>
                      {expense.paid_by_name}
                    </span>
                    {' · '}
                    <span style={{ color: 'var(--text3)' }}>
                      {new Date(expense.created_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </span>
                  </div>
                </div>

                {/* Amount + per head */}
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>
                    ₹{expense.amount.toLocaleString('en-IN')}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 1 }}>
                    ₹{perHead.toLocaleString('en-IN', { maximumFractionDigits: 0 })}/head
                  </div>
                </div>

                <button
                  onClick={() => handleDeleteExpense(expense.id)}
                  style={{
                    background: 'none',
                    color: 'var(--text3)',
                    padding: 6,
                    borderRadius: 8,
                    cursor: 'pointer',
                    transition: 'color 0.15s',
                    flexShrink: 0,
                    display: 'flex',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.color = 'var(--red)')}
                  onMouseLeave={e => (e.currentTarget.style.color = 'var(--text3)')}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}