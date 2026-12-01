"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { vehicleTypeOptions, type TyreSku, type VehicleType } from "@/lib/types";

type CatalogueSource = "supabase" | "json" | "seed";

type ResponseBody = {
  ok?: boolean;
  error?: string;
  items?: TyreSku[];
  images?: string[];
  uploadedImages?: string[];
  source?: CatalogueSource;
  saved?: string;
  deleted?: string;
  image?: string;
};

type FormState = {
  sku: string;
  brand: string;
  pattern: string;
  size: string;
  loadSpeed: string;
  vehicleType: VehicleType;
  fits: string;
  minutes: string;
  image: string;
  imageAlt: string;
};

const emptyForm: FormState = {
  sku: "",
  brand: "",
  pattern: "",
  size: "",
  loadSpeed: "",
  vehicleType: "Passenger",
  fits: "",
  minutes: "35",
  image: "",
  imageAlt: "",
};

export function AdminTyres() {
  const [items, setItems] = useState<TyreSku[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingSku, setEditingSku] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function loadCatalogue() {
    setBusy(true);
    setError("");
    setStatus("");
    try {
      const response = await fetch("/api/admin/tyres", { cache: "no-store" });
      const body = (await response.json()) as ResponseBody;
      if (!response.ok) {
        setLoaded(false);
        setItems([]);
        setImages([]);
        setUploadedImages([]);
        setError(body.error ?? "Could not load the catalogue.");
        return;
      }
      setItems(body.items ?? []);
      setImages(body.images ?? []);
      setUploadedImages(body.uploadedImages ?? []);
      setForm((current) => ({
        ...current,
        image: current.image || body.uploadedImages?.[0] || body.images?.[0] || "",
      }));
      setLoaded(true);
      setStatus(
        body.source === "supabase"
          ? "Catalogue loaded from Supabase."
          : body.source === "json"
            ? "Catalogue loaded from the local JSON file."
            : "Catalogue loaded from the bundled seed records.",
      );
    } catch {
      setLoaded(false);
      setError("Could not reach the server.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    void loadCatalogue();
  }, []);

  async function uploadImage(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError("");
    setStatus("");
    try {
      const data = new FormData();
      data.set("file", file);
      const response = await fetch("/api/admin/images", { method: "POST", body: data });
      const body = (await response.json()) as ResponseBody;
      if (!response.ok || !body.image) {
        setError(body.error ?? "Could not upload the image.");
        return;
      }
      setUploadedImages((current) => [...new Set([body.image!, ...current])]);
      setField("image", body.image);
      setStatus("Image uploaded and selected for this tyre.");
    } catch {
      setError("Could not upload the image.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setStatus("");
    try {
      const response = await fetch("/api/admin/tyres", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, minutes: Number(form.minutes) }),
      });
      const body = (await response.json()) as ResponseBody;
      if (!response.ok) {
        setError(body.error ?? "Could not save the tyre.");
        return;
      }
      setItems(body.items ?? []);
      setLoaded(true);
      setEditingSku("");
      setForm({ ...emptyForm, image: images[0] ?? "" });
      setStatus(`Saved ${body.saved ?? form.sku}. The public catalogue is updated.`);
    } catch {
      setError("Could not reach the server.");
    } finally {
      setBusy(false);
    }
  }

  function startEdit(item: TyreSku) {
    setEditingSku(item.sku);
    setError("");
    setStatus("");
    setForm({
      sku: item.sku,
      brand: item.brand,
      pattern: item.pattern,
      size: item.size,
      loadSpeed: item.loadSpeed,
      vehicleType: item.vehicleType,
      fits: item.fits,
      minutes: String(item.minutes),
      image: item.image,
      imageAlt: item.imageAlt,
    });
  }

  function cancelEdit() {
    setEditingSku("");
    setForm({ ...emptyForm, image: images[0] ?? "" });
  }

  async function remove(item: TyreSku) {
    if (!window.confirm(`Delete ${item.sku} from the catalogue?`)) return;
    setBusy(true);
    setError("");
    setStatus("");
    try {
      const response = await fetch(`/api/admin/tyres?sku=${encodeURIComponent(item.sku)}`, {
        method: "DELETE",
      });
      const body = (await response.json()) as ResponseBody;
      if (!response.ok) {
        setError(body.error ?? "Could not delete the tyre.");
        return;
      }
      setItems(body.items ?? []);
      if (editingSku === item.sku) cancelEdit();
      setStatus(`Deleted ${body.deleted ?? item.sku}.`);
    } catch {
      setError("Could not reach the server.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="wrap page privacy-page admin-page">
      <header className="document-head">
        <h1>Tyre catalogue</h1>
        <p className="lede">
          Add, edit and delete tyres in the live catalogue. Choose a bundled image or upload your own, and every
          record is shown as “Confirm with workshop” on the public site.
        </p>
      </header>

      <div className="document-layout">
        <nav className="contents-rail" aria-label="Dashboard navigation">
          <p className="field-label">CRUD dashboard</p>
          <Link href="/admin" className="text-link">Review submissions</Link>
          <Link href="/tyres" className="text-link">View public catalogue</Link>
          <form action="/api/admin/logout" method="post">
            <button type="submit" className="text-action">Sign out</button>
          </form>
        </nav>

        <div className="document-body">
          <div className="panel">
            <div className="panel-body admin-form-body">
              <button type="button" className="btn btn-outline" onClick={() => void loadCatalogue()} disabled={busy}>
                {busy ? "Working" : "Reload catalogue"}
              </button>
            </div>
          </div>

          {error && <p className="form-error" role="alert">{error}</p>}
          {status && <p className="admin-summary" role="status">{status}</p>}

          {loaded && (
            <>
              <section className="section-block" aria-labelledby="tyre-editor-heading">
                <div className="heading-inline">
                  <h2 id="tyre-editor-heading" className="section-title">
                    {editingSku ? `Edit ${editingSku}` : "Add a tyre"}
                  </h2>
                  {editingSku && (
                    <button type="button" className="text-action" onClick={cancelEdit}>Cancel edit</button>
                  )}
                </div>
                <form className="panel tyre-editor" onSubmit={save}>
                  <div className="panel-body tyre-editor-grid">
                    <div className="field-group">
                      <label className="field-label" htmlFor="tyre-sku">SKU</label>
                      <input id="tyre-sku" className="field" value={form.sku} onChange={(event) => setField("sku", event.target.value)} required />
                    </div>
                    <div className="field-group">
                      <label className="field-label" htmlFor="tyre-brand">Brand</label>
                      <input id="tyre-brand" className="field" value={form.brand} onChange={(event) => setField("brand", event.target.value)} required />
                    </div>
                    <div className="field-group">
                      <label className="field-label" htmlFor="tyre-pattern">Pattern</label>
                      <input id="tyre-pattern" className="field" value={form.pattern} onChange={(event) => setField("pattern", event.target.value)} required />
                    </div>
                    <div className="field-group">
                      <label className="field-label" htmlFor="tyre-size">Size</label>
                      <input id="tyre-size" className="field" value={form.size} onChange={(event) => setField("size", event.target.value)} placeholder="205/55 R16" required />
                    </div>
                    <div className="field-group">
                      <label className="field-label" htmlFor="tyre-load-speed">Load and speed index</label>
                      <input id="tyre-load-speed" className="field" value={form.loadSpeed} onChange={(event) => setField("loadSpeed", event.target.value)} placeholder="91V" required />
                    </div>
                    <div className="field-group">
                      <label className="field-label" htmlFor="tyre-vehicle-type">Vehicle type</label>
                      <select
                        id="tyre-vehicle-type"
                        className="field"
                        value={form.vehicleType}
                        onChange={(event) => setField("vehicleType", event.target.value as VehicleType)}
                      >
                        {vehicleTypeOptions.map((option) => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    </div>
                    <div className="field-group">
                      <label className="field-label" htmlFor="tyre-fits">Suggested for</label>
                      <input id="tyre-fits" className="field" value={form.fits} onChange={(event) => setField("fits", event.target.value)} placeholder="Hatchback, sedan" required />
                    </div>
                    <div className="field-group">
                      <label className="field-label" htmlFor="tyre-minutes">Fitting minutes</label>
                      <input
                        id="tyre-minutes"
                        className="field"
                        type="number"
                        min={5}
                        max={240}
                        value={form.minutes}
                        onChange={(event) => setField("minutes", event.target.value)}
                        required
                      />
                    </div>
                    <div className="field-group">
                      <label className="field-label" htmlFor="tyre-image">Tyre image</label>
                      <select
                        id="tyre-image"
                        className="field"
                        value={form.image}
                        onChange={(event) => setField("image", event.target.value)}
                        required
                      >
                        <option value="">Choose an image</option>
                        {form.image && !images.includes(form.image) && !uploadedImages.includes(form.image) && (
                          <option value={form.image}>Selected image</option>
                        )}
                        {uploadedImages.length > 0 && (
                          <optgroup label="Uploaded">
                            {uploadedImages.map((image) => (
                              <option key={image} value={image}>{image.split("/").pop()}</option>
                            ))}
                          </optgroup>
                        )}
                        {images.length > 0 && (
                          <optgroup label="Bundled">
                            {images.map((image) => (
                              <option key={image} value={image}>{image.replace("/images/", "")}</option>
                            ))}
                          </optgroup>
                        )}
                      </select>
                    </div>
                    <div className="field-group">
                      <label className="field-label" htmlFor="tyre-image-upload">Upload an image</label>
                      <input
                        id="tyre-image-upload"
                        className="field"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        onChange={(event) => void uploadImage(event)}
                        disabled={uploading || busy}
                      />
                      <p className="muted small">
                        {uploading ? "Uploading" : "JPG, PNG, WebP or AVIF, up to 5 MB."}
                      </p>
                    </div>
                    <div className="field-group">
                      <label className="field-label" htmlFor="tyre-image-alt">Image alt text</label>
                      <input id="tyre-image-alt" className="field" value={form.imageAlt} onChange={(event) => setField("imageAlt", event.target.value)} required />
                    </div>
                    {form.image && (
                      <div className="field-group tyre-preview">
                        <span className="field-label">Preview</span>
                        <Image src={form.image} alt="" width={112} height={80} sizes="112px" />
                      </div>
                    )}
                  </div>
                  <div className="panel-foot admin-tyre-actions">
                    <button type="submit" className="btn btn-accent" disabled={busy}>
                      {editingSku ? "Save changes" : "Save tyre"}
                    </button>
                    {editingSku && (
                      <button type="button" className="btn btn-outline" onClick={cancelEdit}>Cancel edit</button>
                    )}
                  </div>
                </form>
              </section>

              <section className="section-block" aria-labelledby="admin-tyre-list-heading">
                <div className="heading-inline">
                  <h2 id="admin-tyre-list-heading" className="section-title">Current catalogue</h2>
                  <span className="count">{items.length} {items.length === 1 ? "record" : "records"}</span>
                </div>
                {items.length === 0 ? (
                  <p className="modal-soft">No tyres in the catalogue. Add the first one above.</p>
                ) : (
                  <div className="table-scroll">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th scope="col">Image</th>
                          <th scope="col">Tyre</th>
                          <th scope="col">SKU</th>
                          <th scope="col">Type</th>
                          <th scope="col"><span className="sr-only">Actions</span></th>
                        </tr>
                      </thead>
                      <tbody>
                        {items.map((item) => (
                          <tr key={item.sku}>
                            <td data-label="Image" className="thumb-cell">
                              <Image className="tyre-thumb" src={item.image} alt="" width={64} height={48} sizes="64px" />
                            </td>
                            <td data-label="Tyre">
                              <span className="cell-title">{item.size} {item.loadSpeed}</span>
                              <span className="cell-sub">{item.brand} {item.pattern}</span>
                              <span className="cell-sub">Suggested for {item.fits}</span>
                            </td>
                            <td data-label="SKU"><span className="data">{item.sku}</span></td>
                            <td data-label="Type">{item.vehicleType}</td>
                            <td data-label="Actions">
                              <div className="row">
                                <button type="button" className="text-action" aria-label={`Edit ${item.sku}`} onClick={() => startEdit(item)}>Edit</button>
                                <button
                                  type="button"
                                  className="text-action"
                                  aria-label={`Delete ${item.sku}`}
                                  disabled={busy}
                                  onClick={() => remove(item)}
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
