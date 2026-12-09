import React, { useEffect, useState } from "react";
import type { IconType } from "react-icons";
import {
  SiReact,
  SiNextdotjs,
  SiTypescript,
  SiJavascript,
  SiTailwindcss,
  SiHtml5,
  SiNodedotjs,
  SiExpress,
  SiPostgresql,
  SiMongodb,
  SiPython,
  SiGit,
  SiGithub,
  SiPostman,
  SiNpm,
  SiVercel,
} from "react-icons/si";
import { FaCode } from "react-icons/fa";

import {
  getSkills,
  addSkill,
  updateSkill,
  deleteSkill,
  setSaveStatus,
  type ISkillDetail,
  type ISkillInput,
  type SkillCategory,
} from "../../../store/skillSlice";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { Status } from "../../../Global/types/types";
import AdminLayout from "../AdminLayout";

// keep this the same as iconMap in your public Skills page.
// when you add a new icon there, import it and add it here too.
const iconMap: Record<string, IconType> = {
  SiReact,
  SiNextdotjs,
  SiTypescript,
  SiJavascript,
  SiTailwindcss,
  SiHtml5,
  SiNodedotjs,
  SiExpress,
  SiPostgresql,
  SiMongodb,
  SiPython,
  SiGit,
  SiGithub,
  SiPostman,
  SiNpm,
  SiVercel,
};

const CATEGORIES: { value: SkillCategory; label: string }[] = [
  { value: "frontend", label: "Frontend" },
  { value: "backend", label: "Backend" },
  { value: "tools", label: "Tools" },
];

const HEX = /^#[0-9A-Fa-f]{6}$/;

interface SkillForm {
  name: string;
  category: SkillCategory;
  iconKey: string;
  color: string;
  note: string;
  orderIndex: string; // empty = add at the end of the category
}

const emptyForm: SkillForm = {
  name: "",
  category: "frontend",
  iconKey: "SiReact",
  color: "#61DAFB",
  note: "",
  orderIndex: "",
};

const inputClass =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-base text-black placeholder-gray-400 focus:border-black focus:outline-none focus:ring-2 focus:ring-black/10";

function categoryLabel(category: string) {
  return CATEGORIES.find((c) => c.value === category)?.label ?? category;
}

