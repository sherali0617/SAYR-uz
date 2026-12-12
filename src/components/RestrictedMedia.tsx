"use client";

import { useEffect, useState } from "react";
import { Lock, Plus, X, Trash2 } from "lucide-react";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { bucket, mediaEnabled, type MediaKind } from "@/lib/supabase/restrictedMedia";
import { useAppState } from "@/context/AppStateContext";
import { useLanguage } from "@/context/LanguageContext";

type Item = {
  id: string;
  author_id: string;
  caption: string;
  object_path: string;
  created_at: string;
  profiles: { full_name: string } | null;
};

export function RestrictedMedia({ kind }: { kind: MediaKind }) {
  const { currentUser, supabaseConnected } = useAppState();
  if (!mediaEnabled || !currentUser || !supabaseConnected) return null;
  return <Library key={currentUser.id} owner={currentUser.id} kind={kind}/>;
}

function Library({ owner, kind }: { owner: string; kind: MediaKind }) {
  const { t } = useLanguage();
  const [items, setItems] = useState<Item[]>([]);
  const [selection, select] = useState<string>();
  const [failed, setFailed] = useState(false);
  const active = items.find(item => item.id === selection);
  useEffect(() => {
    const client = createSupabaseBrowserClient();
    if (!client) return;
    const controller = new AbortController();
    const load = async () => {
      const result = await client.from("sayr_media")
        .select("id,author_id,created_at,caption,object_path,profiles(full_name)")
        .eq("kind",kind).order("created_at",{ascending:false}).limit(100)
        .abortSignal(controller.signal).returns<Item[]>();
      if (!controller.signal.aborted) {
        setFailed(Boolean(result.error));
        setItems(result.error ? [] : result.data);
      }
    };
    void load();
    const timer = kind === "story" ? window.setInterval(load, 60000) : undefined;
    return () => { controller.abort(); window.clearInterval(timer); };
  }, [kind]);
  useEffect(() => {
    if (!active || kind !== "story") return;
    const expires = Date.parse(active.created_at) + 86400000;
    const timer = window.setTimeout(() => select(undefined), Math.max(0, expires - Date.now()));
    return () => window.clearTimeout(timer);
  }, [active,kind]);

  async function remove(item: Item) {
    const client = createSupabaseBrowserClient();
    if (!client || item.author_id !== owner || !window.confirm(t.create.removeMedia)) return;
    const deletion = await client.storage.from(bucket).remove([item.object_path]);
    if (deletion.error) return setFailed(true);
    const { error } = await client.from("sayr_media").delete().eq("id",item.id);
    if (error) return setFailed(true);
    setItems(prev => prev.filter(row => row.id !== item.id));
    select(undefined);
  }

  if (kind === "private" && !items.length && !failed) return null;
  return (
    <section className="col-span-full">
      {failed && <p role="alert" className="hava-card rounded-2xl p-3 text-sm">{t.create.mediaError}</p>}
      <div className="flex gap-2 overflow-x-auto py-1">
        {kind === "story" && <Link href="/create?mode=story" className="sayr-mode sayr-active shrink-0 px-4 text-xs"><Plus size={16}/> Story</Link>}
        {items.map(item => (
          <button key={item.id} onClick={() => select(item.id)} className="hava-card flex max-w-44 shrink-0 items-center gap-1 rounded-full px-4 py-3 text-sm">
            {kind === "private" && <Lock size={14}/>}
            <span className="truncate">{kind === "story" ? item.profiles?.full_name || "Story" : item.caption}</span>
          </button>
        ))}
      </div>
      {active && <Viewer key={active.id} item={active} close={() => select(undefined)}
        remove={active.author_id === owner ? () => void remove(active) : undefined}/>}
    </section>
  );
}

function Viewer({item, close, remove}: {item: Item; close: () => void; remove?: () => void}) {
  const { t } = useLanguage();
  const [src,setSrc] = useState<string>();
  useEffect(() => {
    let disposed = false;
    let url: string | undefined;
    const client = createSupabaseBrowserClient();
    client?.storage.from(bucket).download(item.object_path).then(({ data }) => {
      if (disposed) return;
      if (data) url = URL.createObjectURL(data);
      setSrc(url ?? "");
    });
    return () => { disposed = true; if (url) URL.revokeObjectURL(url); };
  }, [item.object_path]);
  return (
    <dialog ref={el => { if (el && !el.open) el.showModal(); }} onCancel={close}
      className="m-auto w-[94vw] max-w-md rounded-3xl bg-slate-950 p-4 text-white backdrop:bg-black/70">
      <div className="mb-3 flex items-center gap-3">
        <strong className="mr-auto">{item.profiles?.full_name}</strong>
        {remove && <button aria-label={t.create.removeMedia} onClick={remove}><Trash2/></button>}
        <button aria-label={t.map.close} onClick={close}><X/></button>
      </div>
      {src === undefined ? <progress/> : !src ? t.create.mediaError :
        /\.(mp4|webm)$/.test(item.object_path)
          ? <video controls className="max-h-[68dvh] w-full" src={src}/>
          : <img alt="" className="max-h-[68dvh] w-full object-contain" src={src}/>}
      <p className="mt-3 break-words">{item.caption}</p>
    </dialog>
  );
}
