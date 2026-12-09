import React, { useEffect, useState } from "react";

import {
  getAbout,
  addFact,
  updateFact,
  deleteFact,
  setSaveStatus,
  type IFact,
  type IFactInput,
} from "../../../../store/aboutSlice";
import { useAppDispatch, useAppSelector } from "../../../../store/hooks";
import { Status } from "../../../../Global/types/types";
import AdminLayout from "../../AdminLayout";


interface FactForm {
  label: string;
  value: string;
  sortOrder: string; // empty = add at the end
}

const emptyForm: FactForm = { label: "", value: "", sortOrder: "" };

const inputClass =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-base text-black placeholder-gray-400 focus:border-black focus:outline-none focus:ring-2 focus:ring-black/10";

const FactsAdmin: React.FC = () => {
  const dispatch = useAppDispatch();
  // facts come together with the about data
  const { about, status, saveStatus, saveError } = useAppSelector((store) => store.about);
  const facts = about?.facts ?? [];

  const [form, setForm] = useState<FactForm>(emptyForm);
  const [showAdd, setShowAdd] = useState(false);
  const [editingFact, setEditingFact] = useState<IFact | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    dispatch(setSaveStatus(null));
    dispatch(getAbout());
  }, [dispatch]);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function openAdd() {
    setForm(emptyForm);
    setNotice("");
    dispatch(setSaveStatus(null));
    setShowAdd(true);
  }

  function openEdit(fact: IFact) {
    setForm({
      label: fact.label || "",
      value: fact.value || "",
      sortOrder: String(fact.sortOrder ?? ""),
    });
    setNotice("");
    dispatch(setSaveStatus(null));
    setEditingFact(fact);
  }

  function closeModals() {
    setShowAdd(false);
    setEditingFact(null);
    setForm(emptyForm);
  }

  // the names here match req.body in your fact controller
  function buildData(): IFactInput {
    const data: IFactInput = {
      label: form.label.trim(),
      value: form.value.trim(),
    };
    if (form.sortOrder !== "") data.sortOrder = Number(form.sortOrder);
    return data;
  }

  async function handleAdd(e: React.SyntheticEvent) {
    e.preventDefault();
    const ok = await dispatch(addFact(buildData()));
    if (ok) {
      setNotice("Fact added.");
      closeModals();
    }
  }

  async function handleUpdate(e: React.SyntheticEvent) {
    e.preventDefault();
    if (!editingFact) return;
    const ok = await dispatch(updateFact(buildData(), editingFact.id));
    if (ok) {
      setNotice("Fact updated.");
      closeModals();
    }
  }

  async function handleDelete(fact: IFact) {
    if (!window.confirm(`Delete the fact "${fact.label}"?`)) return;
    setNotice("");
    const ok = await dispatch(deleteFact(fact.id));
    if (ok) setNotice("Fact deleted.");
  }

  const saving = saveStatus === Status.LOADING;
  const firstLoad = !about && status === Status.LOADING;
  const noAbout = !about && status !== Status.LOADING;
  const modalOpen = showAdd || editingFact !== null;

  // same fields used in both the add and the update popup
  const formFields = (
    <div className="space-y-5">
      {saveStatus === Status.ERROR && (
        <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-red-700">
          {saveError || "Something went wrong. Please try again."}
        </div>
      )}

      <label className="block">
        <span className="mb-2 block text-sm font-medium text-black">
          Label <span className="text-red-600">*</span>
        </span>
        <input
          name="label"
          value={form.label}
          onChange={handleChange}
          required
          placeholder="Experience"
          className={inputClass}
        />
      </label>

      <label className="block">
        <span className="mb-2 block text-sm font-medium text-black">
          Value <span className="text-red-600">*</span>
        </span>
        <input
          name="value"
          value={form.value}
          onChange={handleChange}
          required
          placeholder="1 year"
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
        <div className="mx-auto max-w-5xl">
          {/* Header */}
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium uppercase tracking-widest text-gray-500">Admin</p>
              <h1 className="mt-2 font-[Space_Grotesk,sans-serif] text-4xl font-semibold tracking-tight text-black sm:text-5xl">
                Facts
              </h1>
              <p className="mt-3 text-lg text-gray-600">
                {facts.length} quick fact{facts.length === 1 ? "" : "s"} on your About page
              </p>
            </div>
            <button
              onClick={openAdd}
              disabled={!about}
              className="rounded-full bg-black px-6 py-3 text-base font-semibold text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              + Add fact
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
          {noAbout && (
            <div className="mb-6 rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-gray-700">
              Facts are loaded together with your About content. Add the About section first, then come back here.
            </div>
          )}

          {/* Table */}
          <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
            <table className="w-full min-w-150 text-left text-base">
              <thead className="border-b border-gray-200 bg-gray-50 text-sm uppercase tracking-wider text-gray-600">
                <tr>
                  <th className="px-5 py-4 font-semibold">Order</th>
                  <th className="px-5 py-4 font-semibold">Label</th>
                  <th className="px-5 py-4 font-semibold">Value</th>
                  <th className="px-5 py-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {facts.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-5 py-12 text-center text-gray-500">
                      {firstLoad ? "Loading facts..." : "No facts yet. Click Add fact to create one."}
                    </td>
                  </tr>
                )}

                {facts.map((fact) => (
                  <tr key={fact.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 text-gray-600">{fact.sortOrder}</td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-black">{fact.label}</p>
                      <p className="mt-1 text-xs text-gray-400">ID: {fact.id}</p>
                    </td>
                    <td className="px-5 py-4 text-gray-700">{fact.value}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-right">
                      <button
                        onClick={() => openEdit(fact)}
                        className="mr-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-black hover:bg-gray-100"
                      >
                        Update
                      </button>
                      <button
                        onClick={() => handleDelete(fact)}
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

        {/* Add fact popup */}
        {showAdd && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
            <form
              onSubmit={handleAdd}
              className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-gray-200 bg-white p-8 text-black shadow-xl"
            >
              <div className="mb-6 flex items-start justify-between">
                <h2 className="text-2xl font-semibold">Add fact</h2>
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
                  {saving ? "Saving..." : "Add fact"}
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

        {/* Update fact popup */}
        {editingFact && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
            <form
              onSubmit={handleUpdate}
              className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-gray-200 bg-white p-8 text-black shadow-xl"
            >
              <div className="mb-6 flex items-start justify-between">
                <div>
                  <h2 className="text-2xl font-semibold">Update fact</h2>
                  <p className="mt-1 text-gray-500">Editing fact with ID {editingFact.id}</p>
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

              <div className="mt-8 flex gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-full bg-black px-6 py-4 text-base font-semibold text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Updating..." : "Update fact"}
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

export default FactsAdmin;