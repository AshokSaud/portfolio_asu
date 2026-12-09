import React, { useEffect, useState } from "react";

import { getAllContacts, deleteContact, type IContactFormat } from "../../../store/contactSlice";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { Status } from "../../../Global/types/types";
import AdminLayout from "../AdminLayout";

function formatDate(value?: string) {
    if (!value) return "-";
    const date = new Date(value);
    if (isNaN(date.getTime())) return "-";
    return date.toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
}

// opens the admin's email app with the visitor's address and subject filled in
// opens a Gmail compose window with the visitor's address and subject filled in
function replyLink(message: IContactFormat) {
    return (
        "https://mail.google.com/mail/?view=cm&fs=1" +
        `&to=${encodeURIComponent(message.email)}` +
        `&su=${encodeURIComponent("Re: " + message.subject)}`
    );
}
const ContactAdmin: React.FC = () => {
    const dispatch = useAppDispatch();
    const { contact: messages, status } = useAppSelector((store) => store.contact);

    const [search, setSearch] = useState("");
    const [viewing, setViewing] = useState<IContactFormat | null>(null);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [notice, setNotice] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        dispatch(getAllContacts());
    }, [dispatch]);

    async function handleDelete(message: IContactFormat) {
        if (!window.confirm(`Delete the message from ${message.myName}?`)) return;
        setNotice("");
        setError("");
        setDeletingId(message.id);
        const ok = await dispatch(deleteContact(message.id));
        setDeletingId(null);
        if (ok) {
            setNotice("Message deleted.");
            setViewing(null);
        } else {
            setError("Could not delete the message. Please try again.");
        }
    }

    // search by name, email or subject
    const text = search.trim().toLowerCase();
    const shown = text
        ? messages.filter(
            (m) =>
                m.myName.toLowerCase().includes(text) ||
                m.email.toLowerCase().includes(text) ||
                m.subject.toLowerCase().includes(text)
        )
        : messages;

    const firstLoad = messages.length === 0 && status === Status.LOADING;

    return (
        <AdminLayout>
            <div className="min-h-screen bg-white px-6 py-10 font-[Inter,sans-serif] text-black sm:px-10">
                <div className="mx-auto max-w-7xl">
                    {/* Header */}
                    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <p className="text-sm font-medium uppercase tracking-widest text-gray-500">Admin</p>
                            <h1 className="mt-2 font-[Space_Grotesk,sans-serif] text-4xl font-semibold tracking-tight text-black sm:text-5xl">
                                Mails
                            </h1>
                            <p className="mt-3 text-lg text-gray-600">
                                {messages.length} message{messages.length === 1 ? "" : "s"} from your contact form
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                            <input
                                type="search"
                                aria-label="Search messages"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search name, email or subject"
                                className="w-72 rounded-full border border-gray-300 bg-white px-5 py-3 text-base text-black placeholder-gray-400 focus:border-black focus:outline-none focus:ring-2 focus:ring-black/10"
                            />
                            <button
                                onClick={() => dispatch(getAllContacts())}
                                className="rounded-full border border-gray-300 bg-white px-6 py-3 text-base font-medium text-black hover:bg-gray-100"
                            >
                                Refresh
                            </button>
                        </div>
                    </div>

                    {/* Messages */}
                    {notice && (
                        <div className="mb-6 rounded-xl border border-green-300 bg-green-50 px-4 py-3 text-green-800">
                            {notice}
                        </div>
                    )}
                    {error && (
                        <div className="mb-6 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-red-700">{error}</div>
                    )}
                    {status === Status.ERROR && (
                        <div className="mb-6 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-red-700">
                            Could not load messages. Check that your backend is running.
                        </div>
                    )}

                    {/* Table */}
                    <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
                        <table className="w-full min-w-225 text-left text-base">
                            <thead className="border-b border-gray-200 bg-gray-50 text-sm uppercase tracking-wider text-gray-600">
                                <tr>
                                    <th className="px-5 py-4 font-semibold">From</th>
                                    <th className="px-5 py-4 font-semibold">Subject</th>
                                    <th className="px-5 py-4 font-semibold">Message</th>
                                    <th className="px-5 py-4 font-semibold">Received</th>
                                    <th className="px-5 py-4 text-right font-semibold">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {shown.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="px-5 py-12 text-center text-gray-500">
                                            {firstLoad
                                                ? "Loading messages..."
                                                : text
                                                    ? "No messages match your search."
                                                    : "No messages yet."}
                                        </td>
                                    </tr>
                                )}

                                {shown.map((message) => (
                                    <tr key={message.id} className="hover:bg-gray-50">
                                        <td className="px-5 py-4">
                                            <p className="font-semibold text-black">{message.myName}</p>
                                            <p className="mt-1 break-all text-sm text-gray-600">{message.email}</p>
                                        </td>
                                        <td className="max-w-56 px-5 py-4 font-medium text-black">
                                            <p className="line-clamp-2">{message.subject}</p>
                                        </td>
                                        <td className="max-w-xs px-5 py-4 text-gray-700">
                                            <p className="line-clamp-2">{message.description}</p>
                                        </td>
                                        <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                                            {formatDate(message.createdAt)}
                                        </td>
                                        <td className="whitespace-nowrap px-5 py-4 text-right">
                                            <button
                                                onClick={() => {
                                                    setNotice("");
                                                    setError("");
                                                    setViewing(message);
                                                }}
                                                className="mr-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-black hover:bg-gray-100"
                                            >
                                                View
                                            </button>
                                            <button
                                                onClick={() => handleDelete(message)}
                                                disabled={deletingId === message.id}
                                                className="rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {deletingId === message.id ? "Deleting..." : "Delete"}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* View message popup */}
                {viewing && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
                        <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-gray-200 bg-white p-8 text-black shadow-xl">
                            <div className="mb-6 flex items-start justify-between gap-4">
                                <div className="min-w-0">
                                    <h2 className="text-2xl font-semibold">{viewing.subject}</h2>
                                    <p className="mt-1 text-sm text-gray-500">Received {formatDate(viewing.createdAt)}</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setViewing(null)}
                                    aria-label="Close"
                                    className="rounded-lg px-3 py-1 text-2xl leading-none text-gray-500 hover:bg-gray-100 hover:text-black"
                                >
                                    ×
                                </button>
                            </div>

                            {error && (
                                <div className="mb-6 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-red-700">{error}</div>
                            )}

                            <dl className="mb-6 divide-y divide-gray-200 rounded-xl border border-gray-200 px-4 text-base">
                                <div className="flex justify-between gap-4 py-3">
                                    <dt className="text-gray-500">Name</dt>
                                    <dd className="text-right font-medium">{viewing.myName}</dd>
                                </div>
                                <div className="flex justify-between gap-4 py-3">
                                    <dt className="text-gray-500">Email</dt>
                                    <dd className="break-all text-right font-medium">{viewing.email}</dd>
                                </div>
                                <div className="flex justify-between gap-4 py-3">
                                    <dt className="text-gray-500">ID</dt>
                                    <dd className="break-all text-right text-sm text-gray-700">{viewing.id}</dd>
                                </div>
                            </dl>

                            <p className="mb-2 text-sm font-medium text-black">Message</p>
                            <p className="whitespace-pre-wrap rounded-xl bg-gray-50 px-4 py-4 text-base leading-relaxed text-gray-800">
                                {viewing.description}
                            </p>

                            <div className="mt-8 flex flex-wrap gap-3">
                                <a
                                    href={replyLink(viewing)}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex-1 rounded-full bg-black px-6 py-4 text-center text-base font-semibold text-white hover:bg-gray-800"
                                >
                                    Reply by email
                                </a>
                                <button
                                    type="button"
                                    onClick={() => handleDelete(viewing)}
                                    disabled={deletingId === viewing.id}
                                    className="rounded-full border border-red-300 bg-white px-6 py-4 text-base font-medium text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {deletingId === viewing.id ? "Deleting..." : "Delete"}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setViewing(null)}
                                    className="rounded-full border border-gray-300 bg-white px-6 py-4 text-base font-medium text-black hover:bg-gray-100"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
};

export default ContactAdmin;