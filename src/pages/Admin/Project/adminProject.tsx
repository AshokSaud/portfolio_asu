import React, { useEffect, useState } from "react";

import {
  fetchProjects,
  addProject,
  updateProject,
  deleteProject,
  type IProject,
} from "../../../store/adminProjectSlice";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { Status } from "../../../Global/types/types";
import AdminLayout from "../AdminLayout";

// your backend URL (where express.static serves the uploads folder)
const IMAGE_BASE = "http://localhost:3000/";

// uploaded files are saved as a file name, the default image is a full link
function imageSrc(img?: string) {
  if (!img) return "";
  return img.startsWith("http") ? img : IMAGE_BASE + img;
}

// tags can come back from the backend as an array or as a string
function tagList(tags: unknown): string[] {
  if (Array.isArray(tags)) return tags.map(String);
  if (typeof tags === "string") {
    try {
      const parsed = JSON.parse(tags);
      if (Array.isArray(parsed)) return parsed.map(String);
    } catch {
      // not JSON, treat it as comma separated
    }
    return tags.split(",").map((t) => t.trim()).filter(Boolean);
  }
  return [];
}

interface ProjectForm {
  title: string;
  description: string;
  liveUrl: string;
  githubUrl: string;
  tags: string; // comma separated in the form
  orderIndex: string; // empty = add at the end
  featured: boolean;
  imageUrl: string;
}

const emptyForm: ProjectForm = {
  title: "",
  description: "",
  liveUrl: "",
  githubUrl: "",
  tags: "",
  orderIndex: "",
  featured: false,
  imageUrl: "",
};

const inputClass =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-base text-black placeholder-gray-400 focus:border-black focus:outline-none focus:ring-2 focus:ring-black/10";

