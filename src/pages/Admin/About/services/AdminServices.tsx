import React, { useEffect, useState } from "react";
import { Code2, Database, Server, Wrench, type LucideIcon } from "lucide-react";

import {
  fetchServices,
  addService,
  updateService,
  deleteService,
  setSaveStatus,
  type IAdminService,
  type IServiceInput,
} from "../../../../store/adminServiceSlice";
import { useAppDispatch, useAppSelector } from "../../../../store/hooks";
import { Status } from "../../../../Global/types/types";
import AdminLayout from "../../AdminLayout";

// keep this the same as iconMap in your public About page.
// when you add a new icon there, add it here too.
const iconMap: Record<string, LucideIcon> = { Code2, Server, Database, Wrench };

const HEX = /^#[0-9A-Fa-f]{6}$/;

interface ServiceForm {
  title: string;
  short: string;
  detail: string;
  icon: string;
  color: string;
  tags: string; // comma separated in the form
  sortOrder: string; // empty = add at the end
  isVisible: boolean;
}

const emptyForm: ServiceForm = {
  title: "",
  short: "",
  detail: "",
  icon: "Code2",
  color: "#61DAFB",
  tags: "",
  sortOrder: "",
  isVisible: true,
};

const inputClass =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-base text-black placeholder-gray-400 focus:border-black focus:outline-none focus:ring-2 focus:ring-black/10";

