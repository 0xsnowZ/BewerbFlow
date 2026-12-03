import * as XLSX from "xlsx";
import { TargetLead, TargetLeadSchema } from "@/lib/schemas";
import { resolveGermanSalutation } from "@/lib/ai/writer";

function pickCol(row: Record<string, unknown>, keys: string[]): string {
  for (const k of keys) {
    const val = row[k];
    if (val !== undefined && val !== null && String(val).trim()) {
      return String(val).trim();
    }
  }
  return "";
}

export function parseAutoAzubiLeadsBuffer(buffer: Buffer, fileName: string): TargetLead[] {
  const lower = fileName.toLowerCase();
  let rows: Record<string, unknown>[] = [];

  if (lower.endsWith(".json")) {
    const parsed = JSON.parse(buffer.toString("utf8"));
    rows = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.leads) ? parsed.leads : [];
  } else {
    const wb = XLSX.read(buffer, { type: "buffer" });
    const firstSheetName = wb.SheetNames[0];
    if (!firstSheetName) return [];
    const sheet = wb.Sheets[firstSheetName];
    rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
  }

  const leads: TargetLead[] = [];
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const company = pickCol(r, ["Company Name", "company", "Firma", "Unternehmen"]);
    if (!company) continue;

    const contact = pickCol(r, ["Contact Person", "contact", "Ansprechpartner"]);
    const street = pickCol(r, ["Street", "street", "Straße"]);
    const plz = pickCol(r, ["PLZ", "plz", "PostalCode"]);
    const city = pickCol(r, ["City", "city", "Stadt", "Ort"]);
    const jobTitle =
      pickCol(r, ["Job Title", "jobTitle", "Stelle", "Ausbildungsberuf"]) ||
      "Ausbildungsplatz (m/w/d)";

    const lead = TargetLeadSchema.parse({
      id: `imp-${Date.now().toString(36)}-${i}`,
      company,
      jobTitle,
      email: pickCol(r, ["Email", "email", "E-Mail"]),
      street,
      plz,
      city,
      contact,
      salutation: resolveGermanSalutation(contact),
      website: pickCol(r, ["Website", "website", "link", "Webseite"]),
      phone: pickCol(r, ["Telephone", "phone", "Telefon"]),
      sourcePortal: pickCol(r, ["Source Portal", "source", "Portal"]) || "AutoAzubi",
      specialtyNote: "",
    });
    leads.push(lead);
  }
  return leads;
}
