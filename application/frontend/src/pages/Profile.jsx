import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  getUserProfile,
  updateUserProfile,
} from '../services/authService.js';
import { toast } from '../services/toastService.js';

function Profile({ edit = false }) {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login', {
        replace: true,
        state: { message: 'Please log in to view your profile.', from: '/profile' },
      });
      return;
    }

    const loadProfile = async () => {
      try {
        setLoading(true);
        const response = await getUserProfile();
        setProfile(response.user);
        setFormData((current) => ({
          ...current,
          name: response.user.name,
          email: response.user.email,
        }));
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [navigate]);

  const handleChange = (event) => {
    setFormData((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (formData.password && formData.password.length < 8) {
      toast.error('Password must contain at least 8 characters.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    try {
      setSaving(true);
      const response = await updateUserProfile({
        name: formData.name.trim(),
        email: formData.email.trim(),
        ...(formData.password ? { password: formData.password } : {}),
      });

      setProfile(response.user);
      setFormData((current) => ({
        ...current,
        name: response.user.name,
        email: response.user.email,
        password: '',
        confirmPassword: '',
      }));
      toast.success(response.message);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] px-4 py-16 text-center text-[var(--muted)]">
        Loading your profile...
      </div>
    );
  }

  const initials = profile?.name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  return (
    <div className="mx-auto min-h-[70vh] max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-orange-600">
          Account
        </p>
        <h1 className="mt-2 text-3xl font-bold text-[var(--heading)] sm:text-4xl">
          {edit ? 'Edit profile' : 'My profile'}
        </h1>
      </div>

      <div className="grid gap-6 md:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="h-fit rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-orange-600 text-2xl font-bold text-white">
              {initials}
            </div>
            <h2 className="mt-4 font-bold text-[var(--heading)]">{profile?.name}</h2>
            <p className="mt-1 break-all text-sm text-[var(--muted)]">{profile?.email}</p>
            <span className="mt-4 rounded-full bg-orange-50 px-3 py-1 text-xs font-bold uppercase text-orange-700">
              {profile?.role}
            </span>
          </div>

          <div className="mt-6 space-y-2 border-t border-[var(--border)] pt-4">
            <Link
              to="/profile"
              className={`block rounded-lg px-3 py-2 text-sm font-semibold ${
                !edit
                  ? 'bg-orange-50 text-orange-700'
                  : 'text-[var(--muted)] hover:bg-[var(--surface-soft)]'
              }`}
            >
              Profile overview
            </Link>
            <Link
              to="/profile/edit"
              className={`block rounded-lg px-3 py-2 text-sm font-semibold ${
                edit
                  ? 'bg-orange-50 text-orange-700'
                  : 'text-[var(--muted)] hover:bg-[var(--surface-soft)]'
              }`}
            >
              Edit profile
            </Link>
          </div>
        </aside>

        <main className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm sm:p-8">
          {!edit ? (
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="profile-field">
                <span>Full name</span>
                <strong>{profile?.name}</strong>
              </div>
              <div className="profile-field">
                <span>Email address</span>
                <strong>{profile?.email}</strong>
              </div>
              <div className="profile-field">
                <span>Account role</span>
                <strong className="capitalize">{profile?.role}</strong>
              </div>
              <div className="profile-field">
                <span>Member since</span>
                <strong>
                  {profile?.created_at
                    ? new Date(profile.created_at).toLocaleDateString('en-IN', {
                        dateStyle: 'medium',
                      })
                    : '-'}
                </strong>
              </div>
              <div className="sm:col-span-2">
                <Link
                  to="/profile/edit"
                  className="inline-flex rounded-xl bg-orange-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-700"
                >
                  Edit profile
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="form-label" htmlFor="profile-name">Full name</label>
                <input
                  id="profile-name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="form-input"
                />
              </div>
              <div>
                <label className="form-label" htmlFor="profile-email">Email address</label>
                <input
                  id="profile-email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="form-input"
                />
              </div>
              <div>
                <label className="form-label" htmlFor="profile-password">
                  New password <span className="font-normal">(optional)</span>
                </label>
                <input
                  id="profile-password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  minLength={8}
                  autoComplete="new-password"
                  className="form-input"
                  placeholder="Leave blank to keep it"
                />
              </div>
              <div>
                <label className="form-label" htmlFor="profile-confirm">
                  Confirm new password
                </label>
                <input
                  id="profile-confirm"
                  name="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  minLength={8}
                  autoComplete="new-password"
                  className="form-input"
                  placeholder="Repeat new password"
                />
              </div>
              <div className="flex flex-wrap gap-3 sm:col-span-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-orange-600 px-5 py-3 text-sm font-bold text-white hover:bg-orange-700 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save changes'}
                </button>
                <Link
                  to="/profile"
                  className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-bold text-[var(--heading)] hover:bg-[var(--surface-soft)]"
                >
                  Cancel
                </Link>
              </div>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}

export default Profile;
