import {
  Sparkles,
  User,
  Briefcase,
  GraduationCap,
  FolderGit2,
  Award,
  Wrench,
  FileBadge,
  MessageSquareQuote,
  Mail,
  Layers,
  Images,
} from "lucide-react";

/** Sidebar id of the "Site appearance" page (it is not a real section). */
export const APPEARANCE_ID = "__appearance";

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const count = (d) => (Array.isArray(d) ? d.length : 0);

/**
 * Plain-language description of every section type.
 * `summary` is the small grey line under a section's name in the sidebar.
 */
export const SECTION_META = {
  Hero: {
    label: "Intro banner",
    icon: Sparkles,
    help: "The first thing visitors see: your name, the rotating job titles and the CV buttons.",
    summary: () => "Top of the page",
  },
  About: {
    label: "About me",
    icon: User,
    help: "A short biography. Each paragraph is shown separately.",
    summary: (d) => plural((d?.paragraphs || []).length, "paragraph"),
  },
  Experience: {
    label: "Work experience",
    icon: Briefcase,
    help: "Jobs and internships, shown as a timeline.",
    summary: (d) => plural(count(d), "job"),
  },
  Projects: {
    label: "Projects",
    icon: FolderGit2,
    help: "Things you have built, shown as cards with photos and tags.",
    summary: (d) => plural(count(d), "project"),
  },
  Gallery: {
    label: "Photo gallery",
    icon: Images,
    help: "A grid of photos. Visitors can click a photo to see it larger.",
    summary: (d) => plural(count(d), "photo"),
  },
  Education: {
    label: "Education",
    icon: GraduationCap,
    help: "Schools, colleges and universities you attended.",
    summary: (d) => plural(count(d), "entry", "entries"),
  },
  Achievements: {
    label: "Achievements",
    icon: Award,
    help: "Awards, competitions and honours.",
    summary: (d) => plural(count(d), "achievement"),
  },
  Skills: {
    label: "Skills & tools",
    icon: Wrench,
    help: "A grid of the tools and technologies you use, each with an icon.",
    summary: (d) => plural(count(d), "skill"),
  },
  Certifications: {
    label: "Certificates",
    icon: FileBadge,
    help: "Certificates and courses. Visitors can click to view the document.",
    summary: (d) => plural(count(d), "certificate"),
  },
  Testimonials: {
    label: "Testimonials",
    icon: MessageSquareQuote,
    help: "Kind words from mentors, supervisors and colleagues.",
    summary: (d) => plural(count(d), "testimonial"),
  },
  Contact: {
    label: "Contact",
    icon: Mail,
    help: "Your email and LinkedIn, plus the message form visitors can use to reach you.",
    summary: () => "Email & LinkedIn",
  },
  CustomBlock: {
    label: "Custom section",
    icon: Layers,
    help: "A free-form section with a heading, text and photos. Use it for anything that does not fit elsewhere.",
    summary: (d) => d?.title || "Free-form text and photos",
  },
};

export const FALLBACK_META = {
  label: "Section",
  icon: Layers,
  help: "",
  summary: () => "",
};

export const metaFor = (type) => SECTION_META[type] || FALLBACK_META;

/** Section types that can be added from the "Add a section" dialog. */
export const ADDABLE_TYPES = [
  "About",
  "Experience",
  "Projects",
  "Gallery",
  "Education",
  "Achievements",
  "Skills",
  "Certifications",
  "Testimonials",
  "Contact",
  "CustomBlock",
];

const LIST_TYPES = new Set([
  "Experience",
  "Education",
  "Projects",
  "Achievements",
  "Skills",
  "Certifications",
  "Testimonials",
  "Gallery",
]);

/** Starting content for a newly added section (same shapes the public site already reads). */
export function defaultDataFor(type) {
  if (LIST_TYPES.has(type)) return [];
  if (type === "About") {
    return { paragraphs: ["Write a few sentences about yourself."] };
  }
  if (type === "CustomBlock") {
    return {
      title: "New section",
      content: ["Write something here."],
      image: "",
      images: [],
      imagePos: "right",
      enableShowMore: true,
    };
  }
  if (type === "Contact") {
    return { email: "", linkedIn: "", introText: "Feel free to get in touch." };
  }
  return {};
}

