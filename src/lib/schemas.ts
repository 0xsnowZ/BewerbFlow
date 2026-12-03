import { z } from "zod";

export const DocumentKindSchema = z.enum([
  "diploma",
  "transcript",
  "language_cert",
  "internship",
  "work_photo",
  "portrait",
  "other",
]);

export type DocumentKind = z.infer<typeof DocumentKindSchema>;

export const ExtractedOcrFactsSchema = z.object({
  engine: z.enum(["pdftotext", "tesseract", "gemini", "openai", "manual"]),
  rawTextPreview: z.string().default(""),
  detectedPersonName: z.string().optional(),
  detectedBirthDate: z.string().optional(),
  institution: z.string().optional(),
  credentialTitle: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  gradeOrScore: z.string().optional(),
  languageLevel: z.string().optional(),
  keywords: z.array(z.string()).default([]),
  confidence: z.number().min(0).max(1).default(0.5),
});

export type ExtractedOcrFacts = z.infer<typeof ExtractedOcrFactsSchema>;

export const VaultDocumentSchema = z.object({
  id: z.string().min(1),
  kind: DocumentKindSchema,
  originalName: z.string().min(1),
  mimeType: z.string().min(1),
  sizeBytes: z.number().int().nonnegative(),
  storageKey: z.string().min(1),
  caption: z.string().default(""),
  sortOrder: z.number().int().nonnegative().default(0),
  includeInBundle: z.boolean().default(true),
  ocr: ExtractedOcrFactsSchema.optional(),
  verifiedByUser: z.boolean().default(false),
  createdAt: z.string(),
});

export type VaultDocument = z.infer<typeof VaultDocumentSchema>;

export const CandidateLanguageSchema = z.object({
  name: z.string().min(1),
  level: z.string().min(1),
});

export const CandidateProfileSchema = z.object({
  fullName: z.string().min(1),
  birthDate: z.string().default(""),
  birthPlace: z.string().default(""),
  nationality: z.string().default(""),
  address: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(3),
  drivingLicense: z.string().default(""),
  targetProfession: z.string().min(1),
  germanCert: z.string().default(""),
  vocationalDiploma: z.string().default(""),
  activeContinuation: z.string().default(""),
  internship: z.string().default(""),
  skills: z.array(z.string()).default([]),
  languages: z.array(CandidateLanguageSchema).default([]),
});

export type CandidateProfile = z.infer<typeof CandidateProfileSchema>;

export const TargetLeadSchema = z.object({
  id: z.string().min(1),
  company: z.string().min(1),
  jobTitle: z.string().min(1),
  email: z.string().default(""),
  street: z.string().default(""),
  plz: z.string().default(""),
  city: z.string().default(""),
  contact: z.string().default(""),
  salutation: z.string().default("Sehr geehrte Damen und Herren,"),
  website: z.string().default(""),
  phone: z.string().default(""),
  sourcePortal: z.string().default("AutoAzubi"),
  specialtyNote: z.string().default(""),
});

export type TargetLead = z.infer<typeof TargetLeadSchema>;

export const ApplicationDraftSchema = z.object({
  subject: z.string().min(1),
  salutation: z.string().min(1),
  paragraphs: z.array(z.string().min(1)).min(1),
  closing: z.string().min(1),
  verifiedFactsUsed: z.array(z.string()).default([]),
  grammarFixesApplied: z.array(z.string()).default([]),
  hallucinationWarnings: z.array(z.string()).default([]),
  provider: z.enum(["openai", "gemini", "grounded-local"]),
});

export type ApplicationDraft = z.infer<typeof ApplicationDraftSchema>;

export const PdfCompileRequestSchema = z.object({
  lead: TargetLeadSchema,
  draft: z.object({
    subject: z.string().min(1),
    salutation: z.string().min(1),
    paragraphs: z.array(z.string().min(1)).min(1),
    closing: z.string().min(1),
  }),
  sections: z
    .object({
      deckblatt: z.boolean().default(true),
      anschreibe: z.boolean().default(true),
      lebenslauf: z.boolean().default(true),
      arbeitsproben: z.boolean().default(true),
    })
    .default({ deckblatt: true, anschreibe: true, lebenslauf: true, arbeitsproben: true }),
  includeDocumentIds: z.array(z.string()).optional(),
});

export type PdfCompileRequest = z.infer<typeof PdfCompileRequestSchema>;
