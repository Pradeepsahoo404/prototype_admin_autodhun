import {
  CreditCard,
  FileText,
  Inbox,
  LayoutDashboard,
  Mail,
  MessageSquareQuote,
  Newspaper,
  Users,
  type LucideIcon
} from "lucide-react";

export type AdminNavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export type AdminNavSection = {
  id: string;
  label: string;
  items: AdminNavItem[];
};

/** Sidebar order: overview → homepage content → inbound → legal */
export const adminNavSections: AdminNavSection[] = [
  {
    id: "overview",
    label: "Overview",
    items: [{ href: "/", label: "Dashboard", icon: LayoutDashboard }]
  },
  {
    id: "homepage",
    label: "Homepage content",
    items: [
      { href: "/team", label: "Faces Behind the Music", icon: Users },
      { href: "/testimonials", label: "Testimonials", icon: MessageSquareQuote },
      { href: "/featured-press", label: "Featured Press", icon: Newspaper },
      { href: "/autodhun-red-plans", label: "Autodhun Red Plans", icon: CreditCard }
    ]
  },
  {
    id: "submissions",
    label: "Submissions",
    items: [
      { href: "/newsletter", label: "Newsletter", icon: Mail },
      { href: "/contact", label: "Get in Touch", icon: Inbox }
    ]
  },
  {
    id: "legal",
    label: "Legal",
    items: [{ href: "/compliance", label: "Compliance", icon: FileText }]
  }
];

/** Flat list (dashboard cards, legacy imports) — same sequence as sidebar */
export const adminNav = adminNavSections.flatMap((section) => section.items);

export const dashboardCardCopy: Record<
  string,
  { description: string; cta: string }
> = {
  "/team": {
    description: "Portrait wall tiles and provider column on the homepage.",
    cta: "Manage portraits"
  },
  "/testimonials": {
    description: "Carousel quotes, names, and roles for the homepage.",
    cta: "Manage testimonials"
  },
  "/featured-press": {
    description: "Press logos and links in the featured press bar.",
    cta: "Manage press"
  },
  "/autodhun-red-plans": {
    description: "Membership tiers, pricing, and plan copy for Autodhun Red.",
    cta: "Manage plans"
  },
  "/newsletter": {
    description: "Footer newsletter signups and subscriber list.",
    cta: "View signups"
  },
  "/contact": {
    description: "Get in Touch form submissions from the site.",
    cta: "View messages"
  },
  "/compliance": {
    description: "Legal PDFs and compliance documents for download.",
    cta: "Manage documents"
  }
};
