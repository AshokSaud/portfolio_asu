import React, { useEffect, useMemo, useState } from "react";

import {
  getAbout,
  addAbout,
  updateAbout,
  setSaveStatus,
  type IAboutInput,
} from "../../../../store/aboutSlice";
import { useAppDispatch, useAppSelector } from "../../../../store/hooks";
import AdminLayout from "../../AdminLayout";
import { Status } from "../../../../Global/types/types";

// same place your public About page loads the photo from
const PHOTO_BASE = "http://localhost:3000/uploads/";

interface AboutForm {
  name: string;
  role: string;
  intro: string[]; // one item per paragraph
  location: string;
  timeZone: string;
  replyNote: string;
  openToWork: boolean;
}

const emptyForm: AboutForm = {
  name: "",
  role: "",
  intro: [""],
  location: "",
  timeZone: "Asia/Kathmandu",
  replyNote: "",
  openToWork: true,
};

const inputClass =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-base text-black placeholder-gray-400 focus:border-black focus:outline-none focus:ring-2 focus:ring-black/10";

// the clock on the About page breaks if the time zone name is wrong, so check it first
function isValidTimeZone(timeZone: string) {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone });
    return true;
  } catch {
    return false;
  }
}

const AboutAdmin: React.FC = () => {
  const dispatch = useAppDispatch();
  const { about, status, saveStatus, saveError } = useAppSelector((store) => store.about);

  const [form, setForm] = useState<AboutForm>(emptyForm);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoFailed, setPhotoFailed] = useState(false);
  const [fileKey, setFileKey] = useState(0); // changing it empties the file input
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    dispatch(setSaveStatus(null));
    dispatch(getAbout());
  }, [dispatch]);

  // fill the form once the saved data arrives
  useEffect(() => {
    if (!about) return;
    setForm({
      name: about.name || "",
      role: about.role || "",
      intro: Array.isArray(about.intro) && about.intro.length > 0 ? about.intro : [""],
      location: about.location || "",
      timeZone: about.timeZone || "",
      replyNote: about.replyNote || "",
      openToWork: Boolean(about.openToWork),
    });
  }, [about]);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function changeParagraph(index: number, value: string) {
    setForm({ ...form, intro: form.intro.map((p, i) => (i === index ? value : p)) });
  }

  function addParagraph() {
    setForm({ ...form, intro: [...form.intro, ""] });
  }

  function removeParagraph(index: number) {
    setForm({ ...form, intro: form.intro.filter((_, i) => i !== index) });
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setPhotoFile(e.target.files?.[0] || null);
    setPhotoFailed(false);
  }

  async function handleSubmit(e: React.SyntheticEvent) {
    e.preventDefault();
    setNotice("");
    setFormError("");

    const timeZone = form.timeZone.trim();
    if (!isValidTimeZone(timeZone)) {
      setFormError(`"${timeZone}" is not a valid time zone. Use a name like Asia/Kathmandu or Australia/Sydney.`);
      return;
    }

    const data: IAboutInput = {
      name: form.name.trim(),
      role: form.role.trim(),
      intro: form.intro.map((p) => p.trim()).filter(Boolean),
      location: form.location.trim(),
      timeZone,
      replyNote: form.replyNote.trim(),
      openToWork: form.openToWork,
      photo: photoFile,
    };

    const isUpdate = Boolean(about);
    const ok = await dispatch(isUpdate ? updateAbout(data) : addAbout(data));
    if (ok) {
      setNotice(isUpdate ? "About section updated." : "About section added.");
      setPhotoFile(null);
      setFileKey((k) => k + 1);
    }
  }

  const saving = saveStatus === Status.LOADING;
  const isUpdate = Boolean(about);

  // photo preview: new file if picked, otherwise the saved photo
  const filePreview = useMemo(() => (photoFile ? URL.createObjectURL(photoFile) : ""), [photoFile]);
  const savedPhoto = about?.photoUrl ? PHOTO_BASE + encodeURIComponent(about.photoUrl) : "";
  const previewSrc = filePreview || (photoFailed ? "" : savedPhoto);

  // first load
  if (!about && status === Status.LOADING) {
    return (
      <AdminLayout>
        <div className="min-h-screen bg-white px-6 py-10 text-lg text-gray-500 sm:px-10">Loading about section...</div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="min-h-screen bg-white px-6 py-10 font-[Inter,sans-serif] text-black sm:px-10">
        <div className="mx-auto max-w-7xl">
          {/* Header */}
          <div className="mb-8">
            <p className="text-sm font-medium uppercase tracking-widest text-gray-500">Admin</p>
            <h1 className="mt-2 font-[Space_Grotesk,sans-serif] text-4xl font-semibold tracking-tight text-black sm:text-5xl">
              About me
            </h1>
            <p className="mt-3 text-lg text-gray-600">
              {isUpdate
                ? "Change what shows at the top of your About page."
                : "Nothing is saved yet. Fill this in to add your About section."}
            </p>
          </div>

          {/* Messages */}
          {notice && (
            <div className="mb-6 rounded-xl border border-green-300 bg-green-50 px-4 py-3 text-green-800">
              {notice}
            </div>
          )}
          {formError && (
            <div className="mb-6 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-red-700">
              {formError}
            </div>
          )}
          {saveStatus === Status.ERROR && (
            <div className="mb-6 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-red-700">
              {saveError || "Something went wrong. Please try again."}
            </div>
          )}
          {!about && status === Status.ERROR && (
            <div className="mb-6 rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-gray-700">
              No About content was found. If you already added it, check that your backend is running.
            </div>
          )}

          <div className="grid gap-8 lg:grid-cols-3">
            {/* Form */}
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm lg:col-span-2"
            >
              <h2 className="mb-6 text-2xl font-semibold">{isUpdate ? "Update about section" : "Add about section"}</h2>

              <div className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-2 block text-sm font-medium text-black">
                      Name <span className="text-red-600">*</span>
                    </span>
                    <input name="name" value={form.name} onChange={handleChange} required className={inputClass} />
                  </label>
                  <label className="block">
                    <span className="mb-2 block text-sm font-medium text-black">
                      Role <span className="text-red-600">*</span>
                    </span>
                    <input
                      name="role"
                      value={form.role}
                      onChange={handleChange}
                      required
                      placeholder="Full Stack Developer"
                      className={inputClass}
                    />
                  </label>
                </div>

                {/* Intro paragraphs */}
                <div>
                  <span className="mb-2 block text-sm font-medium text-black">Intro paragraphs</span>
                  <div className="space-y-3">
                    {form.intro.map((paragraph, index) => (
                      <div key={index} className="flex items-start gap-3">
                        <textarea
                          value={paragraph}
                          onChange={(e) => changeParagraph(index, e.target.value)}
                          rows={3}
                          placeholder={`Paragraph ${index + 1}`}
                          className={inputClass}
                        />
                        <button
                          type="button"
                          onClick={() => removeParagraph(index)}
                          disabled={form.intro.length === 1}
                          className="rounded-lg border border-red-300 bg-white px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={addParagraph}
                    className="mt-3 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-black hover:bg-gray-100"
                  >
                    + Add paragraph
                  </button>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-2 block text-sm font-medium text-black">Location</span>
                    <input
                      name="location"
                      value={form.location}
                      onChange={handleChange}
                      placeholder="Kathmandu, Nepal"
                      className={inputClass}
                    />
                  </label>
                  <label className="block">
                    <span className="mb-2 block text-sm font-medium text-black">
                      Time zone <span className="text-red-600">*</span>
                    </span>
                    <input
                      name="timeZone"
                      value={form.timeZone}
                      onChange={handleChange}
                      required
                      placeholder="Asia/Kathmandu"
                      className={inputClass}
                    />
                    <span className="mt-1 block text-xs text-gray-500">
                      Used for the clock, for example Asia/Kathmandu or Australia/Sydney.
                    </span>
                  </label>
                </div>

                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-black">Reply note</span>
                  <input
                    name="replyNote"
                    value={form.replyNote}
                    onChange={handleChange}
                    placeholder="I usually reply within a day."
                    className={inputClass}
                  />
                  <span className="mt-1 block text-xs text-gray-500">Shown under the clock. Leave empty to hide it.</span>
                </label>

                <label className="flex items-center gap-3 rounded-xl border border-gray-300 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={form.openToWork}
                    onChange={(e) => setForm({ ...form, openToWork: e.target.checked })}
                    className="h-5 w-5 accent-black"
                  />
                  <span className="text-base font-medium text-black">Open to work</span>
                </label>

                {/* Photo upload */}
                <div>
                  <span className="mb-2 block text-sm font-medium text-black">Photo</span>
                  <div className="flex items-center gap-4">
                    {previewSrc ? (
                      <img
                        src={previewSrc}
                        alt="Preview"
                        onError={() => setPhotoFailed(true)}
                        className="h-24 w-24 rounded-2xl border border-gray-200 object-cover"
                      />
                    ) : (
                      <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-gray-100 text-xs text-gray-500">
                        No photo
                      </div>
                    )}
                    <input
                      key={fileKey}
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="block w-full text-sm text-black file:mr-4 file:rounded-full file:border-0 file:bg-black file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-gray-800"
                    />
                  </div>
                  {isUpdate && (
                    <p className="mt-2 text-sm text-gray-500">Leave the photo empty to keep the current one.</p>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="mt-8 w-full rounded-full bg-black px-6 py-4 text-base font-semibold text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Saving..." : isUpdate ? "Update about section" : "Add about section"}
              </button>
            </form>

            {/* Currently saved */}
            <div className="h-fit rounded-2xl border border-gray-200 bg-gray-50 p-8">
              <h2 className="mb-6 text-2xl font-semibold">Currently saved</h2>

              {!about ? (
                <p className="text-gray-500">Nothing saved yet.</p>
              ) : (
                <dl className="divide-y divide-gray-200 text-base">
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="text-gray-500">ID</dt>
                    <dd className="break-all text-right text-sm text-gray-700">{about.id}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="text-gray-500">Name</dt>
                    <dd className="text-right font-medium">{about.name}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="text-gray-500">Role</dt>
                    <dd className="text-right font-medium">{about.role}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="text-gray-500">Location</dt>
                    <dd className="text-right font-medium">{about.location || "-"}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="text-gray-500">Time zone</dt>
                    <dd className="text-right font-medium">{about.timeZone || "-"}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="text-gray-500">Open to work</dt>
                    <dd className="text-right font-medium">{about.openToWork ? "Yes" : "No"}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="text-gray-500">Intro paragraphs</dt>
                    <dd className="text-right font-medium">{Array.isArray(about.intro) ? about.intro.length : 0}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="text-gray-500">Facts</dt>
                    <dd className="text-right font-medium">{about.facts?.length ?? 0}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="text-gray-500">Visible services</dt>
                    <dd className="text-right font-medium">{about.services?.length ?? 0}</dd>
                  </div>
                </dl>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AboutAdmin;