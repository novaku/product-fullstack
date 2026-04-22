import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { userApi } from '../api/client'
import { useAuth } from '../context/AuthContext'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'
import toast from 'react-hot-toast'

export default function Profile() {
  const { user: authUser, logout } = useAuth()
  const queryClient = useQueryClient()
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ name: '', phone: '', address: '' })
  const [errors, setErrors] = useState({})

  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: () => userApi.getProfile().then((r) => r.data),
    onSuccess: (data) => {
      setForm({ name: data.name || '', phone: data.phone || '', address: data.address || '' })
    },
  })

  const set = (key, val) => {
    setForm((prev) => ({ ...prev, [key]: val }))
    setErrors((prev) => ({ ...prev, [key]: '' }))
  }

  const handleEdit = () => {
    setForm({
      name: profile?.name || '',
      phone: profile?.phone || '',
      address: profile?.address || '',
    })
    setEditing(true)
  }

  const validate = () => {
    const e = {}
    if (!form.name || form.name.trim().length < 2) e.name = 'Name must be at least 2 characters'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!validate()) return
    try {
      setSaving(true)
      await userApi.updateProfile(form)
      await queryClient.invalidateQueries({ queryKey: ['profile'] })
      toast.success('Profile updated!')
      setEditing(false)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update')
    } finally {
      setSaving(false)
    }
  }

  if (isLoading) return <div className="flex justify-center py-32"><Spinner size="lg" /></div>

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Profile</h1>

      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
        {/* Avatar */}
        <div className="flex items-center gap-4 mb-6">
          <div className="h-14 w-14 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xl">
            {profile?.name?.[0]?.toUpperCase() || '?'}
          </div>
          <div>
            <p className="font-semibold text-gray-900">{profile?.name}</p>
            <p className="text-sm text-gray-500">{profile?.email}</p>
          </div>
        </div>

        {!editing ? (
          <div className="space-y-4">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Full Name</p>
              <p className="text-sm text-gray-900 mt-1">{profile?.name || '—'}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Email</p>
              <p className="text-sm text-gray-900 mt-1">{profile?.email}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Phone</p>
              <p className="text-sm text-gray-900 mt-1">{profile?.phone || '—'}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Address</p>
              <p className="text-sm text-gray-900 mt-1">{profile?.address || '—'}</p>
            </div>
            <div className="flex gap-3 pt-2">
              <Button onClick={handleEdit} variant="outline">Edit Profile</Button>
              <Button onClick={logout} variant="danger" size="md">Logout</Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4">
            <Input
              label="Full Name"
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              error={errors.name}
            />
            <Input
              label="Phone Number"
              type="tel"
              value={form.phone}
              onChange={(e) => set('phone', e.target.value)}
            />
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Address</label>
              <textarea
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                rows={3}
                value={form.address}
                onChange={(e) => set('address', e.target.value)}
                placeholder="Your default shipping address"
              />
            </div>
            <div className="flex gap-3 pt-2">
              <Button type="submit" loading={saving}>Save Changes</Button>
              <Button type="button" variant="outline" onClick={() => setEditing(false)}>Cancel</Button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
