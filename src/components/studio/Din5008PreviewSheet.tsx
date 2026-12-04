"use client";

import {
  buildTailoredLetter,
  PacketTabId,
  SAMPLE_CANDIDATE,
} from "@/lib/sample-portfolio";
import {
  extractApplicantCity,
  formatDin5008Date,
  inferTargetYear,
  parseStructuredCvData,
} from "@/lib/bewerbung/quality";
import { CandidateProfile, TargetLead, VaultDocument } from "@/lib/schemas";
import { CheckCircle2, Mail, MapPin, Phone, ShieldCheck, Wrench } from "lucide-react";

interface Din5008PreviewSheetProps {
  activeTab: PacketTabId;
  lead: Pick<
    TargetLead,
    "id" | "company" | "jobTitle" | "email" | "street" | "plz" | "city" | "contact" | "salutation" | "specialtyNote"
  > & { website?: string; sourcePortal?: string };
  profile?: CandidateProfile;
  documents?: VaultDocument[];
  customDraft?: {
    subject: string;
    salutation: string;
    paragraphs: string[];
    closing: string;
  };
  customAttachments?: string[];
  compact?: boolean;
  showRawMistakes?: boolean;
}

export function Din5008PreviewSheet({
  activeTab,
  lead,
  profile,
  documents = [],
  customDraft,
  customAttachments,
  compact = false,
  showRawMistakes = false,
}: Din5008PreviewSheetProps) {
  const p = profile || SAMPLE_CANDIDATE;
  const fallbackLetter = buildTailoredLetter({
    ...lead,
    website: lead.website || "",
    sourcePortal: lead.sourcePortal || "AutoAzubi",
  });
  const letter = customDraft || fallbackLetter;

  const portraitDoc = documents.find((d) => d.kind === "portrait");
  const workPhotoDocs = documents.filter((d) => d.kind === "work_photo" && d.includeInBundle);
  const certDocs = documents.filter(
    (d) => d.kind !== "portrait" && d.kind !== "work_photo" && d.includeInBundle
  );

  const attachmentList =
    certDocs.length > 0
      ? [
          "Motivationsschreiben (Anschreiben)",
          "Tabellarischer Lebenslauf",
          ...certDocs.map((d) => d.originalName),
          ...(workPhotoDocs.length > 0 ? ["Arbeitsproben & Praxiseinblicke"] : []),
        ]
      : customAttachments || SAMPLE_CANDIDATE.attachments;

  const targetYear = inferTargetYear(p.targetProfession, lead.jobTitle);
  const dateStr = formatDin5008Date();
  const applicantCity = extractApplicantCity(p.address);
  const { experienceRows, educationRows } = parseStructuredCvData(p, documents);

  if (activeTab === "deckblatt") {
    return (
      <div
        className={`a4-sheet flex flex-col justify-between overflow-hidden ${
          compact ? "p-4 text-[9px]" : "p-5 text-[11px] sm:p-8 sm:text-[12.5px] md:p-11"
        }`}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#dad6c9] pb-4">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#bfd58f]/60 px-2.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#354b19]">
              Bewerbungsmappe · {targetYear}
            </span>
            <h2
              className={`mt-2.5 font-extrabold tracking-[-0.03em] text-[#0d0d10] ${
                compact ? "text-[16px]" : "text-[20px] sm:text-[28px]"
              }`}
            >
              {p.fullName}
            </h2>
            <p className={`mt-1 font-medium text-[#2a2a2d] ${compact ? "text-[9.5px]" : "text-[14px]"}`}>
              {showRawMistakes ? (
                <span className="rounded bg-amber-100 px-1 text-amber-900 line-through">
                  Bewerbung um eine Ausbildung Als Anlagenmechaniker und Sanitär, Heizung, und Klimatechniker
                </span>
              ) : (
                `Bewerbung: ${p.targetProfession}`
              )}
            </p>
          </div>

          <div
            className={`shrink-0 overflow-hidden rounded-2xl border border-[#dad6c9] bg-[#f4f1ec] shadow-sm ${
              compact ? "h-16 w-14" : "h-28 w-24"
            }`}
          >
            {portraitDoc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`/api/vault/documents/${portraitDoc.id}`}
                alt={p.fullName}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#e8e3d8] to-[#d6cfc0] text-center">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0d0d10] text-[#bfd58f]">
                  <Wrench className={compact ? "h-4 w-4" : "h-5 w-5"} />
                </div>
                <span className="mt-1.5 text-[8px] font-bold uppercase tracking-wider text-[#2a2a2d]">
                  PPE Portrait
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="my-auto py-4">
          <div className="rounded-2xl border border-[#dad6c9] bg-[#f7f5f0] p-4">
            <div className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#8a8780]">
              Zielunternehmen
            </div>
            <div className={`mt-1 font-bold text-[#0d0d10] ${compact ? "text-[11px]" : "text-[16px]"}`}>
              {lead.company}
            </div>
            <div className="mt-0.5 text-[#5c5a54]">
              {[lead.street, `${lead.plz} ${lead.city}`.trim()].filter(Boolean).join(" · ")}
            </div>
            {lead.contact && (
              <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-medium text-[#5c7838]">
                <CheckCircle2 className="h-3 w-3" /> Ansprechpartner: {lead.contact}
              </div>
            )}
          </div>
        </div>

        <div className={`grid gap-4 border-t border-[#dad6c9] pt-4 ${compact ? "grid-cols-2" : "grid-cols-1 sm:grid-cols-2"}`}>
          <div>
            <div className="mb-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-[#8a8780]">
              {showRawMistakes ? "Anlagen (Anchreiben / lebnslauf)" : "Anlagenverzeichnis"}
            </div>
            <ul className="space-y-1 text-[#2a2a2d]">
              {attachmentList.slice(0, compact ? 4 : 7).map((item) => (
                <li key={item} className="flex items-start gap-1.5">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#5c7838]" />
                  <span className="truncate">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className={compact ? "border-l border-[#dad6c9] pl-4" : "border-t border-[#dad6c9] pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4"}>
            <div className="mb-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-[#8a8780]">
              Kontakt
            </div>
            <div className="space-y-1.5 text-[#2a2a2d]">
              <div className="flex items-center gap-1.5">
                <MapPin className="h-3 w-3 shrink-0 text-[#5c7838]" />
                <span>{p.address}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Phone className="h-3 w-3 shrink-0 text-[#5c7838]" />
                <span>{p.phone}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Mail className="h-3 w-3 shrink-0 text-[#5c7838]" />
                <span className="truncate">{p.email}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === "anschreibe") {
    return (
      <div
        className={`a4-sheet flex flex-col justify-between ${
          compact ? "p-4 text-[8.5px] leading-snug" : "p-5 text-[11px] leading-relaxed sm:p-8 sm:text-[12px] md:p-11"
        }`}
      >
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#dad6c9] pb-3">
            <div>
              <div className={`font-bold text-[#0d0d10] ${compact ? "text-[11px]" : "text-[17px]"}`}>
                {p.fullName}
              </div>
              <div className="text-[9.5px] text-[#5c5a54]">
                {p.address} · {p.phone} · {p.email}
              </div>
            </div>
            <span className="rounded-full bg-[#bfd58f]/60 px-2 py-0.5 text-[8.5px] font-semibold text-[#354b19]">
              Profi-Format · A4
            </span>
          </div>

          <div className="mt-4 flex items-start justify-between gap-4">
            <div className="text-[#2a2a2d]">
              {!compact && (
                <div className="mb-1 border-b border-[#dad6c9] pb-0.5 text-[8px] text-[#8a8780]">
                  {p.fullName} · {p.address}
                </div>
              )}
              <div className="font-semibold text-[#0d0d10]">{lead.company}</div>
              {lead.contact && <div>{lead.contact}</div>}
              {lead.street && <div>{lead.street}</div>}
              {(lead.plz || lead.city) && (
                <div>
                  {lead.plz} {lead.city}
                </div>
              )}
            </div>
            <div className="shrink-0 text-right text-[10px] text-[#5c5a54]">
              <div>{applicantCity}, {dateStr}</div>
              {!compact && <div className="mt-0.5 text-[8.5px] text-[#8a8780]">{p.phone}</div>}
            </div>
          </div>

          <div className={`mt-5 font-bold text-[#0d0d10] ${compact ? "text-[9.5px]" : "text-[13px]"}`}>
            {letter.subject}
          </div>

          <div className="mt-3 font-medium text-[#0d0d10]">
            {showRawMistakes ? (
              <span className="rounded bg-amber-100 px-1 text-amber-900">
                Sehr geehrte Damen und Herren, (Generic fallback ignored lead contact)
              </span>
            ) : (
              letter.salutation
            )}
          </div>

          <div className="mt-2.5 space-y-2.5 text-[#2a2a2d]">
            {(compact ? letter.paragraphs.slice(0, 2) : letter.paragraphs).map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
            {!compact && <p>{letter.closing}</p>}
          </div>
        </div>

        <div className="mt-5 border-t border-[#dad6c9] pt-3">
          <div className="text-[#2a2a2d]">Mit freundlichen Grüßen</div>
          <div className={`mt-2 font-bold italic text-[#0d0d10] ${compact ? "text-[11px]" : "text-[15px]"}`}>
            {p.fullName}
          </div>
          <div className="mt-2 text-[9.5px] text-[#8a8780]">
            Anlagen: Lebenslauf, {certDocs.length > 0 ? `${certDocs.length} hochgeladene Zeugnisse` : "beglaubigte Zeugnisse"}, Arbeitsproben
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === "lebenslauf") {
    return (
      <div
        className={`a4-sheet flex flex-col justify-between ${
          compact ? "p-4 text-[8.5px]" : "p-5 text-[10.5px] sm:p-8 sm:text-[11.5px] md:p-11"
        }`}
      >
        <div className="space-y-3.5">
          <div className="flex items-start justify-between gap-3 border-b border-[#dad6c9] pb-3">
            <div>
              <div className={`font-extrabold tracking-tight text-[#0d0d10] ${compact ? "text-[13px]" : "text-[22px]"}`}>
                {p.fullName}
              </div>
              <div className="text-[10px] font-medium text-[#5c7838]">
                Tabellarischer Lebenslauf · Geb. {p.birthDate || "—"} {p.nationality ? `· ${p.nationality}` : ""}
              </div>
              <div className="mt-1 text-[9.5px] text-[#5c5a54]">
                {p.address} · {p.email} · {p.phone} · Führerschein {p.drivingLicense || "—"}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {portraitDoc && !compact && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`/api/vault/documents/${portraitDoc.id}`}
                  alt={p.fullName}
                  className="h-14 w-11 rounded-lg border border-[#dad6c9] object-cover"
                />
              )}
              <span className="inline-flex items-center gap-1 rounded-full bg-[#bfd58f]/60 px-2.5 py-0.5 text-[8.5px] font-semibold text-[#354b19]">
                <ShieldCheck className="h-3 w-3" /> OCR-Geprüft
              </span>
            </div>
          </div>

          {experienceRows.length > 0 && (
            <div>
              <h4 className="mb-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-[#8a8780]">
                Berufspraxis
              </h4>
              <div className="space-y-2">
                {experienceRows.map((row, idx) => (
                  <div key={idx} className={compact ? "space-y-0.5" : "grid grid-cols-1 gap-0.5 sm:grid-cols-[120px_1fr] sm:gap-3"}>
                    <div className="font-semibold text-[#5c7838]">{row.period}</div>
                    <div>
                      <div className="font-semibold text-[#0d0d10]">{row.title}</div>
                      <div className="text-[#5c5a54]">
                        {row.institution}
                        {row.detail ? ` · ${row.detail}` : ""}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <h4 className="mb-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-[#8a8780]">
              Ausbildung &amp; Weiterbildung
            </h4>
            <div className="space-y-2 text-[#2a2a2d]">
              {educationRows.map((row, idx) => (
                <div key={idx} className={compact ? "space-y-0.5" : "grid grid-cols-1 gap-0.5 sm:grid-cols-[120px_1fr] sm:gap-3"}>
                  <div className="font-semibold text-[#5c5a54]">{row.period}</div>
                  <div>
                    <div className="font-semibold text-[#0d0d10]">
                      {showRawMistakes && idx === 2 ? "Ausbildunzum Kältetechniker (ASSAKA, Agadirr)" : row.title}
                      {row.badge && !showRawMistakes && (
                        <span className="ml-1.5 rounded bg-[#bfd58f]/50 px-1.5 py-0.2 text-[8.5px] font-semibold text-[#354b19]">
                          {row.badge}
                        </span>
                      )}
                    </div>
                    <div className="text-[#5c5a54]">
                      {row.institution}
                      {row.detail ? ` · ${row.detail}` : ""}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={`grid gap-3 border-t border-[#dad6c9] pt-3 ${compact ? "grid-cols-2" : "grid-cols-1 sm:grid-cols-2"}`}>
            <div>
              <h4 className="mb-1 text-[9px] font-bold uppercase tracking-[0.16em] text-[#8a8780]">
                Kompetenzen
              </h4>
              <p className="text-[#2a2a2d]">
                {showRawMistakes ? "Handwerkliches geschic · Teamfähigkeit" : p.skills.join(" · ")}
              </p>
            </div>
            <div>
              <h4 className="mb-1 text-[9px] font-bold uppercase tracking-[0.16em] text-[#8a8780]">
                {showRawMistakes ? "LANGUAGES" : "Sprachkenntnisse"}
              </h4>
              <p className="text-[#2a2a2d]">
                {p.languages.map((l) => `${l.name} (${l.level})`).join(" · ")}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-[#dad6c9] pt-2.5 text-[9px] text-[#8a8780]">
          <span>{applicantCity}, {dateStr} · {p.fullName}</span>
          <span className="font-semibold text-[#5c7838]">Lückenlos · Seite 1 / 1</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`a4-sheet flex flex-col justify-between ${
        compact ? "p-4 text-[8.5px]" : "p-5 text-[10.5px] sm:p-8 sm:text-[11.5px] md:p-11"
      }`}
    >
      <div>
        <div className="flex items-center justify-between border-b border-[#dad6c9] pb-3">
          <div>
            <div className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#8a8780]">
              Anlage · Praxisnachweis
            </div>
            <h3 className={`mt-1 font-extrabold text-[#0d0d10] ${compact ? "text-[12px]" : "text-[20px]"}`}>
              {showRawMistakes ? "bilder von der Arbeit" : "Arbeitsproben & Praxiseinblicke"}
            </h3>
          </div>
          <span className="rounded-full bg-[#bfd58f]/60 px-2.5 py-0.5 text-[8.5px] font-semibold text-[#354b19]">
            {workPhotoDocs.length > 0 ? `${workPhotoDocs.length} echte Fotos` : "3 Projekte · PSA"}
          </span>
        </div>

        {workPhotoDocs.length > 0 ? (
          <div className="mt-4 grid grid-cols-2 gap-3">
            {workPhotoDocs.slice(0, 4).map((photo) => (
              <div key={photo.id} className="overflow-hidden rounded-xl border border-[#dad6c9] bg-[#f7f5f0]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/api/vault/documents/${photo.id}`}
                  alt={photo.caption || photo.originalName}
                  className={`w-full object-cover ${compact ? "h-16" : "h-36"}`}
                />
                <div className="p-2.5">
                  <div className="truncate font-bold text-[#0d0d10]">{photo.caption || photo.originalName}</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className={`mt-4 grid gap-3 ${compact ? "grid-cols-2" : "grid-cols-1 sm:grid-cols-2"}`}>
              {[
                {
                  title: "Rohbau-Lüftungskanal Montage",
                  caption: "Verlegung isolierter Flexrohre & Deckendurchführung (mit Schutzhelm).",
                  tone: "from-[#d8d1c2] to-[#b5aa94]",
                },
                {
                  title: "Split-Klimagerät Außenmontage",
                  caption: "Fassaden-Kältemittelleitungen & Kondensator-Anschluss am Objekt.",
                  tone: "from-[#cde0ea] to-[#87b0c8]",
                },
              ].map((card) => (
                <div key={card.title} className="overflow-hidden rounded-xl border border-[#dad6c9] bg-[#f7f5f0]">
                  <div className={`flex ${compact ? "h-14" : "h-28"} items-center justify-center bg-gradient-to-br ${card.tone}`}>
                    <Wrench className="h-6 w-6 text-[#0d0d10]/70" />
                  </div>
                  <div className="p-2.5">
                    <div className="font-bold text-[#0d0d10]">{card.title}</div>
                    <p className="mt-0.5 text-[9.5px] text-[#5c5a54]">{card.caption}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-3 overflow-hidden rounded-xl border border-[#dad6c9] bg-[#f7f5f0]">
              <div className={`flex ${compact ? "h-14" : "h-28"} items-center justify-center bg-gradient-to-r from-[#ffe09a] via-[#e9b683] to-[#98bfd5]`}>
                <span className="rounded-full bg-white/85 px-3 py-1 text-[9.5px] font-semibold text-[#0d0d10] shadow-sm">
                  Dach-Lüftungsaggregat &amp; Blechkanal-Bogen
                </span>
              </div>
              <div className="p-2.5">
                <div className="font-bold text-[#0d0d10]">Flachdach-Lüftungssystem · Endmontage</div>
                <p className="mt-0.5 text-[9.5px] text-[#5c5a54]">
                  Wetterfeste Verzinkung, Abdichtung der Dachdurchführung &amp; Luftstrom-Anschluss.
                </p>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="border-t border-[#dad6c9] pt-2.5 text-[9.5px] text-[#5c5a54]">
        Kompiliertes PDF-Paket für <strong className="text-[#0d0d10]">{lead.company}</strong> · Zielgröße{" "}
        <span className="font-semibold text-[#5c7838]">&lt; 4,5 MB E-Mail-Limit</span>
      </div>
    </div>
  );
}
