import { mkdir, readFile, readdir, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { inventory } from "@/lib/inventory";
import {
  getSupabaseAdmin,
  storageBucket,
  supabaseAdminConfigured,
} from "@/lib/supabase/admin";
import { supabasePublicConfig } from "@/lib/supabase/config";
import { vehicleTypeOptions, type TyreSku, type VehicleType } from "@/lib/types";

export type CatalogueSource = "supabase" | "json" | "seed";

type TyreRow = {
  sku: string;
  brand: string;
  pattern: string;
  size: string;
  load_speed: string;
  vehicle_type: string;
  fits: string;
  minutes: number;
  image: string;
  image_alt: string;
};

const dataFile = process.env.TYRE_DATA_FILE
  ? path.resolve(process.cwd(), process.env.TYRE_DATA_FILE)
  : path.join(process.cwd(), "data", "tyres.json");
const imagesDir = path.join(process.cwd(), "public", "images");

let writeChain: Promise<void> = Promise.resolve();

type ValidationResult =
  | { ok: true; value: TyreSku }
  | { ok: false; error: string };

function trimmed(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function validLocalImage(value: string): boolean {
  return (
    value.startsWith("/images/") &&
    !value.includes("..") &&
    !value.includes("\\") &&
    !value.includes("://")
  );
}

function validCatalogueImage(value: string): boolean {
  if (validLocalImage(value)) return true;

  const publicConfig = supabasePublicConfig();
  if (!publicConfig) return false;
  const prefix = `${publicConfig.url.replace(/\/$/, "")}/storage/v1/object/public/${storageBucket()}/`;
  if (!value.startsWith(prefix)) return false;

  const objectName = value.slice(prefix.length);
  return Boolean(objectName) && !objectName.includes("..") && !objectName.includes("\\");
}

/** Validate one catalogue record. Stock counts and prices are deliberately not accepted. */
export function validateTyre(input: unknown): ValidationResult {
  if (!input || typeof input !== "object") return { ok: false, error: "Provide a tyre record." };

  const raw = input as Record<string, unknown>;
  const sku = trimmed(raw.sku);
  const brand = trimmed(raw.brand);
  const pattern = trimmed(raw.pattern);
  const size = trimmed(raw.size);
  const loadSpeed = trimmed(raw.loadSpeed);
  const fits = trimmed(raw.fits);
  const image = trimmed(raw.image);
  const imageAlt = trimmed(raw.imageAlt);
  const vehicleType = trimmed(raw.vehicleType);
  const minutes = Number(raw.minutes);

  if (!/^[A-Za-z0-9._-]{3,80}$/.test(sku)) {
    return { ok: false, error: "SKU must be 3 to 80 letters, numbers, dots, underscores or hyphens." };
  }
  if (!brand || brand.length > 60) return { ok: false, error: "Brand is required and must be under 60 characters." };
  if (!pattern || pattern.length > 80) return { ok: false, error: "Pattern is required and must be under 80 characters." };
  if (!size || size.length > 40) return { ok: false, error: "Size is required, for example 205/55 R16." };
  if (!/^\d{2,3}[A-Z]$/.test(loadSpeed)) {
    return { ok: false, error: "Load and speed index must look like 91V." };
  }
  if (!fits || fits.length > 120) return { ok: false, error: "Suggested vehicles are required." };
  if (!vehicleTypeOptions.includes(vehicleType as (typeof vehicleTypeOptions)[number])) {
    return { ok: false, error: "Vehicle type must be one of the catalogue categories." };
  }
  if (!Number.isInteger(minutes) || minutes < 5 || minutes > 240) {
    return { ok: false, error: "Fitting minutes must be a whole number from 5 to 240." };
  }
  if (!validCatalogueImage(image)) {
    return { ok: false, error: "Image must be a local /images file or an uploaded tyre image." };
  }
  if (!imageAlt || imageAlt.length > 160) {
    return { ok: false, error: "Image alt text is required and must be under 160 characters." };
  }

  return {
    ok: true,
    value: {
      sku,
      brand,
      pattern,
      size,
      loadSpeed,
      vehicleType: vehicleType as VehicleType,
      fits,
      minutes,
      image,
      imageAlt,
    },
  };
}

/** Local JSON is kept as a fallback and as a one-time seed source for Supabase. */
async function readJsonCatalogue(): Promise<TyreSku[] | null> {
  try {
    const raw = await readFile(dataFile, "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;

    const seen = new Set<string>();
    const items: TyreSku[] = [];
    for (const entry of parsed) {
      const result = validateTyre(entry);
      if (!result.ok || seen.has(result.value.sku)) continue;
      seen.add(result.value.sku);
      items.push(result.value);
    }
    return items;
  } catch {
    return null;
  }
}

function rowsFor(items: TyreSku[]): TyreRow[] {
  return items.map((item) => ({
    sku: item.sku,
    brand: item.brand,
    pattern: item.pattern,
    size: item.size,
    load_speed: item.loadSpeed,
    vehicle_type: item.vehicleType,
    fits: item.fits,
    minutes: item.minutes,
    image: item.image,
    image_alt: item.imageAlt,
  }));
}

function fromRow(row: TyreRow): TyreSku | null {
  const result = validateTyre({
    sku: row.sku,
    brand: row.brand,
    pattern: row.pattern,
    size: row.size,
    loadSpeed: row.load_speed,
    vehicleType: row.vehicle_type,
    fits: row.fits,
    minutes: row.minutes,
    image: row.image,
    imageAlt: row.image_alt,
  });
  return result.ok ? result.value : null;
}

/** Seed Supabase once from an existing JSON catalogue, or from the bundled records. */
async function ensureSupabaseSeeded(
  client: NonNullable<ReturnType<typeof getSupabaseAdmin>>,
): Promise<void> {
  const { data: flag, error: flagError } = await client
    .from("catalogue_meta")
    .select("key")
    .eq("key", "tyres-seeded")
    .maybeSingle();
  if (flagError) throw flagError;
  if (flag) return;

  const { count, error: countError } = await client
    .from("tyres")
    .select("sku", { count: "exact", head: true });
  if (countError) throw countError;

  const seed = (count ?? 0) === 0 ? (await readJsonCatalogue()) ?? inventory : [];
  if (seed.length > 0) {
    const { error } = await client.from("tyres").upsert(rowsFor(seed), { onConflict: "sku" });
    if (error) throw error;
  }

  const { error: metaError } = await client.from("catalogue_meta").upsert(
    { key: "tyres-seeded", seeded_at: new Date().toISOString() },
    { onConflict: "key" },
  );
  if (metaError) throw metaError;
}

/** Read the live catalogue and report which store supplied it. */
export async function readCatalogueWithSource(): Promise<{ items: TyreSku[]; source: CatalogueSource }> {
  if (supabaseAdminConfigured()) {
    const client = getSupabaseAdmin();
    try {
      if (client) {
        await ensureSupabaseSeeded(client);
        const { data, error } = await client
          .from("tyres")
          .select("sku, brand, pattern, size, load_speed, vehicle_type, fits, minutes, image, image_alt")
          .order("sku", { ascending: true });
        if (error) throw error;

        const seen = new Set<string>();
        const items: TyreSku[] = [];
        for (const row of (data ?? []) as TyreRow[]) {
          const item = fromRow(row);
          if (!item || seen.has(item.sku)) continue;
          seen.add(item.sku);
          items.push(item);
        }
        return { items, source: "supabase" };
      }
    } catch (error) {
      console.error("Supabase catalogue read failed:", error);
    }
  }

  const local = await readJsonCatalogue();
  if (local) return { items: local, source: "json" };
  return { items: inventory, source: "seed" };
}

export async function readCatalogue(): Promise<TyreSku[]> {
  return (await readCatalogueWithSource()).items;
}

/**
 * Replace the catalogue. Supabase is used when configured; writes fail loudly there
 * rather than silently falling back to the local file.
 */
export async function writeCatalogue(items: TyreSku[]): Promise<void> {
  const clean = items.map((item) => {
    const result = validateTyre(item);
    if (!result.ok) throw new Error(result.error);
    return result.value;
  });

  const task = writeChain.then(async () => {
    if (supabaseAdminConfigured()) {
      const client = getSupabaseAdmin();
      if (!client) throw new Error("Supabase admin client is not configured.");

      const { error: deleteError } = await client.from("tyres").delete().neq("sku", "");
      if (deleteError) throw deleteError;

      if (clean.length > 0) {
        const { error } = await client.from("tyres").upsert(rowsFor(clean), { onConflict: "sku" });
        if (error) throw error;
      }

      const { error: metaError } = await client.from("catalogue_meta").upsert(
        { key: "tyres-seeded", seeded_at: new Date().toISOString() },
        { onConflict: "key" },
      );
      if (metaError) throw metaError;
      return;
    }

    await mkdir(path.dirname(dataFile), { recursive: true });
    const temporary = `${dataFile}.${process.pid}.${Date.now()}.tmp`;
    await writeFile(temporary, `${JSON.stringify(clean, null, 2)}\n`, "utf8");
    await rename(temporary, dataFile);
  });

  writeChain = task.catch(() => undefined);
  return task;
}

/** Images the admin can choose from, limited to local files already in public/images. */
export async function listLocalImages(): Promise<string[]> {
  try {
    const names = await readdir(imagesDir);
    return names
      .filter((name) => /\.(avif|jpe?g|png|webp)$/i.test(name))
      .map((name) => `/images/${name}`)
      .sort((a, b) => a.localeCompare(b));
  } catch {
    return [];
  }
}

/** Images uploaded into the public Supabase storage bucket. */
export async function listUploadedImages(): Promise<string[]> {
  const client = getSupabaseAdmin();
  const publicConfig = supabasePublicConfig();
  if (!client || !publicConfig) return [];

  const { data, error } = await client.storage.from(storageBucket()).list("", {
    limit: 200,
    sortBy: { column: "name", order: "asc" },
  });
  if (error || !data) return [];

  const bucket = storageBucket();
  const base = `${publicConfig.url.replace(/\/$/, "")}/storage/v1/object/public/${bucket}/`;
  return data
    .filter((item) => item.name && !item.name.startsWith("."))
    .map((item) => `${base}${encodeURIComponent(item.name)}`);
}
