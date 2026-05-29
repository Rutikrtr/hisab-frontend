import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowRight, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from 'recharts'
import toast from 'react-hot-toast'
import { getHisaab, getGroup } from '../api'
import type { HisaabOut, GroupDetail } from '../types'

const CHART_COLORS = ['#7c6af7', '#34d399', '#fbbf24', '#f87171', '#60a5fa', '#f472b6', '#a78bfa']

export default function HisaabPage() {
  const { id } = useParams<{ id: string }>()
  const groupId = Number(id)
  const navigate = useNavigate()

  const [hisaab, setHisaab] = useState<HisaabOut | null>(null)
  const [group, setGroup] = useState<GroupDetail | null>(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    try {
      // ✅ Both fetched in parallel — faster than sequential
      const [h, g] = await Promise.all([getHisaab(groupId), getGroup(groupId)])
      setHisaab(h)
      setGroup(g)
    } catch {
      toast.error('Could not load hisaab')
    } finally {
      setLoading(false)
    }
  }, [groupId])

  useEffect(() => { load() }, [load])

  if (loading) return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {[1, 2, 3, 4].map(i => <div key={i} className="skeleton" style={{ height: 80 }} />)}
    </div>
  )
  if (!hisaab || !group) return <div>Not found</div>

  const memberCount = group.members.length
  // ✅ Per-head expense = total / number of members
  const perHeadExpense = memberCount > 0
    ? hisaab.total_expenses / memberCount
    : hisaab.total_expenses

  // Category breakdown for pie chart
  const categoryMap: Record<string, number> = {}
  for (const exp of group.expenses) {
    const cat = exp.category || 'General'
    categoryMap[cat] = (categoryMap[cat] || 0) + exp.amount
  }
  const pieData = Object.entries(categoryMap).map(([name, value]) => ({ name, value }))

  // Balance bar data
  const barData = hisaab.member_balances.map(m => ({
    name: m.name,
    balance: m.net_balance,
  }))

  return (
    <div className="anim-fade-up">

      {/* ── Header ── */}
      <div style={{
        marginBottom: 24,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        flexWrap: 'wrap',
        gap: 12,
      }}>
        <div>
          <h1 style={{
            fontSize: 'clamp(20px, 5vw, 26px)',
            fontWeight: 800,
            letterSpacing: '-0.5px',
            marginBottom: 4,
          }}>
            Final Hisaab 🧮
          </h1>
          <p style={{ color: 'var(--text2)', fontSize: 14 }}>{hisaab.group_name}</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{
            color: 'var(--text3)',
            fontSize: 10,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
          }}>
            Total Spent
          </div>
          <div style={{ fontSize: 'clamp(20px, 5vw, 28px)', fontWeight: 800, letterSpacing: '-0.5px' }}>
            ₹{hisaab.total_expenses.toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* ── Summary Stats: Total + Per Head + Members ── */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap' }}>
        {[
          {
            label: 'Total Expenses',
            value: `₹${hisaab.total_expenses.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`,
          },
          {
            label: 'Per Head',
            // ✅ This is the new per-head stat on Hisaab screen
            value: `₹${perHeadExpense.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`,
            highlight: true,
          },
          {
            label: 'Members',
            value: memberCount,
          },
          {
            label: 'Settlements',
            value: hisaab.settlements.length,
          },
        ].map(s => (
          <div
            key={s.label}
            className="card"
            style={{
              padding: '10px 16px',
              flex: '1 1 90px',
              minWidth: 90,
              border: s.highlight ? '1px solid rgba(124,106,247,0.4)' : undefined,
            }}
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
            <div style={{
              fontSize: 'clamp(15px, 4vw, 19px)',
              fontWeight: 700,
              color: s.highlight ? 'var(--accent)' : undefined,
            }}>
              {s.value}
            </div>
          </div>
        ))}
      </div>

      {/* ── Settlements — who pays whom ── */}
      <div
        className="card"
        style={{ padding: 20, marginBottom: 20, border: '1px solid rgba(124,106,247,0.25)' }}
      >
        <h2 style={{
          fontSize: 14,
          fontWeight: 700,
          marginBottom: 14,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}>
          <span style={{ fontSize: 18 }}>💸</span> Who Pays Whom
        </h2>

        {hisaab.settlements.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text2)' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🎉</div>
            <p style={{ fontWeight: 600 }}>Everyone's settled!</p>
            <p style={{ fontSize: 13, marginTop: 4, color: 'var(--text3)' }}>No payments needed</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {hisaab.settlements.map((s, i) => (
              <div
                key={i}
                className="anim-fade-up"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '12px 14px',
                  background: 'var(--bg3)',
                  borderRadius: 12,
                  border: '1px solid var(--border)',
                  animationDelay: `${i * 0.07}s`,
                  flexWrap: 'wrap',
                }}
              >
                {/* From */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 80 }}>
                  <div style={{
                    width: 30,
                    height: 30,
                    borderRadius: '50%',
                    flexShrink: 0,
                    background: `hsl(${(s.from_member.charCodeAt(0) * 47) % 360}, 60%, 35%)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 12,
                    fontWeight: 700,
                    color: 'white',
                  }}>
                    {s.from_member[0].toUpperCase()}
                  </div>
                  <span style={{ fontWeight: 600, fontSize: 14 }}>{s.from_member}</span>
                </div>

                {/* Arrow + amount */}
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 2,
                  flexShrink: 0,
                }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--amber)' }}>
                    ₹{s.amount.toLocaleString('en-IN')}
                  </div>
                  <ArrowRight size={16} color="var(--accent)" />
                </div>

                {/* To */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  flex: 1,
                  justifyContent: 'flex-end',
                  minWidth: 80,
                }}>
                  <span style={{ fontWeight: 600, fontSize: 14 }}>{s.to_member}</span>
                  <div style={{
                    width: 30,
                    height: 30,
                    borderRadius: '50%',
                    flexShrink: 0,
                    background: `hsl(${(s.to_member.charCodeAt(0) * 47) % 360}, 60%, 35%)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 12,
                    fontWeight: 700,
                    color: 'white',
                  }}>
                    {s.to_member[0].toUpperCase()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Member Balances ── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
        gap: 12,
        marginBottom: 20,
      }}>
        {hisaab.member_balances.map((m, i) => {
          const isPositive = m.net_balance > 0.01
          const isNegative = m.net_balance < -0.01
          return (
            <div
              key={m.member_id}
              className="card anim-fade-up"
              style={{ padding: 16, animationDelay: `${i * 0.06}s` }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <div style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  background: `hsl(${(m.member_id * 47) % 360}, 60%, 35%)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 13,
                  fontWeight: 700,
                  color: 'white',
                  flexShrink: 0,
                }}>
                  {m.name[0].toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontWeight: 700,
                    fontSize: 14,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}>
                    {m.name}
                  </div>
                  <div style={{
                    fontSize: 11,
                    fontWeight: 600,
                    marginTop: 2,
                    color: isPositive ? 'var(--green)' : isNegative ? 'var(--red)' : 'var(--text3)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 3,
                  }}>
                    {isPositive
                      ? <><TrendingUp size={11} /> Gets ₹{m.net_balance.toLocaleString('en-IN')}</>
                      : isNegative
                        ? <><TrendingDown size={11} /> Owes ₹{Math.abs(m.net_balance).toLocaleString('en-IN')}</>
                        : <><Minus size={11} /> Settled</>
                    }
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 14 }}>
                <div>
                  <div style={{
                    fontSize: 10,
                    color: 'var(--text3)',
                    fontWeight: 700,
                    marginBottom: 2,
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                  }}>
                    Paid
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>
                    ₹{m.total_paid.toLocaleString('en-IN')}
                  </div>
                </div>
                <div>
                  <div style={{
                    fontSize: 10,
                    color: 'var(--text3)',
                    fontWeight: 700,
                    marginBottom: 2,
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                  }}>
                    Share
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>
                    ₹{m.total_owed.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* ── Charts — stack on mobile ── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: 14,
        marginBottom: 28,
      }}>
        {/* Category breakdown pie */}
        {pieData.length > 0 && (
          <div className="card" style={{ padding: 18 }}>
            <h3 style={{
              fontSize: 12,
              fontWeight: 700,
              color: 'var(--text2)',
              marginBottom: 14,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}>
              By Category
            </h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
              <PieChart width={110} height={110}>
                <Pie
                  data={pieData}
                  cx={50}
                  cy={50}
                  innerRadius={28}
                  outerRadius={50}
                  dataKey="value"
                  strokeWidth={0}
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg2)',
                    border: '1px solid var(--border)',
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  formatter={(v: number) => [`₹${v.toLocaleString('en-IN')}`, '']}
                />
              </PieChart>
              <div style={{ flex: 1, minWidth: 100, display: 'flex', flexDirection: 'column', gap: 5 }}>
                {pieData.map((item, i) => (
                  <div key={item.name} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: CHART_COLORS[i % CHART_COLORS.length],
                      flexShrink: 0,
                    }} />
                    <span style={{ fontSize: 12, color: 'var(--text2)', flex: 1 }}>{item.name}</span>
                    <span style={{ fontSize: 12, fontWeight: 600 }}>
                      ₹{item.value.toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Net balances bar chart */}
        {barData.length > 0 && (
          <div className="card" style={{ padding: 18 }}>
            <h3 style={{
              fontSize: 12,
              fontWeight: 700,
              color: 'var(--text2)',
              marginBottom: 14,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}>
              Net Balances
            </h3>
            <ResponsiveContainer width="100%" height={110}>
              <BarChart data={barData} margin={{ top: 4, right: 4, left: -24, bottom: 4 }}>
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: 'var(--text2)' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: 'var(--text3)' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg2)',
                    border: '1px solid var(--border)',
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  formatter={(v: number) => [`₹${v.toLocaleString('en-IN')}`, 'Balance']}
                />
                <Bar dataKey="balance" radius={[5, 5, 0, 0]}>
                  {barData.map((entry, i) => (
                    <Cell key={i} fill={entry.balance >= 0 ? 'var(--green)' : 'var(--red)'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <button className="btn btn-ghost" onClick={() => navigate(`/group/${groupId}`)}>
        ← Back to Group
      </button>
    </div>
  )
}