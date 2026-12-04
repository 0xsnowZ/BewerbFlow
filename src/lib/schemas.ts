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
  qualityScore: z.number().int().min(0).max(100).optional(),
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

export const ApplicationStatusSchema = z.enum([
  "draft",
  "approved",
  "queued",
  "sent",
  "replied",
  "interview",
  "offer",
  "rejected",
]);

export type ApplicationStatus = z.infer<typeof ApplicationStatusSchema>;

export const DripConfigSchema = z.object({
  minGapMinutes: z.number().int().min(1).max(60).default(3),
  maxGapMinutes: z.number().int().min(1).max(120).default(8),
  dailyCap: z.number().int().min(1).max(100).default(25),
  businessHoursOnly: z.boolean().default(true),
  paused: z.boolean().default(false),
});

export type DripConfig = z.infer<typeof DripConfigSchema>;

export const ApplicationRecordSchema = z.object({
  id: z.string().min(1),
  leadId: z.string().min(1),
  company: z.string().min(1),
  jobTitle: z.string().min(1),
  recipientEmail: z.string().default(""),
  recipientName: z.string().default(""),
  city: z.string().default(""),
  sourcePortal: z.string().default("AutoAzubi"),
  status: ApplicationStatusSchema.default("draft"),
  emailSubject: z.string().min(1),
  emailBody: z.string().min(1),
  draft: ApplicationDraftSchema,
  bundleKey: z.string().default(""),
  bundlePageCount: z.number().int().nonnegative().default(0),
  bundleSizeBytes: z.number().int().nonnegative().default(0),
  underEmailLimit: z.boolean().default(true),
  scheduledAt: z.string().nullable().default(null),
  sentAt: z.string().nullable().default(null),
  deliveryMode: z.enum(["smtp", "gmail-oauth", "preview-simulated", "none"]).default("none"),
  providerMessageId: z.string().default(""),
  notes: z.string().default(""),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type ApplicationRecord = z.infer<typeof ApplicationRecordSchema>;
