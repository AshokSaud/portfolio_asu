
import { useEffect, useState } from 'react';
import { getProfile, updateProfile} from '../../../store/heroSlice';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import AdminLayout from '../AdminLayout'
import { Status } from '../../../Global/types/types';

const inputClass =
  "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base text-white placeholder-white/30 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/30";

const HeroPage: React.FC = () => {
 const dispatch = useAppDispatch();
  const { profile, status } = useAppSelector((store) => store.hero);
 
  const [form, setForm] = useState({ name: "", role: "", tagline: "", email: "", profileImage: "" });
  const [submitted, setSubmitted] = useState(false);
 
  // load the current hero section
  useEffect(() => {
    dispatch(getProfile());
  }, []);
 
  // fill the form once the data arrives
  useEffect(() => {
    if (profile) {
      setForm({
        name: profile.name || "",
        role: profile.role || "",
        tagline: profile.tagline || "",
        email: profile.email || "",
        profileImage:profile.profileImage || "",
      });
    }
  }, [profile]);
 
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }
 
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!profile?.id) return;
 
    setSubmitted(true);
    await dispatch(updateProfile({ ...profile, ...form }, String(profile.id)));
  }
 
  const loading = status === Status.LOADING;

 
  return (
    <AdminLayout>
           <div className="min-h-screen bg-[#09090D] px-6 py-10 font-[Inter,sans-serif] text-white sm:px-10">
      <div className="mx-auto max-w-6xl">
        {/* Page header */}
        <div className="mb-10">
          <p className="text-sm font-medium uppercase tracking-widest text-sky-400">Admin</p>
          <h1 className="mt-2 font-[Space_Grotesk,sans-serif] text-4xl font-semibold tracking-tight sm:text-5xl">
            Hero Section
          </h1>
          <p className="mt-3 text-lg text-white/60">
            See what is live on your home page and update it here.
          </p>
        </div>
 
        {!profile ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-10 text-center text-lg text-white/60">
            {loading ? "Loading hero section..." : "No hero section found."}
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-2">
            {/* Current data */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-8">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-2xl font-semibold">Current data</h2>
                <span className="rounded-full border border-sky-400/30 bg-sky-400/10 px-4 py-1 text-sm font-medium text-sky-300">
                  ID: {profile.id}
                </span>
              </div>
 
              {/* Small preview like the real hero */}
              <div className="mb-8 rounded-xl bg-black/40 p-6">
                <p className="font-[Space_Grotesk,sans-serif] text-3xl font-semibold leading-tight">
                  Hi, I'm{" "}
                  <span className="bg-gradient-to-r from-[#F472B6] to-[#38BDF8] bg-clip-text text-transparent">
                    {profile.name}
                  </span>
                </p>
                <p className="mt-3 text-lg text-white/70">
                  {profile.role} &amp; {profile.tagline}
                </p>
              </div>
 
              <dl className="divide-y divide-white/10 text-base">
                <div className="flex justify-between gap-4 py-4">
                  <dt className="text-white/50">Name</dt>
                  <dd className="text-right font-medium">{profile.name}</dd>
                </div>
                <div className="flex justify-between gap-4 py-4">
                  <dt className="text-white/50">Role</dt>
                  <dd className="text-right font-medium">{profile.role}</dd>
                </div>
                <div className="flex justify-between gap-4 py-4">
                  <dt className="text-white/50">Tagline</dt>
                  <dd className="text-right font-medium">{profile.tagline}</dd>
                </div>
                <div className="flex justify-between gap-4 py-4">
                  <dt className="text-white/50">Email</dt>
                  <dd className="break-all text-right font-medium">{profile.email}</dd>
                </div>
                <div className="flex justify-between gap-4 py-4">
                  <dt className="text-white/50">ProfileImage</dt>
                  <dd className="break-all text-right font-medium">{profile.profileImage}</dd>
                </div>
              </dl>
            </div>
 
            {/* Update form */}
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-white/10 bg-white/5 p-8"
            >
              <h2 className="mb-2 text-2xl font-semibold">Update hero section</h2>
              <p className="mb-8 text-white/50">Editing record with ID {profile.id}</p>
 
              {submitted && status === Status.SUCCESS && (
                <div className="mb-6 rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-3 text-green-300">
                  Hero section updated.
                </div>
              )}
              {submitted && status === Status.ERROR && (
                <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-300">
                  Update failed. Please try again.
                </div>
              )}
 
              <div className="space-y-6">
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-white/80">Name</span>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  />
                </label>
 
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-white/80">Role</span>
                  <input
                    name="role"
                    value={form.role}
                    onChange={handleChange}
                    required
                    placeholder="Full Stack Developer"
                    className={inputClass}
                  />
                </label>
 
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-white/80">Tagline</span>
                  <input
                    name="tagline"
                    value={form.tagline}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  />
                </label>
 
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-white/80">Email</span>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-white/80">ProfileImage</span>
                  <input
                    type="image"
                    name="ProfileImage"
                    value={form.profileImage}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  />
                </label>
              </div>
 
              <button
                type="submit"
                disabled={loading}
                className="mt-8 w-full rounded-full bg-white px-6 py-4 text-base font-semibold text-[#09090D] hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Updating..." : "Update hero section"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  
    </AdminLayout>
  )
}

export default HeroPage
