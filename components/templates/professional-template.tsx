import { ResumeContent, Theme } from "@/types";
import { SectionEntries } from "./section-entries";

type ProfessionalTemplateProps = {
  content: ResumeContent;
  theme: Theme;
};

// Map platform IDs to icon paths
const getIconPath = (label: string): string => {
  const labelLower = label.toLowerCase();
  if (labelLower.includes('linkedin')) return '/social-icons/linkedin.png';
  if (labelLower.includes('github')) return '/social-icons/github-sign.png';
  if (labelLower.includes('twitter') || labelLower.includes('x.com')) return '/social-icons/twitter.png';
  if (labelLower.includes('instagram')) return '/social-icons/instagram.png';
  if (labelLower.includes('youtube')) return '/social-icons/video.png';
  if (labelLower.includes('email') || labelLower.includes('gmail')) return '/social-icons/gmail.png';
  if (labelLower.includes('facebook')) return '/social-icons/facebook.png';
  return '/social-icons/others.png';
};

// Extract username from social media URL
const extractUsername = (url: string): string => {
  let cleaned = url.replace(/^https?:\/\//, '');
  cleaned = cleaned.replace(/^www\./, '');
  const parts = cleaned.split('/');
  if (parts.length > 1) {
    return parts.slice(1).join('/').replace(/^@/, '');
  }
  return cleaned;
};

export function ProfessionalTemplate({ content, theme }: ProfessionalTemplateProps) {
  const { basics, summary, sections } = content;


  return (
    <div
      className="bg-white text-black px-8 py-6"
      style={{
        fontFamily:
          theme.font === "times"
            ? "Times New Roman, serif"
            : theme.font === "roboto"
              ? "Roboto, sans-serif"
              : theme.font === "arial"
                ? "Arial, sans-serif"
                : "Inter, sans-serif",
        fontSize: theme.fontSize === "small" ? "11px" : theme.fontSize === "large" ? "13px" : "12px",
        lineHeight: theme.spacing === "compact" ? "1.4" : theme.spacing === "relaxed" ? "1.7" : "1.5",
      }}
    >
      {/* Header - Name and Title */}
      <div className="mb-2">
        <h1 className="text-4xl font-bold uppercase mb-1" style={{ letterSpacing: '0.1em' }}>
          {basics.fullName || "Your name"}
        </h1>
        {basics.headline && (
          <h2 className="text-xl font-bold uppercase mb-2">
            {basics.headline}
          </h2>
        )}
        {/* Contact Info - Single Line */}
        <div className="text-sm">
          {[
            basics.location,
            basics.email,
            basics.website ? (basics.website.startsWith('http') ? basics.website : `https://${basics.website}`) : null,
            basics.phone
          ]
            .filter(Boolean)
            .join(" | ")}
        </div>
        {/* Social Links */}
        {basics.links && basics.links.length > 0 && (
          <div className="text-xs mt-1 flex flex-wrap gap-x-2 gap-y-1 text-black">
            {basics.links.map((link, idx) => {
              return (
                <span key={idx} className="inline-flex items-center gap-1">
                  <div style={{ 
                    width: '12px', 
                    height: '12px',
                    backgroundColor: 'currentColor',
                    WebkitMask: `url(${getIconPath(link.label)}) no-repeat center / contain`,
                    mask: `url(${getIconPath(link.label)}) no-repeat center / contain`
                  }} />
                  <span>{extractUsername(link.url)}</span>
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* Thick Horizontal Line */}
      <div className="border-t-[2.5px] border-black mb-3"></div>

      {/* Summary Section */}
      {summary && (
        <div className="mb-3">
          <h3 className="text-sm font-bold uppercase mb-1.5 break-after-avoid">SUMMARY</h3>
          <div className="border-b border-gray-400 mb-2"></div>
          <p className="text-sm leading-relaxed text-justify">{summary}</p>
        </div>
      )}

      {sections.filter(section => section.visible && section.items.length > 0).map(section => <section key={section.id} className="mb-3">
        <h3 className="mb-1.5 border-b border-gray-400 pb-1 text-sm font-bold uppercase break-after-avoid">{section.title}</h3>
        <SectionEntries section={section}/>
      </section>)}
    </div>
  );
}
