"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  FileText,
  Inbox,
  Mail,
  MessageSquareQuote,
  Settings,
  Sparkles,
  Users
} from "lucide-react";

import { DashboardModuleCard } from "@/components/dashboard/dashboard-module-card";
import { DashboardStatCard } from "@/components/dashboard/dashboard-stat-card";
import { adminNavSections, dashboardCardCopy } from "@/config/nav";
import {
  useGetAutodhunRedPlansQuery,
  useGetFeaturedPressQuery,
  useGetMeQuery,
  useListComplianceDocumentsQuery,
  useListContactInquiriesQuery,
  useListNewsletterSubscribersQuery,
  useListTeamQuery,
  useListTestimonialsQuery
} from "@/store/api/adminApi";

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function formatRelativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const diffMs = Date.now() - then;
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function DashboardWelcome() {
  const { data: me } = useGetMeQuery();
  const { data: contactData, isLoading: contactLoading } = useListContactInquiriesQuery();
  const { data: newsletterData, isLoading: newsletterLoading } = useListNewsletterSubscribersQuery();
  const { data: teamData, isLoading: teamLoading } = useListTeamQuery();
  const { data: testimonialsData, isLoading: testimonialsLoading } = useListTestimonialsQuery();
  const { data: pressData, isLoading: pressLoading } = useGetFeaturedPressQuery();
  const { data: plansData, isLoading: plansLoading } = useGetAutodhunRedPlansQuery();
  const { data: complianceData, isLoading: complianceLoading } = useListComplianceDocumentsQuery();

  const firstName = me?.name?.split(/\s+/)[0] ?? "Admin";
  const [today, setToday] = useState("");

  useEffect(() => {
    setToday(
      new Date().toLocaleDateString(undefined, {
        weekday: "long",
        month: "long",
        day: "numeric"
      })
    );
  }, []);

  const inquiries = contactData?.inquiries ?? [];
  const subscribers = newsletterData?.subscribers ?? [];
  const newInquiries = inquiries.filter((i) => i.status === "new").length;
  const teamActive = (teamData?.members ?? []).filter((m) => m.isActive).length;
  const testimonialsActive = (testimonialsData?.testimonials ?? []).filter((t) => t.isActive).length;
  const pressLogos = pressData?.featuredPress.logos?.length ?? 0;
  const plansCount = plansData?.autodhunRedPlans.plans?.length ?? 0;
  const complianceCount = (complianceData?.documents ?? []).filter((d) => d.isActive).length;

  const statsLoading =
    contactLoading ||
    newsletterLoading ||
    teamLoading ||
    testimonialsLoading ||
    pressLoading ||
    plansLoading ||
    complianceLoading;

  const homepageItems = teamActive + testimonialsActive + pressLogos + plansCount;

  const recentActivity = useMemo(() => {
    const items: {
      id: string;
      type: "contact" | "newsletter";
      title: string;
      subtitle: string;
      time: string;
      href: string;
      badge?: string;
    }[] = [];

    for (const inquiry of inquiries.slice(0, 4)) {
      items.push({
        id: `c-${inquiry.id}`,
        type: "contact",
        title: inquiry.name,
        subtitle: inquiry.email,
        time: inquiry.createdAt,
        href: "/contact",
        badge: inquiry.status === "new" ? "New" : undefined
      });
    }

    for (const sub of subscribers.slice(0, 3)) {
      items.push({
        id: `n-${sub.id}`,
        type: "newsletter",
        title: sub.email,
        subtitle: `via ${sub.source || "footer"}`,
        time: sub.subscribedAt,
        href: "/newsletter"
      });
    }

    return items
      .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
      .slice(0, 6);
  }, [inquiries, subscribers]);

  const contentSections = adminNavSections.filter((s) => s.id !== "overview");

  return (
    <div className="admin-dashboard">
      <header className="admin-dash-hero">
        <div className="admin-dash-hero-copy">
          <span className="admin-pill mb-3">Autodhun admin</span>
          <p className="admin-dash-hero-greeting">
            {getGreeting()}, {firstName}
          </p>
          <h1 className="admin-display admin-dash-hero-title">
            Your marketing site at a glance
          </h1>
          <p className="admin-dash-hero-lead">
            Live stats from the public site — update content, review signups, and respond to
            inquiries from one place.
          </p>
          <div className="admin-dash-hero-actions">
            <Link href="/contact" className="admin-btn-primary">
              {newInquiries > 0 ? `Review ${newInquiries} new` : "View inbox"}
              <ArrowRight className="size-4" />
            </Link>
            <Link href="/settings" className="admin-btn-ghost">
              <Settings className="size-4" />
              Site settings
            </Link>
          </div>
        </div>
        <div className="admin-dash-hero-aside" aria-hidden>
          <div className="admin-dash-hero-grid">
            <span />
            <span />
            <span />
            <span />
          </div>
          <Sparkles className="admin-dash-hero-sparkle size-8" />
        </div>
      </header>

      <section className="admin-dash-stats" aria-label="Overview statistics">
        <DashboardStatCard
          label="New messages"
          value={newInquiries}
          hint={inquiries.length ? `${inquiries.length} total inquiries` : "No submissions yet"}
          icon={Inbox}
          href="/contact"
          accent={newInquiries > 0 ? "alert" : "default"}
          loading={contactLoading}
        />
        <DashboardStatCard
          label="Newsletter"
          value={newsletterData?.total ?? subscribers.length}
          hint="Active subscribers"
          icon={Mail}
          href="/newsletter"
          accent="success"
          loading={newsletterLoading}
        />
        <DashboardStatCard
          label="Homepage content"
          value={homepageItems}
          hint={`${teamActive} team · ${testimonialsActive} quotes · ${pressLogos} press`}
          icon={Users}
          href="/team"
          loading={statsLoading}
        />
        <DashboardStatCard
          label="Legal docs"
          value={complianceCount}
          hint={`${plansCount} Red plans live`}
          icon={FileText}
          href="/compliance"
          loading={complianceLoading}
        />
      </section>

      <div className="admin-dash-body">
        <div className="admin-dash-modules">
          {contentSections.map((section) => (
            <section key={section.id} className="admin-dash-section">
              <h2 className="admin-dash-section-title">{section.label}</h2>
              <div className="admin-dash-section-grid">
                {section.items.map(({ href, label, icon: Icon }) => {
                  const copy = dashboardCardCopy[href];
                  let meta: string | undefined;

                  if (href === "/team") meta = `${teamActive} active portraits`;
                  else if (href === "/testimonials") meta = `${testimonialsActive} active quotes`;
                  else if (href === "/featured-press") meta = `${pressLogos} press logos`;
                  else if (href === "/autodhun-red-plans") meta = `${plansCount} membership tiers`;
                  else if (href === "/newsletter")
                    meta = `${newsletterData?.total ?? subscribers.length} subscribers`;
                  else if (href === "/contact") {
                    meta =
                      newInquiries > 0
                        ? `${newInquiries} need attention`
                        : `${inquiries.length} total`;
                  } else if (href === "/compliance") meta = `${complianceCount} documents`;

                  return (
                    <DashboardModuleCard
                      key={href}
                      href={href}
                      label={label}
                      description={copy?.description ?? "View and edit this section."}
                      icon={Icon}
                      meta={meta}
                    />
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        <aside className="admin-dash-activity" aria-label="Recent activity">
          <div className="admin-dash-activity-head">
            <h2 className="admin-dash-section-title">Recent activity</h2>
            <p className="admin-dash-activity-date">{today}</p>
          </div>
          <div className="admin-card admin-dash-activity-panel">
            {contactLoading && newsletterLoading ? (
              <p className="admin-dash-activity-empty animate-pulse">Loading activity…</p>
            ) : recentActivity.length === 0 ? (
              <p className="admin-dash-activity-empty">
                No signups or messages yet. They will appear here when visitors use the site.
              </p>
            ) : (
              <ul className="admin-dash-activity-list">
                {recentActivity.map((item) => (
                  <li key={item.id}>
                    <Link href={item.href} className="admin-dash-activity-item group">
                      <span
                        className={
                          item.type === "contact"
                            ? "admin-dash-activity-dot admin-dash-activity-dot--contact"
                            : "admin-dash-activity-dot admin-dash-activity-dot--newsletter"
                        }
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="admin-dash-activity-title truncate">{item.title}</span>
                          {item.badge ? (
                            <span className="admin-dash-activity-badge">{item.badge}</span>
                          ) : null}
                        </span>
                        <span className="admin-dash-activity-sub truncate block">{item.subtitle}</span>
                      </span>
                      <span className="admin-dash-activity-time shrink-0">
                        {formatRelativeTime(item.time)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <div className="admin-dash-activity-footer">
              <Link href="/contact" className="admin-dash-activity-link">
                <Inbox className="size-3.5" />
                Contact
              </Link>
              <Link href="/newsletter" className="admin-dash-activity-link">
                <Mail className="size-3.5" />
                Newsletter
              </Link>
            </div>
          </div>

          <div className="admin-dash-tip admin-card">
            <MessageSquareQuote className="size-5 text-[var(--color-primary-readable)]" />
            <p className="text-sm leading-relaxed text-[var(--color-muted)]">
              Changes you save here sync to the live marketing site. Preview updates on{" "}
              <span className="text-[var(--foreground)]">autodhun.com</span> after publish.
            </p>
            <Link
              href="/team"
              className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[var(--color-primary-readable)] hover:underline"
            >
              Start with homepage content
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
