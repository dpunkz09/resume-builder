import type { ResumeContent, Theme } from "@/types";

type ATSTemplateProps = {
  content: ResumeContent;
  theme: Theme;
};

function dateRange(item: { startDate?: string; endDate?: string; current?: boolean }) {
  return [item.startDate, item.current ? "Present" : item.endDate].filter(Boolean).join(" - ");
}

export function ATSTemplate({ content, theme }: ATSTemplateProps) {
  const { basics, summary, sections } = content;

  return (
    <div
      className="bg-white [overflow-wrap:anywhere]"
      style={{
        fontFamily: "Arial, sans-serif",
        fontSize: theme.fontSize === "small" ? "10pt" : theme.fontSize === "large" ? "12pt" : "11pt",
        lineHeight: theme.spacing === "compact" ? 1.25 : theme.spacing === "relaxed" ? 1.6 : 1.4,
        color: "#000000",
      }}
    >
      {/* Header - Plain text, no formatting */}
      <div className="mb-4">
        <h1 className="text-xl font-bold" style={{ marginBottom: "4px" }}>
          {basics.fullName || "YOUR NAME"}
        </h1>

        {basics.headline && <p className="mb-1 font-bold">{basics.headline}</p>}
        <p>{[basics.email, basics.phone, basics.location].filter(Boolean).join(" | ")}</p>
        {basics.website && <p>{basics.website}</p>}
        {(basics.links ?? []).filter((link) => link.url).map((link, idx) => (
          <p key={idx}>{link.label && `${link.label}: `}{link.url}</p>
        ))}
      </div>

      {/* Summary */}
      {summary && (
        <div className="mb-4">
          <h2 className="text-sm font-bold uppercase mb-1 break-after-avoid">PROFESSIONAL SUMMARY</h2>
          <p className="whitespace-pre-line">{summary}</p>
        </div>
      )}

      {/* Sections - Completely plain, no decorations */}
      {sections
        .filter((section) => section.visible && section.items?.length)
        .map((section) => (
          <div key={section.id} className="mb-4">
            <h2 className="text-sm font-bold uppercase mb-2 break-after-avoid">{section.title || section.type}</h2>

            <div className="space-y-3">
              {section.type === "experience" &&
                section.items.map((item, idx) => (
                  <div key={idx} className="break-inside-avoid-page">
                    <div className="font-bold">{item.position}</div>
                    <div>{item.company}</div>
                    <div>{[dateRange(item), item.location].filter(Boolean).join(" | ")}</div>
                    {item.description && <div className="mt-1 italic">{item.description}</div>}
                    {item.highlights && item.highlights.length > 0 && (
                      <ul className="mt-1 list-disc pl-5">
                        {item.highlights.map((highlight: string, hIdx: number) => (
                          <li key={hIdx}>{highlight}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}

              {section.type === "education" &&
                section.items.map((item, idx) => (
                  <div key={idx} className="break-inside-avoid-page">
                    <div className="font-bold">{item.degree}</div>
                    <div>{item.institution}</div>
                    {item.field && <div>{item.field}</div>}
                    <div>
                      {[dateRange(item), item.location, item.gpa && `GPA: ${item.gpa}`].filter(Boolean).join(" | ")}
                    </div>
                    {item.description && <div className="mt-1">{item.description}</div>}
                  </div>
                ))}

              {section.type === "skills" &&
                section.items.map((item, idx) => (
                  <div key={idx} className="break-inside-avoid">
                    <div>
                      {item.category && <strong>{item.category}: </strong>}{item.skills?.join(", ")}
                    </div>
                  </div>
                ))}

              {section.type === "certifications" &&
                section.items.map((item, idx) => (
                  <div key={idx} className="break-inside-avoid-page">
                    <div className="font-bold">{item.name}</div>
                    <div>
                      {item.issuer}
                      {item.date && ` | ${item.date}`}
                      {item.expiryDate && ` | Expires: ${item.expiryDate}`}
                    </div>
                    {item.url && <div className="break-all">{item.url.startsWith('http') ? item.url : `https://${item.url}`}</div>}
                  </div>
                ))}

              {section.type === "projects" &&
                section.items.map((item, idx) => (
                  <div key={idx} className="break-inside-avoid-page">
                    <div className="font-bold">{item.name}</div>
                    <div>
                      {dateRange(item)}
                    </div>
                    {item.url && <div className="break-all">{item.url.startsWith('http') ? item.url : `https://${item.url}`}</div>}
                    {item.description && <div className="mt-1">{item.description}</div>}
                    {item.highlights && item.highlights.length > 0 && (
                      <ul className="mt-1 list-disc pl-5">
                        {item.highlights.map((highlight: string, hIdx: number) => (
                          <li key={hIdx}>{highlight}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}

              {section.type === "custom" &&
                section.items.map((item, idx) => (
                  <div key={idx} className="break-inside-avoid-page">
                    <div className="font-bold">{item.title}</div>
                    {item.subtitle && <div>{item.subtitle}</div>}
                    {item.date && <div>{item.date}</div>}
                    {item.description && <div className="mt-1">{item.description}</div>}
                  </div>
                ))}

              {section.type === "languages" &&
                section.items.map((item, idx) => (
                  <div key={idx} className="break-inside-avoid">
                    <div>
                      {item.language}: {item.proficiency}
                    </div>
                  </div>
                ))}

              {section.type === "references" &&
                section.items.map((item, idx) => (
                  <div key={idx} className="break-inside-avoid-page">
                    <div className="font-bold">{item.name}</div>
                    <div>{item.title}</div>
                    {item.company && <div>{item.company}</div>}
                    {item.relationship && <div>{item.relationship}</div>}
                    {item.email && <div>{item.email}</div>}
                    {item.phone && <div>{item.phone}</div>}
                  </div>
                ))}
            </div>
          </div>
        ))}
    </div>
  );
}