const ProjectsAdmin: React.FC = () => {
  const dispatch = useAppDispatch();
  const { projects, status } = useAppSelector((store) => store.aproject);

  const [form, setForm] = useState<ProjectForm>(emptyForm);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [editingProject, setEditingProject] = useState<IProject | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    dispatch(fetchProjects());
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleFeaturedChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, featured: e.target.checked });
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setImageFile(e.target.files?.[0] || null);
  }

  function openAdd() {
    setForm(emptyForm);
    setImageFile(null);
    setNotice("");
    setShowAdd(true);
  }

  function openEdit(project: IProject) {
    setForm({
      title: project.title || "",
      description: project.description || "",
      liveUrl: project.liveUrl || "",
      githubUrl: project.githubUrl || "",
      tags: tagList(project.tags).join(", "),
      orderIndex:
        project.orderIndex !== undefined && project.orderIndex !== null
          ? String(project.orderIndex)
          : "",
      featured: Boolean(project.featured),
      imageUrl: project.imageUrl || "",
    });
    setImageFile(null);
    setNotice("");
    setEditingProject(project);
  }

  function closeModals() {
    setShowAdd(false);
    setEditingProject(null);
    setImageFile(null);
    setForm(emptyForm);
  }

  // the names here must match req.body in your controller
  function buildFormData() {
    const formData = new FormData();
    formData.append("title", form.title);
    formData.append("description", form.description);
    formData.append("liveUrl", form.liveUrl);
    formData.append("githubUrl", form.githubUrl);
    formData.append("tags", form.tags); // e.g. "React, Node.js, PostgreSQL"
    if (form.orderIndex !== "") formData.append("orderIndex", form.orderIndex);
    formData.append("featured", String(form.featured)); // "true" or "false"
    if (imageFile) formData.append("imageUrl", imageFile);
    return formData;
  }

  async function handleAdd(e: React.SyntheticEvent) {
    e.preventDefault();
    await dispatch(addProject(buildFormData()));
    setNotice("Project added.");
    closeModals();
  }

  async function handleUpdate(e: React.SyntheticEvent) {
    e.preventDefault();
    if (!editingProject) return;
    await dispatch(updateProject(buildFormData(), editingProject.id));
    setNotice("Project updated.");
    closeModals();
  }

  async function handleDelete(project: IProject) {
    if (!confirm(`Delete "${project.title}"?`)) return;
    await dispatch(deleteProject(project.id));
    setNotice("Project deleted.");
  }

  const loading = status === Status.LOADING;

  // show projects in their order
  const sortedProjects = [...projects].sort(
    (a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0)
  );

  // image preview: new file if picked, otherwise the current image
  const previewSrc = imageFile ? URL.createObjectURL(imageFile) : imageSrc(form.imageUrl);

  // same fields used in both the add and the update popup
  const formFields = (
    <div className="space-y-5">
      <label className="block">
        <span className="mb-2 block text-sm font-medium text-black">
          Title <span className="text-red-600">*</span>
        </span>
        <input name="title" value={form.title} onChange={handleChange} required className={inputClass} />
      </label>

      <label className="block">
        <span className="mb-2 block text-sm font-medium text-black">
          Description <span className="text-red-600">*</span>
        </span>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          rows={4}
          required
          className={inputClass}
        />
      </label>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-black">
            GitHub URL <span className="text-red-600">*</span>
          </span>
          <input
            type="url"
            name="githubUrl"
            value={form.githubUrl}
            onChange={handleChange}
            required
            placeholder="https://github.com/..."
            className={inputClass}
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-black">Live URL</span>
          <input
            type="url"
            name="liveUrl"
            value={form.liveUrl}
            onChange={handleChange}
            placeholder="https://..."
            className={inputClass}
          />
        </label>
      </div>

      <label className="block">
        <span className="mb-2 block text-sm font-medium text-black">Tags (comma separated)</span>
        <input
          name="tags"
          value={form.tags}
          onChange={handleChange}
          placeholder="React, Node.js, PostgreSQL"
          className={inputClass}
        />
      </label>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-black">Order</span>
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

        <label className="flex items-center gap-3 self-end rounded-xl border border-gray-300 px-4 py-3">
          <input
            type="checkbox"
            checked={form.featured}
            onChange={handleFeaturedChange}
            className="h-5 w-5 accent-black"
          />
          <span className="text-base font-medium text-black">Featured project</span>
        </label>
      </div>

      <div>
        <span className="mb-2 block text-sm font-medium text-black">Project image</span>
        <div className="flex items-center gap-4">
          {previewSrc ? (
            <img
              src={previewSrc}
              alt="Preview"
              className="h-20 w-28 rounded-lg border border-gray-200 object-cover"
            />
          ) : (
            <div className="flex h-20 w-28 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-500">
              No image
            </div>
          )}
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="block w-full text-sm text-black file:mr-4 file:rounded-full file:border-0 file:bg-black file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-gray-800"
          />
        </div>
      </div>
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
                Projects
              </h1>
              <p className="mt-3 text-lg text-gray-600">
                {projects.length} project{projects.length === 1 ? "" : "s"} on your site
              </p>
            </div>
            <button
              onClick={openAdd}
              className="rounded-full bg-black px-6 py-3 text-base font-semibold text-white hover:bg-gray-800"
            >
              + Add project
            </button>
          </div>

          {/* Messages */}
          {notice && status === Status.SUCCESS && (
            <div className="mb-6 rounded-xl border border-green-300 bg-green-50 px-4 py-3 text-green-800">
              {notice}
            </div>
          )}
          {status === Status.ERROR && (
            <div className="mb-6 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-red-700">
              Something went wrong. Please try again.
            </div>
          )}

          {/* Table */}
          <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
            <table className="w-full min-w-[1000px] text-left text-base">
              <thead className="border-b border-gray-200 bg-gray-50 text-sm uppercase tracking-wider text-gray-600">
                <tr>
                  <th className="px-5 py-4 font-semibold">Order</th>
                  <th className="px-5 py-4 font-semibold">Image</th>
                  <th className="px-5 py-4 font-semibold">Title</th>
                  <th className="px-5 py-4 font-semibold">Description</th>
                  <th className="px-5 py-4 font-semibold">Tags</th>
                  <th className="px-5 py-4 font-semibold">Featured</th>
                  <th className="px-5 py-4 font-semibold">Links</th>
                  <th className="px-5 py-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {projects.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-5 py-12 text-center text-gray-500">
                      {loading ? "Loading projects..." : "No projects yet. Click Add project to create one."}
                    </td>
                  </tr>
                )}

                {sortedProjects.map((project) => (
                  <tr key={project.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 text-gray-600">{project.orderIndex}</td>
                    <td className="px-5 py-4">
                      {project.imageUrl ? (
                        <img
                          src={imageSrc(project.imageUrl)}
                          alt={project.title}
                          className="h-14 w-20 rounded-lg border border-gray-200 object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-20 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-500">
                          No image
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-black">{project.title}</p>
                      <p className="mt-1 text-xs text-gray-400">ID: {project.id}</p>
                    </td>
                    <td className="max-w-xs px-5 py-4 text-gray-700">
                      <p className="line-clamp-2">{project.description}</p>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex max-w-[220px] flex-wrap gap-2">
                        {tagList(project.tags).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-gray-300 bg-gray-100 px-3 py-1 text-xs text-black"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      {project.featured ? (
                        <span className="rounded-full bg-black px-3 py-1 text-xs font-medium text-white">
                          Featured
                        </span>
                      ) : (
                        <span className="text-sm text-gray-400">No</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-sm">
                      {project.liveUrl && (
                        <a href={project.liveUrl} target="_blank" rel="noreferrer" className="mr-3 text-blue-600 hover:underline">
                          Live
                        </a>
                      )}
                      {project.githubUrl && (
                        <a href={project.githubUrl} target="_blank" rel="noreferrer" className="text-black underline hover:text-gray-600">
                          GitHub
                        </a>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right">
                      <button
                        onClick={() => openEdit(project)}
                        className="mr-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-black hover:bg-gray-100"
                      >
                        Update
                      </button>
                      <button
                        onClick={() => handleDelete(project)}
                        className="rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add project popup */}
        {showAdd && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
            <form
              onSubmit={handleAdd}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-gray-200 bg-white p-8 text-black shadow-xl"
            >
              <div className="mb-6 flex items-start justify-between">
                <h2 className="text-2xl font-semibold">Add project</h2>
                <button
                  type="button"
                  onClick={closeModals}
                  className="rounded-lg px-3 py-1 text-2xl leading-none text-gray-500 hover:bg-gray-100 hover:text-black"
                >
                  ×
                </button>
              </div>

              {formFields}

              <div className="mt-8 flex gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 rounded-full bg-black px-6 py-4 text-base font-semibold text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? "Saving..." : "Add project"}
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

        {/* Update project popup */}
        {editingProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
            <form
              onSubmit={handleUpdate}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-gray-200 bg-white p-8 text-black shadow-xl"
            >
              <div className="mb-6 flex items-start justify-between">
                <div>
                  <h2 className="text-2xl font-semibold">Update project</h2>
                  <p className="mt-1 text-gray-500">Editing project with ID {editingProject.id}</p>
                </div>
                <button
                  type="button"
                  onClick={closeModals}
                  className="rounded-lg px-3 py-1 text-2xl leading-none text-gray-500 hover:bg-gray-100 hover:text-black"
                >
                  ×
                </button>
              </div>

              {formFields}
              <p className="mt-2 text-sm text-gray-500">Leave the image empty to keep the current one.</p>

              <div className="mt-8 flex gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 rounded-full bg-black px-6 py-4 text-base font-semibold text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? "Updating..." : "Update project"}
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

export default ProjectsAdmin;