const ServicesAdmin: React.FC = () => {
  const dispatch = useAppDispatch();
  const { services, status, saveStatus, saveError } = useAppSelector((store) => store.aservice);

  const [form, setForm] = useState<ServiceForm>(emptyForm);
  const [showAdd, setShowAdd] = useState(false);
  const [editingService, setEditingService] = useState<IAdminService | null>(null);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    dispatch(setSaveStatus(null));
    dispatch(fetchServices());
  }, [dispatch]);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function openAdd() {
    setForm(emptyForm);
    setNotice("");
    setFormError("");
    dispatch(setSaveStatus(null));
    setShowAdd(true);
  }

  function openEdit(service: IAdminService) {
    setForm({
      title: service.title || "",
      short: service.short || "",
      detail: service.detail || "",
      icon: service.icon || "Code2",
      color: service.color || "#61DAFB",
      tags: Array.isArray(service.tags) ? service.tags.join(", ") : "",
      sortOrder: String(service.sortOrder ?? ""),
      isVisible: Boolean(service.isVisible),
    });
    setNotice("");
    setFormError("");
    dispatch(setSaveStatus(null));
    setEditingService(service);
  }

  function closeModals() {
    setShowAdd(false);
    setEditingService(null);
    setForm(emptyForm);
    setFormError("");
  }

  // the names here match req.body in your service controller.
  // returns null when the color is not a valid hex value.
  function buildData(): IServiceInput | null {
    const color = form.color.trim();
    if (!HEX.test(color)) {
      setFormError("Color must be a hex value like #61DAFB.");
      return null;
    }
    setFormError("");

    const data: IServiceInput = {
      title: form.title.trim(),
      short: form.short.trim(),
      detail: form.detail.trim(),
      icon: form.icon,
      color,
      tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean), // must be an array
    };
    if (form.sortOrder !== "") data.sortOrder = Number(form.sortOrder);
    return data;
  }

  async function handleAdd(e: React.SyntheticEvent) {
    e.preventDefault();
    const data = buildData();
    if (!data) return;
    const ok = await dispatch(addService(data));
    if (ok) {
      setNotice("Service added.");
      closeModals();
    }
  }

  async function handleUpdate(e: React.SyntheticEvent) {
    e.preventDefault();
    if (!editingService) return;
    const data = buildData();
    if (!data) return;
    data.isVisible = form.isVisible; // only update can show or hide a service
    const ok = await dispatch(updateService(data, editingService.id));
    if (ok) {
      setNotice("Service updated.");
      closeModals();
    }
  }

  async function handleDelete(service: IAdminService) {
    if (!window.confirm(`Delete the service "${service.title}"?`)) return;
    setNotice("");
    const ok = await dispatch(deleteService(service.id));
    if (ok) setNotice("Service deleted.");
  }

  const saving = saveStatus === Status.LOADING;
  const firstLoad = services.length === 0 && status === Status.LOADING;
  const modalOpen = showAdd || editingService !== null;

  // icon names for the dropdown. An old name that is not in iconMap is kept so it isn't lost.
  const iconNames = Object.keys(iconMap);
  if (!iconNames.includes(form.icon)) iconNames.push(form.icon);

  const PreviewIcon = iconMap[form.icon] ?? Code2;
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

      <label className="block">
        <span className="mb-2 block text-sm font-medium text-black">
          Title <span className="text-red-600">*</span>
        </span>
        <input
          name="title"
          value={form.title}
          onChange={handleChange}
          required
          placeholder="Frontend Development"
          className={inputClass}
        />
      </label>

      <label className="block">
        <span className="mb-2 block text-sm font-medium text-black">
          Short line <span className="text-red-600">*</span>
        </span>
        <input
          name="short"
          value={form.short}
          onChange={handleChange}
          required
          placeholder="Fast, responsive user interfaces"
          className={inputClass}
        />
        <span className="mt-1 block text-xs text-gray-500">Shown next to the title, before the row is opened.</span>
      </label>

      <label className="block">
        <span className="mb-2 block text-sm font-medium text-black">
          Detail <span className="text-red-600">*</span>
        </span>
        <textarea
          name="detail"
          value={form.detail}
          onChange={handleChange}
          rows={4}
          required
          className={inputClass}
        />
        <span className="mt-1 block text-xs text-gray-500">Shown when the row is opened.</span>
      </label>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-black">
            Icon <span className="text-red-600">*</span>
          </span>
          <select name="icon" value={form.icon} onChange={handleChange} className={inputClass}>
            {iconNames.map((name) => (
              <option key={name} value={name}>
                {name}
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

      {/* How the icon will look */}
      <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border"
          style={{
            color: previewColor,
            borderColor: `${previewColor}66`,
            backgroundColor: `${previewColor}1F`,
          }}
        >
          <PreviewIcon size={18} />
        </span>
        <span className="text-sm text-gray-600">Preview of the icon and color</span>
      </div>

      <label className="block">
        <span className="mb-2 block text-sm font-medium text-black">Tags (comma separated)</span>
        <input
          name="tags"
          value={form.tags}
          onChange={handleChange}
          placeholder="React, TypeScript, Tailwind"
          className={inputClass}
        />
      </label>

      <label className="block">
        <span className="mb-2 block text-sm font-medium text-black">Order</span>
        <input
          type="number"
          min={0}
          name="sortOrder"
          value={form.sortOrder}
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
                Services
              </h1>
              <p className="mt-3 text-lg text-gray-600">
                {services.length} service{services.length === 1 ? "" : "s"},{" "}
                {services.filter((s) => s.isVisible).length} visible on your About page
              </p>
            </div>
            <button
              onClick={openAdd}
              className="rounded-full bg-black px-6 py-3 text-base font-semibold text-white hover:bg-gray-800"
            >
              + Add service
            </button>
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
              Could not load services. Check that your backend is running.
            </div>
          )}

          {/* Table */}
          <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
            <table className="w-full min-w-225 text-left text-base">
              <thead className="border-b border-gray-200 bg-gray-50 text-sm uppercase tracking-wider text-gray-600">
                <tr>
                  <th className="px-5 py-4 font-semibold">Order</th>
                  <th className="px-5 py-4 font-semibold">Icon</th>
                  <th className="px-5 py-4 font-semibold">Title</th>
                  <th className="px-5 py-4 font-semibold">Detail</th>
                  <th className="px-5 py-4 font-semibold">Tags</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {services.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center text-gray-500">
                      {firstLoad ? "Loading services..." : "No services yet. Click Add service to create one."}
                    </td>
                  </tr>
                )}

                {services.map((service) => {
                  const Icon = iconMap[service.icon] ?? Code2;
                  return (
                    <tr key={service.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4 text-gray-600">{service.sortOrder}</td>
                      <td className="px-5 py-4">
                        <span
                          className="flex h-11 w-11 items-center justify-center rounded-2xl border"
                          style={{
                            color: service.color,
                            borderColor: `${service.color}66`,
                            backgroundColor: `${service.color}1F`,
                          }}
                        >
                          <Icon size={18} />
                        </span>
                        <p className="mt-1 text-xs text-gray-400">{service.icon}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-semibold text-black">{service.title}</p>
                        <p className="mt-1 text-sm text-gray-600">{service.short}</p>
                        <p className="mt-1 text-xs text-gray-400">ID: {service.id}</p>
                      </td>
                      <td className="max-w-xs px-5 py-4 text-gray-700">
                        <p className="line-clamp-2">{service.detail}</p>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex max-w-56 flex-wrap gap-2">
                          {(Array.isArray(service.tags) ? service.tags : []).map((tag) => (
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
                        {service.isVisible ? (
                          <span className="rounded-full bg-black px-3 py-1 text-xs font-medium text-white">
                            Visible
                          </span>
                        ) : (
                          <span className="rounded-full border border-gray-300 px-3 py-1 text-xs font-medium text-gray-500">
                            Hidden
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-right">
                        <button
                          onClick={() => openEdit(service)}
                          className="mr-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-black hover:bg-gray-100"
                        >
                          Update
                        </button>
                        <button
                          onClick={() => handleDelete(service)}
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

        {/* Add service popup */}
        {showAdd && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
            <form
              onSubmit={handleAdd}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-gray-200 bg-white p-8 text-black shadow-xl"
            >
              <div className="mb-6 flex items-start justify-between">
                <h2 className="text-2xl font-semibold">Add service</h2>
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
                  disabled={saving}
                  className="flex-1 rounded-full bg-black px-6 py-4 text-base font-semibold text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Add service"}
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

        {/* Update service popup */}
        {editingService && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
            <form
              onSubmit={handleUpdate}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-gray-200 bg-white p-8 text-black shadow-xl"
            >
              <div className="mb-6 flex items-start justify-between">
                <div>
                  <h2 className="text-2xl font-semibold">Update service</h2>
                  <p className="mt-1 text-gray-500">Editing service with ID {editingService.id}</p>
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

              {/* only update can show or hide a service */}
              <label className="mt-5 flex items-center gap-3 rounded-xl border border-gray-300 px-4 py-3">
                <input
                  type="checkbox"
                  checked={form.isVisible}
                  onChange={(e) => setForm({ ...form, isVisible: e.target.checked })}
                  className="h-5 w-5 accent-black"
                />
                <span className="text-base font-medium text-black">Show this service on the About page</span>
              </label>

              <div className="mt-8 flex gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-full bg-black px-6 py-4 text-base font-semibold text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Updating..." : "Update service"}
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

export default ServicesAdmin;