const SkillsAdmin: React.FC = () => {
  const dispatch = useAppDispatch();
  const { skill: skills, status, saveStatus, saveError } = useAppSelector((store) => store.skill);

  const [filter, setFilter] = useState<SkillCategory | "all">("all");
  const [form, setForm] = useState<SkillForm>(emptyForm);
  const [showAdd, setShowAdd] = useState(false);
  const [editingSkill, setEditingSkill] = useState<ISkillDetail | null>(null);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    dispatch(setSaveStatus(null));
    dispatch(getSkills());
  }, [dispatch]);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function openAdd() {
    // start in the category you are looking at
    setForm({ ...emptyForm, category: filter === "all" ? "frontend" : filter });
    setNotice("");
    setFormError("");
    dispatch(setSaveStatus(null));
    setShowAdd(true);
  }

  function openEdit(skill: ISkillDetail) {
    setForm({
      name: skill.name || "",
      category: skill.category,
      iconKey: skill.iconKey || "",
      color: skill.color || "#61DAFB",
      note: skill.note || "",
      orderIndex: String(skill.orderIndex ?? ""),
    });
    setNotice("");
    setFormError("");
    dispatch(setSaveStatus(null));
    setEditingSkill(skill);
  }

  function closeModals() {
    setShowAdd(false);
    setEditingSkill(null);
    setForm(emptyForm);
    setFormError("");
  }

  // the names here match req.body in your skill controller.
  // returns null when the color is not a valid hex value.
  function buildData(): ISkillInput | null {
    const color = form.color.trim();
    if (!HEX.test(color)) {
      setFormError("Color must be a hex value like #61DAFB.");
      return null;
    }
    setFormError("");

    const data: ISkillInput = {
      name: form.name.trim(),
      category: form.category,
      iconKey: form.iconKey,
      color,
      note: form.note.trim(),
    };
    if (form.orderIndex !== "") data.orderIndex = Number(form.orderIndex);
    return data;
  }

  async function handleAdd(e: React.SyntheticEvent) {
    e.preventDefault();
    const data = buildData();
    if (!data) return;
    const ok = await dispatch(addSkill(data));
    if (ok) {
      setNotice("Skill added.");
      closeModals();
    }
  }

  async function handleUpdate(e: React.SyntheticEvent) {
    e.preventDefault();
    if (!editingSkill) return;
    const data = buildData();
    if (!data) return;
    const ok = await dispatch(updateSkill(data, editingSkill.id));
    if (ok) {
      setNotice("Skill updated.");
      closeModals();
    }
  }

  async function handleDelete(skill: ISkillDetail) {
    if (!window.confirm(`Delete the skill "${skill.name}"?`)) return;
    setNotice("");
    const ok = await dispatch(deleteSkill(skill.id));
    if (ok) setNotice("Skill deleted.");
  }

  const saving = saveStatus === Status.LOADING;
  const firstLoad = skills.length === 0 && status === Status.LOADING;
  const modalOpen = showAdd || editingSkill !== null;

  // frontend first, then backend, then tools, each in its own order
  const categoryRank = (category: string) => CATEGORIES.findIndex((c) => c.value === category);
  const shown = skills
    .filter((s) => filter === "all" || s.category === filter)
    .sort((a, b) => categoryRank(a.category) - categoryRank(b.category) || a.orderIndex - b.orderIndex);

  // icon names for the dropdown. An old name that is not in iconMap is kept so it isn't lost.
  const iconNames = Object.keys(iconMap);
  if (form.iconKey && !iconNames.includes(form.iconKey)) iconNames.push(form.iconKey);

  const PreviewIcon = iconMap[form.iconKey] ?? FaCode;
  const previewColor = HEX.test(form.color.trim()) ? form.color.trim() : "#000000";

  // same fields used in both the add and the update popup
  const formFields = (
    <div className="space-y-5">
      {formError && (
        <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-red-700">{formError}</div>
      )}
      {saveStatus === Status.ERROR && (
        <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-red-700">
          {saveError || "Something went wrong. Please try again."}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-black">
            Name <span className="text-red-600">*</span>
          </span>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            required
            placeholder="React"
            className={inputClass}
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-black">
            Category <span className="text-red-600">*</span>
          </span>
          <select name="category" value={form.category} onChange={handleChange} className={inputClass}>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="block">
        <span className="mb-2 block text-sm font-medium text-black">
          Note <span className="text-red-600">*</span>
        </span>
        <input
          name="note"
          value={form.note}
          onChange={handleChange}
          required
          placeholder="My main library for building interfaces"
          className={inputClass}
        />
        <span className="mt-1 block text-xs text-gray-500">The short line shown under the skill name.</span>
      </label>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-black">
            Icon <span className="text-red-600">*</span>
          </span>
          <select name="iconKey" value={form.iconKey} onChange={handleChange} required className={inputClass}>
            {iconNames.map((name) => (
              <option key={name} value={name}>
                {name.replace(/^Si/, "")}
              </option>
            ))}
          </select>
        </label>

        <div>
          <span className="mb-2 block text-sm font-medium text-black">
            Color <span className="text-red-600">*</span>
          </span>
          <div className="flex items-center gap-3">
            <input
              type="color"
              aria-label="Pick a color"
              value={previewColor}
              onChange={(e) => setForm({ ...form, color: e.target.value })}
              className="h-12 w-14 shrink-0 cursor-pointer rounded-xl border border-gray-300 bg-white p-1"
            />
            <input
              name="color"
              aria-label="Color hex value"
              value={form.color}
              onChange={handleChange}
              required
              placeholder="#61DAFB"
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {/* How the skill will look on the dark Skills page */}
      <div className="flex items-center gap-4 rounded-xl bg-gray-900 px-5 py-4">
        <PreviewIcon className="shrink-0 text-3xl" style={{ color: previewColor }} />
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold" style={{ color: previewColor }}>
            {form.name || "Skill name"}
          </p>
          <p className="truncate text-sm text-gray-400">{form.note || "Short note"}</p>
        </div>
      </div>

      <label className="block">
        <span className="mb-2 block text-sm font-medium text-black">Order inside the category</span>
        <input
          type="number"
          min={0}
          name="orderIndex"
          value={form.orderIndex}
          onChange={handleChange}
          placeholder="Empty = add at the end"
          className={inputClass}
        />
      </label>
    </div>
  );

  return (
    <AdminLayout>
      <div className="min-h-screen bg-white px-6 py-10 font-[Inter,sans-serif] text-black sm:px-10">
        <div className="mx-auto max-w-7xl">
          {/* Header */}
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium uppercase tracking-widest text-gray-500">Admin</p>
              <h1 className="mt-2 font-[Space_Grotesk,sans-serif] text-4xl font-semibold tracking-tight text-black sm:text-5xl">
                Skills
              </h1>
              <p className="mt-3 text-lg text-gray-600">
                {skills.length} skill{skills.length === 1 ? "" : "s"} on your site
              </p>
            </div>
            <button
              onClick={openAdd}
              className="rounded-full bg-black px-6 py-3 text-base font-semibold text-white hover:bg-gray-800"
            >
              + Add skill
            </button>
          </div>

          {/* Category filter */}
          <div className="mb-6 flex flex-wrap gap-2">
            {[{ value: "all" as const, label: "All" }, ...CATEGORIES].map((c) => {
              const count = c.value === "all" ? skills.length : skills.filter((s) => s.category === c.value).length;
              const active = filter === c.value;
              return (
                <button
                  key={c.value}
                  onClick={() => setFilter(c.value)}
                  aria-pressed={active}
                  className={`rounded-full border px-5 py-2 text-sm font-medium ${
                    active
                      ? "border-black bg-black text-white"
                      : "border-gray-300 bg-white text-black hover:bg-gray-100"
                  }`}
                >
                  {c.label} ({count})
                </button>
              );
            })}
          </div>

          {/* Messages */}
          {notice && (
            <div className="mb-6 rounded-xl border border-green-300 bg-green-50 px-4 py-3 text-green-800">
              {notice}
            </div>
          )}
          {saveStatus === Status.ERROR && !modalOpen && (
            <div className="mb-6 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-red-700">
              {saveError || "Something went wrong. Please try again."}
            </div>
          )}
          {status === Status.ERROR && (
            <div className="mb-6 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-red-700">
              Could not load skills. Check that your backend is running.
            </div>
          )}

          {/* Table */}
          <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
            <table className="w-full min-w-225 text-left text-base">
              <thead className="border-b border-gray-200 bg-gray-50 text-sm uppercase tracking-wider text-gray-600">
                <tr>
                  <th className="px-5 py-4 font-semibold">Order</th>
                  <th className="px-5 py-4 font-semibold">Icon</th>
                  <th className="px-5 py-4 font-semibold">Name</th>
                  <th className="px-5 py-4 font-semibold">Category</th>
                  <th className="px-5 py-4 font-semibold">Note</th>
                  <th className="px-5 py-4 font-semibold">Color</th>
                  <th className="px-5 py-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {shown.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center text-gray-500">
                      {firstLoad
                        ? "Loading skills..."
                        : filter === "all"
                        ? "No skills yet. Click Add skill to create one."
                        : `No ${categoryLabel(filter).toLowerCase()} skills yet.`}
                    </td>
                  </tr>
                )}

                {shown.map((skill) => {
                  const Icon = iconMap[skill.iconKey] ?? FaCode;
                  return (
                    <tr key={skill.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4 text-gray-600">{skill.orderIndex}</td>
                      <td className="px-5 py-4">
                        {/* dark box so light colors look the same as on the site */}
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gray-900">
                          <Icon className="text-2xl" style={{ color: skill.color }} />
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-semibold text-black">{skill.name}</p>
                        <p className="mt-1 text-xs text-gray-400">ID: {skill.id}</p>
                      </td>
                      <td className="px-5 py-4">
                        <span className="rounded-full border border-gray-300 bg-gray-100 px-3 py-1 text-xs text-black">
                          {categoryLabel(skill.category)}
                        </span>
                      </td>
                      <td className="max-w-xs px-5 py-4 text-gray-700">
                        <p className="line-clamp-2">{skill.note}</p>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <span className="flex items-center gap-2 text-sm text-gray-700">
                          <span
                            className="h-5 w-5 rounded-full border border-gray-300"
                            style={{ backgroundColor: skill.color }}
                          />
                          {skill.color}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-right">
                        <button
                          onClick={() => openEdit(skill)}
                          className="mr-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-black hover:bg-gray-100"
                        >
                          Update
                        </button>
                        <button
                          onClick={() => handleDelete(skill)}
                          className="rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add skill popup */}
        {showAdd && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
            <form
              onSubmit={handleAdd}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-gray-200 bg-white p-8 text-black shadow-xl"
            >
              <div className="mb-6 flex items-start justify-between">
                <h2 className="text-2xl font-semibold">Add skill</h2>
                <button
                  type="button"
                  onClick={closeModals}
                  aria-label="Close"
                  className="rounded-lg px-3 py-1 text-2xl leading-none text-gray-500 hover:bg-gray-100 hover:text-black"
                >
                  ×
                </button>
              </div>

              {formFields}

              <div className="mt-8 flex gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-full bg-black px-6 py-4 text-base font-semibold text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Add skill"}
                </button>
                <button
                  type="button"
                  onClick={closeModals}
                  className="rounded-full border border-gray-300 bg-white px-6 py-4 text-base font-medium text-black hover:bg-gray-100"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Update skill popup */}
        {editingSkill && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
            <form
              onSubmit={handleUpdate}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-gray-200 bg-white p-8 text-black shadow-xl"
            >
              <div className="mb-6 flex items-start justify-between">
                <div>
                  <h2 className="text-2xl font-semibold">Update skill</h2>
                  <p className="mt-1 text-gray-500">Editing skill with ID {editingSkill.id}</p>
                </div>
                <button
                  type="button"
                  onClick={closeModals}
                  aria-label="Close"
                  className="rounded-lg px-3 py-1 text-2xl leading-none text-gray-500 hover:bg-gray-100 hover:text-black"
                >
                  ×
                </button>
              </div>

              {formFields}

              <div className="mt-8 flex gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-full bg-black px-6 py-4 text-base font-semibold text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Updating..." : "Update skill"}
                </button>
                <button
                  type="button"
                  onClick={closeModals}
                  className="rounded-full border border-gray-300 bg-white px-6 py-4 text-base font-medium text-black hover:bg-gray-100"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default SkillsAdmin;