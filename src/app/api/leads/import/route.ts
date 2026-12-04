import { NextResponse } from "next/server";
import { getSessionUser, unauthorizedResponse } from "@/lib/auth/session";
import { parseAutoAzubiLeadsBuffer } from "@/lib/leads/importer";
import { readVaultState, writeVaultState } from "@/lib/storage/repository";

export async function POST(request: Request) {
  const session = await getSessionUser();
  if (!session) return unauthorizedResponse();
  try {
    const contentType = request.headers.get("content-type") || "";
    let importedLeads = [];

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file");
      if (!(file instanceof File)) {
        return NextResponse.json({ error: "Missing leads file" }, { status: 400 });
      }
      const buf = Buffer.from(await file.arrayBuffer());
      importedLeads = parseAutoAzubiLeadsBuffer(buf, file.name);
    } else {
      const jsonText = await request.text();
      importedLeads = parseAutoAzubiLeadsBuffer(Buffer.from(jsonText, "utf8"), "leads.json");
    }

    if (importedLeads.length === 0) {
      return NextResponse.json(
        { error: "No valid company leads found in file. Expected AutoAzubi columns (Company Name, Job Title, Email, Contact Person)." },
        { status: 400 }
      );
    }

    const state = readVaultState(session.uid);
    const nextState = writeVaultState(
      {
        ...state,
        leads: importedLeads,
      },
      session.uid
    );

    return NextResponse.json({
      count: nextState.leads.length,
      leads: nextState.leads,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to import leads" },
      { status: 400 }
    );
  }
}
