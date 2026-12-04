import { NextResponse } from "next/server";
import { z } from "zod";
import { generateGroundedDraft } from "@/lib/ai/writer";
import { TargetLeadSchema } from "@/lib/schemas";
import { readVaultState } from "@/lib/storage/repository";

export const maxDuration = 60;

const DraftRequestSchema = z.object({
  lead: TargetLeadSchema,
  customFocus: z.string().max(300).optional(),
});

export async function POST(request: Request) {
  try {
    const body = DraftRequestSchema.parse(await request.json());
    const state = readVaultState();
    const draft = await generateGroundedDraft({
      profile: state.profile,
      lead: body.lead,
      documents: state.documents,
      customFocus: body.customFocus || "",
    });
    return NextResponse.json(draft);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Draft generation failed" },
      { status: 400 }
    );
  }
}
