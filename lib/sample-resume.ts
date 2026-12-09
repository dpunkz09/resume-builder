import type { ResumeContent, Theme } from "@/types";
export const SAMPLE_THEME: Theme = { color: "#3157d5", font: "inter", fontSize: "medium", spacing: "normal", margins: "normal", pageSize: "a4" };
export const SAMPLE_CONTENT: ResumeContent = {
  basics: { fullName: "Alex Rivera", headline: "Customer Experience Lead", email: "alex@example.com", phone: "+1 555 010 0123", location: "Manila, Philippines", website: "", links: [] },
  summary: "Customer experience specialist focused on building helpful teams, improving service operations, and making every interaction count.",
  sections: [
    { id: "sample-exp", type: "experience", title: "Experience", visible: true, items: [{ id: "exp-1", company: "Northwind Studio", position: "Customer Experience Lead", location: "Manila", startDate: "2021-05", current: true, highlights: ["Built a ticket triage process to help the team respond faster.", "Created onboarding guides and coached new team members.", "Partnered with product teams to improve customer feedback loops."] }, { id: "exp-2", company: "Harbor & Co.", position: "Support Specialist", startDate: "2018-06", endDate: "2021-04", current: false, highlights: ["Managed customer requests across email and live chat."] }] },
    { id: "sample-ed", type: "education", title: "Education", visible: true, items: [{ id: "ed-1", institution: "Westbridge University", degree: "Bachelor of Science", field: "Business Administration", startDate: "2014-06", endDate: "2018-04", current: false }] },
    { id: "sample-sk", type: "skills", title: "Skills", visible: true, items: [{ id: "sk-1", category: "Tools", skills: ["Zendesk", "SQL", "Reporting"] }, { id: "sk-2", category: "Leadership", skills: ["Coaching", "Process design"] }] },
  ],
};
