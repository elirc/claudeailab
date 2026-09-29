"use client";
import { useState } from "react";
import { toast } from "./toaster";

interface NewExperimentDialogProps {
  open: boolean;
  onClose: () => void;
  onCreated?: (experiment: any) => void;
  defaultValues?: { title?: string; skill?: string };
}

export function NewExperimentDialog({ open, onClose, onCreated, defaultValues }: NewExperimentDialogProps) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: defaultValues?.title || "",
    hypothesis: "",
    tool: "",
    skill: defaultValues?.skill || "",
    tags: "",
    status: "planned",
  });

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/experiments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
        }),
      });
      const data = await res.json();
      toast("Experiment created");
      onCreated?.(data);
      onClose();
      setForm({ title: "", hypothesis: "", tool: "", skill: "", tags: "", status: "planned" });
    } catch {
      toast("Failed to create experiment", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl w-full max-w-lg mx-4 p-6" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-semibold text-white mb-4">New Experiment</h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Title *</label>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
              placeholder="e.g. Claude Code + custom CLAUDE.md for API scaffolding"
              required
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Hypothesis</label>
            <textarea
              value={form.hypothesis}
              onChange={(e) => setForm({ ...form, hypothesis: e.target.value })}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 h-20 resize-none"
              placeholder="What do you expect to happen?"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Tool</label>
              <input
                value={form.tool}
                onChange={(e) => setForm({ ...form, tool: e.target.value })}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                placeholder="e.g. Claude Code"
                list="tools-list"
              />
              <datalist id="tools-list">
                <option value="Claude Code" />
                <option value="Cursor" />
                <option value="Copilot" />
                <option value="Aider" />
                <option value="ChatGPT" />
              </datalist>
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Skill</label>
              <input
                value={form.skill}
                onChange={(e) => setForm({ ...form, skill: e.target.value })}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                placeholder="e.g. Prompt Engineering"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Tags (comma-separated)</label>
            <input
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
              placeholder="e.g. api, scaffolding, productivity"
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Initial Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
            >
              <option value="planned">Planned</option>
              <option value="active">Active</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-zinc-400 hover:text-white transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-500 text-white rounded-md transition-colors disabled:opacity-50">
              {loading ? "Creating..." : "Create Experiment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