/**
 * Field types:
 *  text | textarea | select | tags | bullets | image | file | images
 */
export const LIST_CONFIG = {
  Experience: {
    singular: "job",
    addLabel: "Add a job or internship",
    emptyHint: "Add your first job or internship.",
    titleKey: "company",
    subtitleKey: "role",
    thumbKey: "logo",
    template: {
      company: "New company",
      role: "Role",
      period: "",
      desc: "",
      logo: "",
      letter: "",
      images: [],
    },
    fields: [
      { key: "company", label: "Company", type: "text", placeholder: "Atlas Honda Limited" },
      { key: "role", label: "Your role", type: "text", placeholder: "Internship" },
      { key: "period", label: "When", type: "text", placeholder: "Jul – Aug 2024" },
      {
        key: "desc",
        label: "What you did",
        type: "textarea",
        rich: true,
        contentClass: "text-sm md:text-base text-foreground/70 font-medium leading-relaxed text-justify",
        wide: true,
        placeholder: "A few sentences about your work and what you learned.",
      },
      {
        key: "logo",
        label: "Company logo",
        type: "image",
        help: "Shown next to the company name.",
      },
      {
        key: "letter",
        label: "Letter or certificate",
        type: "file",
        help: "Optional. Adds a “View Internship Letter” link. Photo or PDF.",
      },
      {
        key: "images",
        label: "Photos",
        type: "images",
        wide: true,
        help: "Optional. Shown as a slideshow under the description.",
      },
    ],
  },
  Projects: {
    singular: "project",
    addLabel: "Add a project",
    emptyHint: "Add your first project.",
    titleKey: "name",
    subtitleKey: "desc",
    thumbKey: "icon",
    template: { name: "New project", desc: "", tags: [], icon: "", images: [] },
    fields: [
      { key: "name", label: "Project name", type: "text", placeholder: "Line-following robot" },
      {
        key: "icon",
        label: "Icon or logo",
        type: "image",
        help: "A small square picture for the card.",
      },
      {
        key: "desc",
        label: "Description",
        type: "textarea",
        rich: true,
        contentClass: "text-xs text-foreground/70 font-medium leading-relaxed text-justify",
        wide: true,
        placeholder: "What it does and what you used to build it.",
      },
      {
        key: "tags",
        label: "Technologies",
        type: "tags",
        wide: true,
        placeholder: "Type a name and press Enter",
        help: "For example: Arduino, C++, SolidWorks.",
      },
      {
        key: "images",
        label: "Photos",
        type: "images",
        wide: true,
        help: "Optional. Shown as a slideshow.",
      },
    ],
  },
  Gallery: {
    singular: "photo",
    addLabel: "Add a photo",
    emptyHint: "Add your first photo.",
    titleKey: "title",
    subtitleKey: "caption",
    thumbKey: "image",
    template: { title: "New photo", caption: "", image: "" },
    fields: [
      { key: "image", label: "Photo", type: "image" },
      { key: "title", label: "Title", type: "text", placeholder: "6-DOF robot arm" },
      {
        key: "caption",
        label: "Caption",
        type: "text",
        placeholder: "Built with ROS and custom PCBs",
      },
    ],
  },
  Education: {
    singular: "school",
    addLabel: "Add a school or degree",
    emptyHint: "Add your first school or degree.",
    titleKey: "degree",
    subtitleKey: "school",
    thumbKey: "image",
    template: {
      degree: "Degree or programme",
      school: "School or university",
      year: "",
      badge: "",
      image: "",
      bgSize: "cover",
    },
    fields: [
      {
        key: "degree",
        label: "Degree or programme",
        type: "text",
        placeholder: "Bachelor of Engineering",
      },
      { key: "school", label: "School or university", type: "text", placeholder: "KIET" },
      { key: "year", label: "Years", type: "text", placeholder: "2022 – 2026" },
      {
        key: "badge",
        label: "Small label",
        type: "text",
        placeholder: "Institute",
        help: "A short tag shown at the top of the card.",
      },
      { key: "image", label: "Background photo", type: "image", help: "Optional. Campus or logo." },
      {
        key: "bgSize",
        label: "How the photo fits",
        type: "select",
        options: [
          { value: "cover", label: "Fill the whole card" },
          { value: "contain", label: "Fit inside the card" },
          { value: "90%", label: "Smaller (90%)" },
          { value: "80%", label: "Smaller (80%)" },
          { value: "70%", label: "Smaller (70%)" },
        ],
      },
    ],
  },
  Achievements: {
    singular: "achievement",
    addLabel: "Add an achievement",
    emptyHint: "Add your first achievement.",
    titleKey: "title",
    subtitleKey: "org",
    thumbKey: "image",
    template: {
      title: "New achievement",
      org: "",
      badge: "",
      badgeType: "gold",
      points: [],
      image: "",
      images: [],
    },
    fields: [
      { key: "title", label: "Title", type: "text", placeholder: "National Robotics Olympiad" },
      { key: "org", label: "Organisation", type: "text", placeholder: "IEEE" },
      { key: "badge", label: "Badge text", type: "text", placeholder: "1st place" },
      {
        key: "badgeType",
        label: "Badge colour",
        type: "select",
        options: [
          { value: "gold", label: "Gold" },
          { value: "silver", label: "Silver" },
          { value: "special", label: "Special" },
          { value: "academic", label: "Academic" },
        ],
      },
      { key: "image", label: "Main photo", type: "image" },
      {
        key: "points",
        label: "Highlights",
        type: "bullets",
        wide: true,
        placeholder: "One highlight",
        help: "Short bullet points about what you achieved.",
      },
      {
        key: "images",
        label: "More photos or certificates",
        type: "images",
        wide: true,
        help: "Optional. Shown when a visitor opens the achievement.",
      },
    ],
  },
  Skills: {
    singular: "skill",
    addLabel: "Add a skill or tool",
    emptyHint: "Add your first skill or tool.",
    titleKey: "name",
    thumbKey: "icon",
    template: { name: "New skill", icon: "" },
    fields: [
      { key: "name", label: "Name", type: "text", placeholder: "SolidWorks" },
      { key: "icon", label: "Icon", type: "image", help: "A small logo or icon for the tool." },
    ],
  },
  Certifications: {
    singular: "certificate",
    addLabel: "Add a certificate",
    emptyHint: "Add your first certificate.",
    titleKey: "title",
    subtitleKey: "provider",
    thumbKey: "image",
    template: { title: "New certificate", provider: "", badge: "", image: "" },
    fields: [
      { key: "title", label: "Certificate name", type: "text", placeholder: "Industrial Robotics" },
      { key: "provider", label: "Issued by", type: "text", placeholder: "Coursera" },
      { key: "badge", label: "Small label", type: "text", placeholder: "Verified" },
      {
        key: "image",
        label: "Certificate file",
        type: "file",
        help: "A photo or PDF of the certificate.",
      },
    ],
  },
  Testimonials: {
    singular: "testimonial",
    addLabel: "Add a testimonial",
    emptyHint: "Add your first testimonial.",
    titleKey: "name",
    subtitleKey: "role",
    thumbKey: "image",
    template: { name: "Person name", role: "", feedback: "", image: "" },
    fields: [
      { key: "name", label: "Their name", type: "text", placeholder: "Engr. Salman" },
      { key: "role", label: "Their role", type: "text", placeholder: "Supervisor, Atlas Battery" },
      {
        key: "feedback",
        label: "What they said",
        type: "textarea",
        rich: true,
        contentClass: "text-sm md:text-base text-foreground/70 font-medium leading-relaxed text-justify",
        wide: true,
        placeholder: "Their words about working with you.",
      },
      { key: "image", label: "Their photo", type: "image", help: "Optional." },
    ],
  },
};
