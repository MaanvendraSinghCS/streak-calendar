"use client";
import { useMutation, useQuery } from "convex/react";
import { useMemo, useState } from "react";
import { api } from "../../convex/_generated/api";

function todayStr() {
    return new Date().toISOString().slice(0, 10); // YYYY-MM-DD
}

const MOODS = [
    { v: 1, label: "😢" },
    { v: 2, label: "🙁" },
    { v: 3, label: "😐" },
    { v: 4, label: "🙂" },
    { v: 5, label: "😄" },
];

export default function MoodPicker() {
    const [selected, setSelected] = useState<number | null>(null);
    const [note, setNote] = useState("");
    const setMood = useMutation(api.moods.setMood);
    const recent = useQuery(api.moods.getRecent, { days: 7 }) ?? [];

    const todaySaved = useMemo(() => {
        const t = todayStr();
        return recent.find(r => r.date === t)?.mood ?? null;
    }, [recent]);

    async function save(v: number) {
        setSelected(v);
        await setMood({ date: todayStr(), mood: v, note: note.trim() || undefined });
    }

    return (
        <div className="rounded-2xl p-4 border shadow-sm">
            <div className="mb-2 font-semibold">How do you feel today?</div>
            <div className="flex gap-3">
                {MOODS.map(m => (
                    <button
                        key={m.v}
                        onClick={() => save(m.v)}
                        className={`text-2xl p-2 rounded-xl border hover:scale-105 transition
               ${selected === m.v || todaySaved === m.v ? "ring-2" : ""}`}
                        title={`Set mood ${m.v}`}
                    >
                        {m.label}
                    </button>
                ))}
            </div>

            <textarea
                className="mt-3 w-full rounded-xl border p-2 text-sm"
                placeholder="Optional: add a quick note"
                value={note}
                onChange={e => setNote(e.target.value)}
                rows={2}
            />

            <div className="mt-3 text-xs text-muted-foreground">
                Last 7 days:&nbsp;
                {recent.slice(0, 7).map(r => {
                    const emo = MOODS.find(m => m.v === r.mood)?.label ?? "•";
                    return <span key={r._id} title={r.date} className="mr-1">{emo}</span>;
                })}
            </div>
        </div>
    );
}
