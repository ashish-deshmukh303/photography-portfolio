"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import AdminSidebar from "@/components/AdminSidebar";
import CategoryManager from "@/components/CategoryManager";
import UploadProgress from "@/components/UploadProgress";
import VideoPlayer from "@/components/VideoPlayer";
import { cloudinaryImageUrl, cloudinaryVideoThumbnail } from "@/lib/cloudinaryUrl";
import { IMG_ADMIN } from "@/lib/constants";
import { formatDuration } from "@/lib/formatDuration";

function xhrUpload(url, formData, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress((e.loaded / e.total) * 100);
      }
    };
    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText || "{}");
        if (xhr.status >= 200 && xhr.status < 300) resolve(data);
        else reject(new Error(data.error || "Upload failed"));
      } catch (err) {
        reject(err);
      }
    };
    xhr.onerror = () => reject(new Error("Network error"));
    xhr.send(formData);
  });
}

export default function AdminDashboard() {
  const [tab, setTab] = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [photos, setPhotos] = useState([]);
  const [videos, setVideos] = useState([]);
  const [categories, setCategories] = useState([]);
  const [messages, setMessages] = useState([]);
  const [siteSettings, setSiteSettings] = useState(null);
  const [siteForm, setSiteForm] = useState({
    displayName: "",
    tagline: "",
    address: "",
    email: "",
    phone: "",
    socialYoutube: "",
    socialInstagram: "",
    socialFacebook: "",
    aboutText: "",
  });

  const [photoProg, setPhotoProg] = useState(0);
  const [videoProg, setVideoProg] = useState(0);
  const [videoEta, setVideoEta] = useState(null);
  const [lastVideoMeta, setLastVideoMeta] = useState(null);
  const [previewVideoId, setPreviewVideoId] = useState(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState(null);
  const photoPreviewUrlRef = useRef(null);
  const videoPreviewUrlRef = useRef(null);

  const [photoQuery, setPhotoQuery] = useState("");
  const [photoCategoryFilter, setPhotoCategoryFilter] = useState("all");
  const [selectedPhotoIds, setSelectedPhotoIds] = useState(() => new Set());

  const load = useCallback(async () => {
    try {
      const [p, v, c, m, s] = await Promise.all([
        fetch("/api/photos").then((r) => r.json()),
        fetch("/api/videos").then((r) => r.json()),
        fetch("/api/categories").then((r) => r.json()),
        fetch("/api/messages").then((r) => r.json()),
        fetch("/api/site-settings").then((r) => r.json()),
      ]);
      if (Array.isArray(p)) setPhotos(p);
      if (Array.isArray(v)) setVideos(v);
      if (Array.isArray(c)) setCategories(c);
      if (Array.isArray(m)) setMessages(m);
      if (s && typeof s === "object" && !s.error) setSiteSettings(s);
    } catch {
      toast.error("Failed to load admin data");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    photoPreviewUrlRef.current = photoPreviewUrl;
  }, [photoPreviewUrl]);

  useEffect(() => {
    videoPreviewUrlRef.current = videoPreviewUrl;
  }, [videoPreviewUrl]);

  useEffect(() => {
    return () => {
      if (photoPreviewUrlRef.current) URL.revokeObjectURL(photoPreviewUrlRef.current);
      if (videoPreviewUrlRef.current) URL.revokeObjectURL(videoPreviewUrlRef.current);
    };
  }, []);

  useEffect(() => {
    if (!siteSettings) return;
    setSiteForm({
      displayName: siteSettings.displayName ?? "",
      tagline: siteSettings.tagline ?? "",
      address: siteSettings.address ?? "",
      email: siteSettings.email ?? "",
      phone: siteSettings.phone ?? "",
      socialYoutube: siteSettings.socialYoutube ?? "",
      socialInstagram: siteSettings.socialInstagram ?? "",
      socialFacebook: siteSettings.socialFacebook ?? "",
      aboutText: siteSettings.aboutText ?? "",
    });
  }, [siteSettings]);

  const counts = useMemo(() => {
    const map = {};
    categories.forEach((cat) => {
      map[cat._id] = { photos: 0, videos: 0 };
    });
    photos.forEach((p) => {
      const id = p.category?._id || p.category;
      if (id && map[id]) map[id].photos += 1;
    });
    videos.forEach((v) => {
      const id = v.category?._id || v.category;
      if (id && map[id]) map[id].videos += 1;
    });
    return map;
  }, [categories, photos, videos]);

  const stats = useMemo(() => {
    const unread = messages.filter((x) => !x.read).length;
    const likes =
      photos.reduce((s, p) => s + (p.likeCount || 0), 0) +
      videos.reduce((s, v) => s + (v.likeCount || 0), 0);
    return {
      photos: photos.length,
      videos: videos.length,
      categories: categories.length,
      messages: messages.length,
      unread,
      likes,
    };
  }, [photos, videos, categories, messages]);

  const photoCategories = categories.filter(
    (c) => c.type === "photo" || c.type === "both"
  );
  const videoCategories = categories.filter(
    (c) => c.type === "video" || c.type === "both"
  );

  const heroPhotoId = siteSettings?.heroPhoto?._id || null;

  const filteredPhotos = useMemo(() => {
    const q = photoQuery.trim().toLowerCase();
    return photos.filter((p) => {
      if (photoCategoryFilter !== "all") {
        const cid = p.category?._id || p.category;
        if (String(cid) !== String(photoCategoryFilter)) return false;
      }
      if (!q) return true;
      const title = String(p.title || "").toLowerCase();
      const catName = String(p.category?.name || "").toLowerCase();
      return title.includes(q) || catName.includes(q);
    });
  }, [photos, photoQuery, photoCategoryFilter]);

  const selectedCount = selectedPhotoIds.size;

  function toggleSelectPhoto(id) {
    setSelectedPhotoIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function selectAllFiltered() {
    setSelectedPhotoIds((prev) => {
      const next = new Set(prev);
      filteredPhotos.forEach((p) => next.add(p._id));
      return next;
    });
  }

  function clearSelection() {
    setSelectedPhotoIds(new Set());
  }

  async function onPhotoSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const fileInput = form.file;
    const files = fileInput?.files ? Array.from(fileInput.files) : [];
    if (files.length === 0) {
      toast.error("Select at least one image");
      return;
    }
    const category = form.category.value;
    const featured = form.featured?.checked;
    const titleBase = (form.photoTitle?.value || "").trim();
    setPhotoProg(0);
    try {
      const total = files.length;
      for (let i = 0; i < total; i++) {
        const file = files[i];
        const stem = file.name.replace(/\.[^/.]+$/, "");
        const title =
          total === 1
            ? titleBase || stem || "Untitled"
            : `${titleBase || stem || "Photo"} (${i + 1})`;
        const fd = new FormData();
        fd.append("title", title);
        fd.append("category", category);
        fd.append("file", file);
        if (featured) fd.append("featured", "true");
        await xhrUpload("/api/photos", fd, (pct) => {
          const overall = ((i + pct / 100) / total) * 100;
          setPhotoProg(overall);
        });
      }
      toast.success(
        total === 1 ? "Photo uploaded" : `${total} photos uploaded`
      );
      form.reset();
      if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
      setPhotoPreviewUrl(null);
      photoPreviewUrlRef.current = null;
      load();
    } catch (err) {
      toast.error(err.message || "Upload failed");
    } finally {
      setPhotoProg(0);
    }
  }

  async function onVideoSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const file = form.file?.files?.[0];
    const allowed = [".mp4", ".mov", ".avi", ".mkv", ".webm"];
    if (file) {
      const ext = file.name.toLowerCase().slice(file.name.lastIndexOf("."));
      if (!allowed.includes(ext)) {
        return toast.error("Invalid video format");
      }
      if (file.size > 500 * 1024 * 1024) {
        toast.error("File exceeds 500MB");
      }
    }
    const fd = new FormData(form);
    setVideoProg(0);
    setVideoEta(null);
    let start = Date.now();
    let lastLoaded = 0;
    try {
      const data = await xhrUpload("/api/videos", fd, (pct) => {
        setVideoProg(pct);
        const now = Date.now();
        const elapsed = (now - start) / 1000;
        const loadedFrac = pct / 100;
        if (loadedFrac > 0.05 && file?.size) {
          const speed = (file.size * loadedFrac) / Math.max(elapsed, 0.001);
          const remaining = (file.size * (1 - loadedFrac)) / Math.max(speed, 1);
          setVideoEta(remaining);
        }
      });
      setLastVideoMeta(data);
      toast.success("Video uploaded");
      form.reset();
      if (videoPreviewUrl) URL.revokeObjectURL(videoPreviewUrl);
      setVideoPreviewUrl(null);
      load();
    } catch (err) {
      toast.error(err.message || "Upload failed");
    } finally {
      setVideoProg(0);
      setVideoEta(null);
    }
  }

  async function deletePhoto(id) {
    if (!confirm("Delete this photo?")) return;
    const res = await fetch(`/api/photos/${id}`, { method: "DELETE" });
    if (!res.ok) return toast.error("Failed");
    toast.success("Deleted");
    setSelectedPhotoIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    load();
  }

  async function bulkDeletePhotos() {
    if (selectedPhotoIds.size === 0) return;
    if (!confirm(`Delete ${selectedPhotoIds.size} selected photo(s)?`)) return;
    const ids = Array.from(selectedPhotoIds);
    const res = await fetch("/api/photos/bulk-delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids }),
    });
    const data = await res.json();
    if (!res.ok) return toast.error(data.error || "Failed");
    toast.success(`Deleted ${data.deletedCount || ids.length} photo(s)`);
    clearSelection();
    load();
  }

  async function deleteVideo(id) {
    if (!confirm("Delete this video?")) return;
    const res = await fetch(`/api/videos/${id}`, { method: "DELETE" });
    if (!res.ok) return toast.error("Failed");
    toast.success("Deleted");
    load();
  }

  async function patchPhoto(id, body) {
    const res = await fetch(`/api/photos/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) return toast.error("Update failed");
    load();
  }

  async function patchVideo(id, body) {
    const res = await fetch(`/api/videos/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) return toast.error("Update failed");
    load();
  }

  async function toggleMessageRead(msg) {
    const res = await fetch(`/api/messages/${msg._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ read: !msg.read }),
    });
    if (!res.ok) return toast.error("Failed");
    load();
  }

  async function setHeroPhoto(photoId) {
    const res = await fetch("/api/site-settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ heroPhotoId: photoId }),
    });
    const data = await res.json();
    if (!res.ok) return toast.error(data.error || "Failed to set hero");
    toast.success("Hero image updated");
    setSiteSettings(data);
    load();
  }

  async function clearGalleryHero() {
    const res = await fetch("/api/site-settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ heroPhotoId: null }),
    });
    const data = await res.json();
    if (!res.ok) return toast.error(data.error || "Failed to clear hero");
    toast.success("Gallery hero cleared");
    setSiteSettings(data);
    load();
  }

  async function clearUploadedHero() {
    const res = await fetch("/api/site-settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clearHeroImage: true }),
    });
    const data = await res.json();
    if (!res.ok) return toast.error(data.error || "Failed");
    toast.success("Uploaded hero removed");
    setSiteSettings(data);
    load();
  }

  async function saveSiteForm(e) {
    e.preventDefault();
    const res = await fetch("/api/site-settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(siteForm),
    });
    const data = await res.json();
    if (!res.ok) return toast.error(data.error || "Failed to save");
    toast.success("Site details saved");
    setSiteSettings(data);
    load();
  }

  async function uploadSiteAsset(e, kind) {
    e.preventDefault();
    const fd = new FormData(e.target);
    fd.set("kind", kind);
    try {
      const res = await fetch("/api/site-settings/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      toast.success(kind === "hero" ? "Hero image uploaded" : "Profile image uploaded");
      setSiteSettings(data);
      e.target.reset();
      load();
    } catch (err) {
      toast.error(err.message || "Upload failed");
    }
  }

  async function clearProfileImage() {
    const res = await fetch("/api/site-settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clearProfileImage: true }),
    });
    const data = await res.json();
    if (!res.ok) return toast.error(data.error || "Failed");
    toast.success("Profile image removed");
    setSiteSettings(data);
    load();
  }

  let content = null;
  if (tab === "dashboard") {
    content = (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          ["Total Photos", stats.photos],
          ["Total Videos", stats.videos],
          ["Categories", stats.categories],
          ["Messages", stats.messages],
          ["Unread", stats.unread],
          ["Total Likes", stats.likes],
        ].map(([label, val]) => (
          <div
            key={label}
            className="rounded-xl border border-white/10 bg-card/50 p-6"
          >
            <p className="text-xs uppercase tracking-widest text-foreground/50">
              {label}
            </p>
            <p className="mt-2 font-serif text-3xl text-accent">{val}</p>
          </div>
        ))}
        <div className="rounded-xl border border-white/10 bg-card/50 p-6 lg:col-span-3">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-widest text-foreground/50">
                Homepage hero
              </p>
              <p className="mt-2 text-sm text-foreground/80">
                {siteSettings?.heroImageUrl
                  ? "Custom hero image uploaded (takes priority over gallery)."
                  : siteSettings?.heroPhoto
                    ? `Gallery photo: ${siteSettings.heroPhoto.title || "Untitled"}`
                    : "Not set — homepage uses a dark placeholder until you add one."}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={clearGalleryHero}
                disabled={!siteSettings?.heroPhoto}
                className="rounded-full border border-white/10 px-4 py-2 text-xs font-medium text-foreground/80 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Clear gallery hero
              </button>
              <button
                type="button"
                onClick={clearUploadedHero}
                disabled={!siteSettings?.heroImageUrl}
                className="rounded-full border border-white/10 px-4 py-2 text-xs font-medium text-foreground/80 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Remove uploaded hero
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  } else if (tab === "upload-photo") {
    content = (
      <form
        onSubmit={onPhotoSubmit}
        className="max-w-xl space-y-4 rounded-xl border border-white/10 bg-card/40 p-6"
      >
        <h2 className="font-serif text-2xl">Upload Photo</h2>
        <p className="text-xs text-foreground/55">
          Select one or many images. For multiple files, use a title prefix (or
          filenames are used).
        </p>
        <input
          name="photoTitle"
          placeholder="Title (single) or prefix for batch"
          className="w-full rounded-md border border-white/10 bg-background px-3 py-2 text-foreground"
        />
        <select name="category" required className="w-full rounded-md border border-white/10 bg-background px-3 py-2 text-foreground">
          {photoCategories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="featured" value="true" />
          Featured
        </label>
        <input
          name="file"
          type="file"
          accept="image/*"
          multiple
          required
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (!f) {
              if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
              setPhotoPreviewUrl(null);
              photoPreviewUrlRef.current = null;
              return;
            }
            if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
            const next = URL.createObjectURL(f);
            setPhotoPreviewUrl(next);
            photoPreviewUrlRef.current = next;
          }}
        />
        {photoPreviewUrl && (
          <div className="rounded-xl border border-white/10 bg-card/30 p-3">
            <p className="mb-2 text-xs uppercase tracking-widest text-foreground/50">
              Preview
            </p>
            <div className="relative aspect-[4/3] overflow-hidden rounded-lg">
              <Image
                src={photoPreviewUrl}
                alt="Preview"
                fill
                className="object-cover"
                sizes="480px"
                unoptimized
              />
            </div>
          </div>
        )}
        <UploadProgress progress={photoProg} label="Upload progress" />
        <button
          type="submit"
          className="rounded-full bg-accent px-6 py-2 text-sm font-medium text-background"
        >
          Upload
        </button>
      </form>
    );
  } else if (tab === "upload-video") {
    content = (
      <div className="max-w-xl space-y-6">
        <form
          onSubmit={onVideoSubmit}
          className="space-y-4 rounded-xl border border-white/10 bg-card/40 p-6"
        >
          <h2 className="font-serif text-2xl">Upload Video</h2>
          <p className="text-xs text-foreground/50">
            Accepted: mp4, mov, avi, mkv, webm. Large uploads supported; avoid
            files over 500MB when possible.
          </p>
          <input name="title" required placeholder="Title" className="w-full rounded-md border border-white/10 bg-background px-3 py-2 text-foreground" />
          <select name="category" required className="w-full rounded-md border border-white/10 bg-background px-3 py-2 text-foreground">
            {videoCategories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="featured" value="true" />
            Featured
          </label>
          <input
            name="file"
            type="file"
            accept=".mp4,.mov,.avi,.mkv,.webm"
            required
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f && f.size > 500 * 1024 * 1024) {
                toast.error("This file exceeds 500MB");
              }
              if (f) {
                if (videoPreviewUrl) URL.revokeObjectURL(videoPreviewUrl);
                const next = URL.createObjectURL(f);
                setVideoPreviewUrl(next);
                videoPreviewUrlRef.current = next;
              }
            }}
          />
          {videoPreviewUrl && (
            <div className="rounded-xl border border-white/10 bg-card/30 p-3">
              <p className="mb-2 text-xs uppercase tracking-widest text-foreground/50">
                Preview
              </p>
              <video
                src={videoPreviewUrl}
                controls
                className="w-full rounded-lg"
              />
            </div>
          )}
          <UploadProgress
            progress={videoProg}
            label="Upload progress"
            etaSeconds={videoEta}
          />
          <button
            type="submit"
            className="rounded-full bg-accent px-6 py-2 text-sm font-medium text-background"
          >
            Upload Video
          </button>
        </form>
        {lastVideoMeta && (
          <div className="rounded-xl border border-white/10 bg-card/30 p-4 text-sm">
            <p className="text-accent">Last upload</p>
            <p>{lastVideoMeta.title}</p>
            <p className="text-foreground/60">
              {formatDuration(lastVideoMeta.duration)} · {lastVideoMeta.resolution}{" "}
              · {lastVideoMeta.format}
            </p>
          </div>
        )}
      </div>
    );
  } else if (tab === "photos") {
    content = (
      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3 rounded-xl border border-white/10 bg-card/40 p-4">
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="text-xs uppercase tracking-widest text-foreground/50">
                Search
              </label>
              <input
                value={photoQuery}
                onChange={(e) => setPhotoQuery(e.target.value)}
                placeholder="Title or category…"
                className="mt-1 w-64 rounded-md border border-white/10 bg-background px-3 py-2 text-sm text-foreground"
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-widest text-foreground/50">
                Category
              </label>
              <select
                value={photoCategoryFilter}
                onChange={(e) => setPhotoCategoryFilter(e.target.value)}
                className="mt-1 w-56 rounded-md border border-white/10 bg-background px-3 py-2 text-sm text-foreground"
              >
                <option value="all">All</option>
                {photoCategories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-foreground/60">
              {filteredPhotos.length} shown · {selectedCount} selected
            </span>
            <button
              type="button"
              onClick={selectAllFiltered}
              className="rounded-full border border-white/10 px-4 py-2 text-xs font-medium text-foreground/80 hover:bg-white/5"
            >
              Select all shown
            </button>
            <button
              type="button"
              onClick={clearSelection}
              disabled={selectedCount === 0}
              className="rounded-full border border-white/10 px-4 py-2 text-xs font-medium text-foreground/80 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={bulkDeletePhotos}
              disabled={selectedCount === 0}
              className="rounded-full bg-red-500/15 px-4 py-2 text-xs font-medium text-red-200 hover:bg-red-500/25 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Bulk delete
            </button>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPhotos.map((p) => {
            const isHero = heroPhotoId && String(heroPhotoId) === String(p._id);
            const checked = selectedPhotoIds.has(p._id);
            return (
              <div
                key={p._id}
                className="rounded-xl border border-white/10 bg-card/40 p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <label className="flex items-center gap-2 text-xs text-foreground/70">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleSelectPhoto(p._id)}
                    />
                    Select
                  </label>
                  {isHero && (
                    <span className="rounded-full bg-accent/15 px-2 py-0.5 text-xs text-accent">
                      Hero
                    </span>
                  )}
                </div>

                <div className="relative mt-2 aspect-[4/3] overflow-hidden rounded-lg">
                  <Image
                    src={cloudinaryImageUrl(p.imageUrl, IMG_ADMIN)}
                    alt={p.title}
                    fill
                    className="object-cover"
                    sizes="300px"
                  />
                </div>
                <p className="mt-2 font-medium">{p.title}</p>
                <p className="text-xs text-foreground/60">
                  {p.category?.name} · ♥ {p.likeCount ?? 0}{" "}
                  {p.featured ? "· Featured" : ""}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => deletePhoto(p._id)}
                    className="rounded-md border border-red-400/40 px-3 py-1 text-xs text-red-300"
                  >
                    Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => patchPhoto(p._id, { featured: !p.featured })}
                    className="rounded-md border border-white/10 px-3 py-1 text-xs"
                  >
                    Toggle Featured
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroPhoto(p._id)}
                    className="rounded-md border border-white/10 px-3 py-1 text-xs hover:bg-white/5"
                  >
                    Set as Hero
                  </button>
                  <select
                    defaultValue={p.category?._id || p.category}
                    onChange={(e) => patchPhoto(p._id, { category: e.target.value })}
                    className="rounded-md border border-white/10 bg-background px-2 py-1 text-xs text-foreground"
                  >
                    {photoCategories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  } else if (tab === "videos") {
    content = (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {videos.map((v) => (
          <div
            key={v._id}
            className="rounded-xl border border-white/10 bg-card/40 p-4"
          >
            <button
              type="button"
              onClick={() =>
                setPreviewVideoId((id) => (id === v._id ? null : v._id))
              }
              className="relative block w-full overflow-hidden rounded-lg"
            >
              <div className="relative aspect-video w-full">
                <Image
                  src={
                    v.thumbnailUrl || cloudinaryVideoThumbnail(v.videoUrl)
                  }
                  alt={v.title}
                  fill
                  className="object-cover"
                  sizes="400px"
                />
              </div>
            </button>
            {previewVideoId === v._id && (
              <div className="mt-3">
                <VideoPlayer videoUrl={v.videoUrl} autoPlay={false} />
              </div>
            )}
            <p className="mt-2 font-medium">{v.title}</p>
            <p className="text-xs text-foreground/60">
              {v.category?.name} ·{" "}
              {formatDuration(v.duration)} · {v.resolution} · ♥{" "}
              {v.likeCount ?? 0}{" "}
              {v.featured ? "· Featured" : ""}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => deleteVideo(v._id)}
                className="rounded-md border border-red-400/40 px-3 py-1 text-xs text-red-300"
              >
                Delete
              </button>
              <button
                type="button"
                onClick={() =>
                  patchVideo(v._id, { featured: !v.featured })
                }
                className="rounded-md border border-white/10 px-3 py-1 text-xs"
              >
                Toggle Featured
              </button>
              <select
                defaultValue={v.category?._id || v.category}
                onChange={(e) =>
                  patchVideo(v._id, { category: e.target.value })
                }
                className="rounded-md border border-white/10 bg-background px-2 py-1 text-xs text-foreground"
              >
                {videoCategories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ))}
      </div>
    );
  } else if (tab === "site") {
    content = (
      <div className="max-w-4xl space-y-10">
        <form
          onSubmit={saveSiteForm}
          className="space-y-4 rounded-xl border border-white/10 bg-card/40 p-6"
        >
          <h2 className="font-serif text-2xl">Contact &amp; brand</h2>
          <p className="text-sm text-foreground/55">
            These details appear in the footer, contact page, and hero title. Use
            full URLs for social links.
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="text-xs uppercase tracking-widest text-foreground/50">
                Display name
              </label>
              <input
                value={siteForm.displayName}
                onChange={(e) =>
                  setSiteForm((f) => ({ ...f, displayName: e.target.value }))
                }
                className="mt-1 w-full rounded-md border border-white/10 bg-background px-3 py-2 text-foreground"
              />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs uppercase tracking-widest text-foreground/50">
                Tagline
              </label>
              <textarea
                value={siteForm.tagline}
                onChange={(e) =>
                  setSiteForm((f) => ({ ...f, tagline: e.target.value }))
                }
                rows={2}
                className="mt-1 w-full rounded-md border border-white/10 bg-background px-3 py-2 text-foreground"
              />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs uppercase tracking-widest text-foreground/50">
                Address
              </label>
              <textarea
                value={siteForm.address}
                onChange={(e) =>
                  setSiteForm((f) => ({ ...f, address: e.target.value }))
                }
                rows={2}
                className="mt-1 w-full rounded-md border border-white/10 bg-background px-3 py-2 text-foreground"
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-widest text-foreground/50">
                Email
              </label>
              <input
                type="email"
                value={siteForm.email}
                onChange={(e) =>
                  setSiteForm((f) => ({ ...f, email: e.target.value }))
                }
                className="mt-1 w-full rounded-md border border-white/10 bg-background px-3 py-2 text-foreground"
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-widest text-foreground/50">
                Phone
              </label>
              <input
                value={siteForm.phone}
                onChange={(e) =>
                  setSiteForm((f) => ({ ...f, phone: e.target.value }))
                }
                className="mt-1 w-full rounded-md border border-white/10 bg-background px-3 py-2 text-foreground"
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-widest text-foreground/50">
                Instagram URL
              </label>
              <input
                value={siteForm.socialInstagram}
                onChange={(e) =>
                  setSiteForm((f) => ({ ...f, socialInstagram: e.target.value }))
                }
                className="mt-1 w-full rounded-md border border-white/10 bg-background px-3 py-2 text-foreground"
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-widest text-foreground/50">
                YouTube URL
              </label>
              <input
                value={siteForm.socialYoutube}
                onChange={(e) =>
                  setSiteForm((f) => ({ ...f, socialYoutube: e.target.value }))
                }
                className="mt-1 w-full rounded-md border border-white/10 bg-background px-3 py-2 text-foreground"
              />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs uppercase tracking-widest text-foreground/50">
                Facebook URL
              </label>
              <input
                value={siteForm.socialFacebook}
                onChange={(e) =>
                  setSiteForm((f) => ({ ...f, socialFacebook: e.target.value }))
                }
                className="mt-1 w-full rounded-md border border-white/10 bg-background px-3 py-2 text-foreground"
              />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs uppercase tracking-widest text-foreground/50">
                About text (homepage)
              </label>
              <textarea
                value={siteForm.aboutText}
                onChange={(e) =>
                  setSiteForm((f) => ({ ...f, aboutText: e.target.value }))
                }
                rows={4}
                className="mt-1 w-full rounded-md border border-white/10 bg-background px-3 py-2 text-foreground"
              />
            </div>
          </div>
          <button
            type="submit"
            className="rounded-full bg-accent px-6 py-2 text-sm font-medium text-background"
          >
            Save details
          </button>
        </form>

        <div className="grid gap-8 lg:grid-cols-2">
          <div className="space-y-4 rounded-xl border border-white/10 bg-card/40 p-6">
            <h3 className="font-serif text-xl">Hero image</h3>
            <p className="text-xs text-foreground/55">
              Upload replaces any gallery-based hero. Large JPEG or WebP recommended.
            </p>
            {siteSettings?.heroImageUrl ? (
              <div className="relative aspect-[16/9] overflow-hidden rounded-lg border border-white/10">
                <Image
                  src={cloudinaryImageUrl(siteSettings.heroImageUrl, IMG_ADMIN)}
                  alt="Current hero"
                  fill
                  className="object-cover"
                  sizes="400px"
                />
              </div>
            ) : null}
            <form
              onSubmit={(e) => uploadSiteAsset(e, "hero")}
              className="space-y-3"
            >
              <input
                name="file"
                type="file"
                accept="image/*"
                required
                className="w-full text-sm text-foreground/80"
              />
              <button
                type="submit"
                className="rounded-full border border-white/15 px-5 py-2 text-xs font-medium uppercase tracking-widest text-foreground/90 hover:bg-white/5"
              >
                Upload hero
              </button>
            </form>
          </div>

          <div className="space-y-4 rounded-xl border border-white/10 bg-card/40 p-6">
            <h3 className="font-serif text-xl">Profile image</h3>
            <p className="text-xs text-foreground/55">
              Shown in the About section on the homepage.
            </p>
            {siteSettings?.profileImageUrl ? (
              <div className="relative aspect-[4/5] max-h-56 overflow-hidden rounded-lg border border-white/10">
                <Image
                  src={cloudinaryImageUrl(
                    siteSettings.profileImageUrl,
                    IMG_ADMIN
                  )}
                  alt="Profile"
                  fill
                  className="object-cover"
                  sizes="200px"
                />
              </div>
            ) : null}
            <form
              onSubmit={(e) => uploadSiteAsset(e, "profile")}
              className="space-y-3"
            >
              <input
                name="file"
                type="file"
                accept="image/*"
                required
                className="w-full text-sm text-foreground/80"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  className="rounded-full border border-white/15 px-5 py-2 text-xs font-medium uppercase tracking-widest text-foreground/90 hover:bg-white/5"
                >
                  Upload profile
                </button>
                <button
                  type="button"
                  onClick={clearProfileImage}
                  disabled={!siteSettings?.profileImageUrl}
                  className="rounded-full border border-red-400/30 px-5 py-2 text-xs font-medium text-red-200 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Remove
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  } else if (tab === "categories") {
    content = (
      <CategoryManager
        categories={categories}
        counts={counts}
        onRefresh={load}
      />
    );
  } else if (tab === "messages") {
    content = (
      <div className="space-y-4">
        {messages.map((m) => (
          <div
            key={m._id}
            className={`rounded-xl border border-white/10 bg-card/40 p-5 ${
              !m.read ? "border-l-4 border-l-accent" : ""
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-medium">{m.name}</p>
                <p className="text-sm text-foreground/60">{m.email}</p>
              </div>
              <span className="text-xs text-foreground/40">
                {new Date(m.createdAt).toLocaleString()}
              </span>
            </div>
            {m.subject && (
              <p className="mt-2 text-sm text-accent">Subject: {m.subject}</p>
            )}
            <p className="mt-2 whitespace-pre-wrap text-sm text-foreground/80">
              {m.message}
            </p>
            <button
              type="button"
              onClick={() => toggleMessageRead(m)}
              className="mt-3 text-xs uppercase tracking-widest text-accent"
            >
              Mark as {m.read ? "Unread" : "Read"}
            </button>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar
        tab={tab}
        onTab={setTab}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
      />
      <main className="flex-1 overflow-y-auto p-6 md:p-10">{content}</main>
    </div>
  );
}
