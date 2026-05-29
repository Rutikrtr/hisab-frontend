import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Users, Trash2, IndianRupee } from 'lucide-react'
import toast from 'react-hot-toast'
import { getGroups, createGroup, deleteGroup } from '../api'
import type { Group } from '../types'

const GROUP_EMOJIS = ['👥', '🏖️', '🏠', '✈️', '🎉', '🍕', '🏔️', '🎓', '💼', '🏋️']

export default function HomePage() {
  const [groups, setGroups] = useState<Group[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ name: '', description: '', emoji: '👥' })
  const [creating, setCreating] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    loadGroups()
  }, [])

  async function loadGroups() {
    try {
      const data = await getGroups()
      setGroups(data)
    } catch {
      toast.error('Could not load groups')
    } finally {
      setLoading(false)
    }
  }

  async function handleCreate() {
    if (!form.name.trim()) return toast.error('Enter a group name')
    setCreating(true)
    try {
      const g = await createGroup(form)
      setGroups(prev => [g, ...prev])
      setShowCreate(false)
      setForm({ name: '', description: '', emoji: '👥' })
      toast.success('Group created!')
      navigate(`/group/${g.id}`)
    } catch {
      toast.error('Could not create group')
    } finally {
      setCreating(false)
    }
  }

  async function handleDelete(e: React.MouseEvent, id: number) {
    e.stopPropagation()
    if (!confirm('Delete this group and all its data?')) return
    try {
      await deleteGroup(id)
      setGroups(prev => prev.filter(g => g.id !== id))
      toast.success('Deleted')
    } catch {
      toast.error('Could not delete')
    }
  }

  return (
    <div className="anim-fade-up">
      {/* Header */}
      <div style={{ marginBottom: 32, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.5px', marginBottom: 6 }}>
            Your Groups
          </h1>
          <p style={{ color: 'var(--text2)', fontSize: 15 }}>
            Split expenses. Know who owes what.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          <Plus size={16} /> New Group
        </button>
      </div>

      {/* Create Group Modal */}
      {showCreate && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 200, padding: 24,
        }} onClick={() => setShowCreate(false)}>
          <div className="card anim-scale-in" style={{ width: '100%', maxWidth: 440, padding: 28 }}
            onClick={e => e.stopPropagation()}>
            <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 20 }}>Create Group</h2>

            {/* Emoji picker */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
              {GROUP_EMOJIS.map(em => (
                <button key={em} onClick={() => setForm(f => ({ ...f, emoji: em }))}
                  style={{
                    width: 40, height: 40, borderRadius: 10, fontSize: 20,
                    background: form.emoji === em ? 'var(--accent)' : 'var(--bg3)',
                    border: form.emoji === em ? '2px solid var(--accent)' : '2px solid transparent',
                    cursor: 'pointer', transition: 'all 0.15s',
                  }}>
                  {em}
                </button>
              ))}
            </div>

            <input className="input" placeholder="Group name (e.g. Goa Trip)"
              value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              style={{ marginBottom: 12 }}
              onKeyDown={e => e.key === 'Enter' && handleCreate()} />

            <input className="input" placeholder="Description (optional)"
              value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              style={{ marginBottom: 20 }} />

            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowCreate(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" style={{ flex: 2 }}
                onClick={handleCreate} disabled={creating}>
                {creating ? 'Creating…' : 'Create Group →'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
          {[1, 2, 3].map(i => (
            <div key={i} className="skeleton" style={{ height: 140 }} />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && groups.length === 0 && (
        <div style={{ textAlign: 'center', padding: '80px 20px' }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>₹</div>
          <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>No groups yet</h3>
          <p style={{ color: 'var(--text2)', marginBottom: 24, fontSize: 15 }}>
            Create your first group to start splitting expenses
          </p>
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
            <Plus size={16} /> Create First Group
          </button>
        </div>
      )}

      {/* Groups Grid */}
      {!loading && groups.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
          {groups.map((group, i) => (
            <div key={group.id} className="card card-hover"
              style={{ padding: 22, cursor: 'pointer', animationDelay: `${i * 0.05}s` }}
              onClick={() => navigate(`/group/${group.id}`)}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                <div style={{ fontSize: 36 }}>{group.emoji}</div>
                <button onClick={e => handleDelete(e, group.id)}
                  style={{ background: 'none', padding: 6, borderRadius: 8, color: 'var(--text3)',
                    transition: 'color 0.15s', cursor: 'pointer' }}
                  onMouseEnter={e => (e.currentTarget.style.color = 'var(--red)')}
                  onMouseLeave={e => (e.currentTarget.style.color = 'var(--text3)')}>
                  <Trash2 size={15} />
                </button>
              </div>

              <h3 style={{ fontWeight: 700, fontSize: 17, marginBottom: 4, letterSpacing: '-0.2px' }}>
                {group.name}
              </h3>
              {group.description && (
                <p style={{ color: 'var(--text2)', fontSize: 13, marginBottom: 12 }}>{group.description}</p>
              )}

              <div style={{ display: 'flex', gap: 12, marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--text2)', fontSize: 13 }}>
                  <Users size={13} />
                  <span>{group.member_count} members</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--text2)', fontSize: 13 }}>
                  <IndianRupee size={13} />
                  <span>₹{group.total_expenses.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
