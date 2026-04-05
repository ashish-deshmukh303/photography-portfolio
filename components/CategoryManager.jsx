"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Pencil, Trash2, ChevronUp, ChevronDown } from "lucide-react";

async function parseJsonResponse(res) {
  const text = await res.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return { error: text.slice(0, 200) || "Invalid response" };
  }
}

export default function CategoryManager({
  categories,
  counts,
  onRefresh,
}) {
  const [name, setName] = useState("");
  const [order, setOrder] = useState(0);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});

  const sorted = [...(categories || [])].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0) || +new Date(a.createdAt) - +new Date(b.createdAt)
  );

  async function addCategory(e) {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Name is required");
      return;
    }
    const orderNum = Number(order);
    const res = await fetch("/api/categories", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        order: Number.isFinite(orderNum) ? Math.trunc(orderNum) : 0,
        type: "both",
      }),
    });
    const data = await parseJsonResponse(res);
    if (!res.ok) {
      if (res.status === 401) {
        toast.error(data.error || "Sign in again at /login");
      } else if (res.status === 409) {
        toast.error(
          data.error || "A category with this name or slug already exists"
        );
      } else {
        toast.error(data.error || `Could not save (${res.status})`);
      }
      return;
    }
    toast.success("Category saved");
    setName("");
    setOrder(0);
    onRefresh?.();
  }

  async function saveEdit(id) {
    const res = await fetch(`/api/categories/${id}`, {
      method: "PATCH",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editForm),
    });
    const data = await parseJsonResponse(res);
    if (!res.ok) {
      toast.error(data.error || "Failed to update");
      return;
    }
    toast.success("Updated");
    setEditingId(null);
    onRefresh?.();
  }

  async function remove(id, hasMedia) {
    if (hasMedia) return;
    if (!confirm("Delete this category?")) return;
    const res = await fetch(`/api/categories/${id}`, {
      method: "DELETE",
      credentials: "same-origin",
    });
    const data = await parseJsonResponse(res);
    if (!res.ok) {
      toast.error(data.error || "Failed to delete");
      return;
    }
    toast.success("Deleted");
    onRefresh?.();
  }

  async function move(cat, dir) {
    const idx = sorted.findIndex((c) => c._id === cat._id);
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= sorted.length) return;
    const a = sorted[idx];
    const b = sorted[swapIdx];
    const opts = {
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
    };
    const [r1, r2] = await Promise.all([
      fetch(`/api/categories/${a._id}`, {
        ...opts,
        method: "PATCH",
        body: JSON.stringify({ order: b.order }),
      }),
      fetch(`/api/categories/${b._id}`, {
        ...opts,
        method: "PATCH",
        body: JSON.stringify({ order: a.order }),
      }),
    ]);
    if (!r1.ok || !r2.ok) {
      const d = await parseJsonResponse(!r1.ok ? r1 : r2);
      toast.error(d.error || "Could not reorder");
      return;
    }
    onRefresh?.();
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={addCategory}
        className="grid gap-4 rounded-xl border border-white/10 bg-card/40 p-6 md:grid-cols-5"
      >
        <div className="md:col-span-4">
          <label className="text-xs uppercase tracking-widest text-foreground/50">
            Name
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-md border border-white/10 bg-background px-3 py-2 text-foreground"
          />
        </div>
        <div>
          <label className="text-xs uppercase tracking-widest text-foreground/50">
            Order
          </label>
          <input
            type="number"
            value={order}
            onChange={(e) => setOrder(e.target.value)}
            className="mt-1 w-full rounded-md border border-white/10 bg-background px-3 py-2 text-foreground"
          />
        </div>
        <div className="md:col-span-5">
          <button
            type="submit"
            className="rounded-full bg-accent px-6 py-2 text-sm font-medium text-background"
          >
            Add Category
          </button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-xl border border-white/10">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-white/10 bg-card/60 text-foreground/60">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Photos</th>
              <th className="px-4 py-3">Videos</th>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((c) => {
              const cc = counts[c._id] || { photos: 0, videos: 0 };
              const hasMedia = cc.photos > 0 || cc.videos > 0;
              const editing = editingId === c._id;
              return (
                <tr
                  key={c._id}
                  className="border-b border-white/5 text-foreground/90"
                >
                  <td className="px-4 py-3">
                    {editing ? (
                      <input
                        value={editForm.name ?? c.name}
                        onChange={(e) =>
                          setEditForm((f) => ({ ...f, name: e.target.value }))
                        }
                        className="w-full rounded border border-white/10 bg-background px-2 py-1"
                      />
                    ) : (
                      c.name
                    )}
                  </td>
                  <td className="px-4 py-3 text-foreground/50">{c.slug}</td>
                  <td className="px-4 py-3">{cc.photos}</td>
                  <td className="px-4 py-3">{cc.videos}</td>
                  <td className="px-4 py-3">
                    {editing ? (
                      <input
                        type="number"
                        value={editForm.order ?? c.order}
                        onChange={(e) =>
                          setEditForm((f) => ({
                            ...f,
                            order: Number(e.target.value),
                          }))
                        }
                        className="w-20 rounded border border-white/10 bg-background px-2 py-1"
                      />
                    ) : (
                      c.order
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => move(c, -1)}
                        className="rounded border border-white/10 p-1 hover:bg-white/5"
                        aria-label="Move up"
                      >
                        <ChevronUp size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => move(c, 1)}
                        className="rounded border border-white/10 p-1 hover:bg-white/5"
                        aria-label="Move down"
                      >
                        <ChevronDown size={16} />
                      </button>
                      {editing ? (
                        <>
                          <button
                            type="button"
                            onClick={() => saveEdit(c._id)}
                            className="text-xs text-accent"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(null);
                              setEditForm({});
                            }}
                            className="text-xs text-foreground/50"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(c._id);
                            setEditForm({
                              name: c.name,
                              order: c.order,
                            });
                          }}
                          className="rounded p-1 hover:bg-white/5"
                        >
                          <Pencil size={16} />
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={hasMedia}
                        title={
                          hasMedia
                            ? "Reassign media before deleting"
                            : "Delete"
                        }
                        onClick={() => remove(c._id, hasMedia)}
                        className="rounded p-1 text-red-300 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
