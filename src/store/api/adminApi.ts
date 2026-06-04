import { createApi } from "@reduxjs/toolkit/query/react";

import { clearToken, setToken } from "@/lib/auth";
import type {
  AdminLoginPayload,
  AdminLoginResponse,
  AdminSettingsResponse,
  AdminUser,
  ChangePasswordPayload,
  AutodhunRedPlansAdmin,
  ComplianceDocumentAdmin,
  ContactInquiryAdmin,
  NewsletterSubscriberAdmin,
  FeaturedPressAdmin,
  SiteSettingsAdmin,
  TeamMemberAdmin,
  TestimonialAdmin,
  UploadResult
} from "@/types/api";

import { baseQuery } from "./baseQuery";

export const adminApi = createApi({
  reducerPath: "adminApi",
  baseQuery,
  tagTypes: [
    "Me",
    "Settings",
    "Team",
    "Testimonials",
    "FeaturedPress",
    "AutodhunRedPlans",
    "Newsletter",
    "Contact",
    "Compliance",
    "SiteBranding"
  ],
  endpoints: (builder) => ({
    login: builder.mutation<AdminLoginResponse, AdminLoginPayload>({
      query: (body) => ({ url: "/auth/login", method: "POST", body }),
      transformResponse: (data: AdminLoginResponse) => {
        setToken(data.token);
        return data;
      },
      invalidatesTags: ["Me"]
    }),
    getMe: builder.query<AdminLoginResponse["admin"], void>({
      query: () => "/auth/me",
      providesTags: ["Me"]
    }),
    logout: builder.mutation<void, void>({
      queryFn: async (_arg, { dispatch }) => {
        clearToken();
        dispatch(adminApi.util.resetApiState());
        return { data: undefined };
      }
    }),

    getSettings: builder.query<AdminSettingsResponse, void>({
      query: () => "/admin/settings",
      providesTags: ["Settings"]
    }),
    getSiteBranding: builder.query<SiteSettingsAdmin, void>({
      query: () => "/site-details",
      providesTags: ["SiteBranding"],
      refetchOnMountOrArgChange: true
    }),
    updateProfile: builder.mutation<{ profile: AdminUser }, { name: string; avatarUrl?: string }>({
      query: (body) => ({ url: "/admin/settings/profile", method: "PUT", body }),
      invalidatesTags: ["Me", "Settings"]
    }),
    updateSiteSettings: builder.mutation<{ site: SiteSettingsAdmin }, SiteSettingsAdmin>({
      query: (body) => ({ url: "/admin/settings/site", method: "PUT", body }),
      invalidatesTags: ["Settings", "SiteBranding"]
    }),
    changePassword: builder.mutation<{ message: string }, ChangePasswordPayload>({
      query: (body) => ({ url: "/auth/change-password", method: "PUT", body })
    }),

    listTeam: builder.query<{ members: TeamMemberAdmin[] }, void>({
      query: () => "/admin/team-members",
      providesTags: (r) =>
        r
          ? [
              ...r.members.map((m) => ({ type: "Team" as const, id: m.slug })),
              { type: "Team", id: "LIST" }
            ]
          : [{ type: "Team", id: "LIST" }]
    }),
    getTeam: builder.query<{ member: TeamMemberAdmin }, string>({
      query: (slug) => `/admin/team-members/${slug}`,
      providesTags: (_r, _e, slug) => [{ type: "Team", id: slug }]
    }),
    createTeam: builder.mutation<{ member: TeamMemberAdmin }, Partial<TeamMemberAdmin>>({
      query: (body) => ({ url: "/admin/team-members", method: "POST", body }),
      invalidatesTags: [{ type: "Team", id: "LIST" }]
    }),
    updateTeam: builder.mutation<
      { member: TeamMemberAdmin },
      { slug: string; body: Partial<TeamMemberAdmin> }
    >({
      query: ({ slug, body }) => ({
        url: `/admin/team-members/${slug}`,
        method: "PUT",
        body
      }),
      invalidatesTags: (_r, _e, { slug }) => [
        { type: "Team", id: slug },
        { type: "Team", id: "LIST" }
      ]
    }),
    deleteTeam: builder.mutation<{ deleted: boolean }, string>({
      query: (slug) => ({ url: `/admin/team-members/${slug}`, method: "DELETE" }),
      invalidatesTags: [{ type: "Team", id: "LIST" }]
    }),

    listTestimonials: builder.query<{ testimonials: TestimonialAdmin[] }, void>({
      query: () => "/admin/testimonials",
      providesTags: (r) =>
        r
          ? [
              ...r.testimonials.map((t) => ({
                type: "Testimonials" as const,
                id: t.slug
              })),
              { type: "Testimonials", id: "LIST" }
            ]
          : [{ type: "Testimonials", id: "LIST" }]
    }),
    createTestimonial: builder.mutation<
      { testimonial: TestimonialAdmin },
      Partial<TestimonialAdmin>
    >({
      query: (body) => ({ url: "/admin/testimonials", method: "POST", body }),
      invalidatesTags: [{ type: "Testimonials", id: "LIST" }]
    }),
    updateTestimonial: builder.mutation<
      { testimonial: TestimonialAdmin },
      { slug: string; body: Partial<TestimonialAdmin> }
    >({
      query: ({ slug, body }) => ({
        url: `/admin/testimonials/${slug}`,
        method: "PUT",
        body
      }),
      invalidatesTags: (_r, _e, { slug }) => [
        { type: "Testimonials", id: slug },
        { type: "Testimonials", id: "LIST" }
      ]
    }),
    deleteTestimonial: builder.mutation<{ deleted: boolean }, string>({
      query: (slug) => ({ url: `/admin/testimonials/${slug}`, method: "DELETE" }),
      invalidatesTags: [{ type: "Testimonials", id: "LIST" }]
    }),

    listContactInquiries: builder.query<
      { total: number; inquiries: ContactInquiryAdmin[] },
      void
    >({
      query: () => "/admin/contact",
      providesTags: ["Contact"]
    }),
    updateContactStatus: builder.mutation<
      { inquiry: ContactInquiryAdmin },
      { id: string; status: ContactInquiryAdmin["status"] }
    >({
      query: ({ id, status }) => ({
        url: `/admin/contact/${id}`,
        method: "PATCH",
        body: { status }
      }),
      invalidatesTags: ["Contact"]
    }),
    deleteContactInquiry: builder.mutation<{ deleted: boolean }, string>({
      query: (id) => ({ url: `/admin/contact/${id}`, method: "DELETE" }),
      invalidatesTags: ["Contact"]
    }),

    listNewsletterSubscribers: builder.query<
      { total: number; subscribers: NewsletterSubscriberAdmin[] },
      void
    >({
      query: () => "/admin/newsletter-subscribers",
      providesTags: ["Newsletter"]
    }),
    deleteNewsletterSubscriber: builder.mutation<{ deleted: boolean }, string>({
      query: (id) => ({ url: `/admin/newsletter-subscribers/${id}`, method: "DELETE" }),
      invalidatesTags: ["Newsletter"]
    }),

    getAutodhunRedPlans: builder.query<{ autodhunRedPlans: AutodhunRedPlansAdmin }, void>({
      query: () => "/admin/autodhun-red-plans",
      providesTags: ["AutodhunRedPlans"]
    }),
    updateAutodhunRedPlans: builder.mutation<
      { autodhunRedPlans: AutodhunRedPlansAdmin },
      Partial<AutodhunRedPlansAdmin>
    >({
      query: (body) => ({ url: "/admin/autodhun-red-plans", method: "PUT", body }),
      invalidatesTags: ["AutodhunRedPlans"]
    }),

    getFeaturedPress: builder.query<{ featuredPress: FeaturedPressAdmin }, void>({
      query: () => "/admin/featured-press",
      providesTags: ["FeaturedPress"]
    }),
    updateFeaturedPress: builder.mutation<
      { featuredPress: FeaturedPressAdmin },
      Partial<FeaturedPressAdmin>
    >({
      query: (body) => ({ url: "/admin/featured-press", method: "PUT", body }),
      invalidatesTags: ["FeaturedPress"]
    }),

    listComplianceDocuments: builder.query<{ documents: ComplianceDocumentAdmin[] }, void>({
      query: () => "/admin/compliance",
      providesTags: (r) =>
        r
          ? [
              ...r.documents.map((d) => ({ type: "Compliance" as const, id: d.slug })),
              { type: "Compliance", id: "LIST" }
            ]
          : [{ type: "Compliance", id: "LIST" }]
    }),
    getComplianceDocument: builder.query<{ document: ComplianceDocumentAdmin }, string>({
      query: (slug) => `/admin/compliance/${slug}`,
      providesTags: (_r, _e, slug) => [{ type: "Compliance", id: slug }]
    }),
    createComplianceDocument: builder.mutation<
      { document: ComplianceDocumentAdmin },
      Omit<ComplianceDocumentAdmin, "previewUrl">
    >({
      query: (body) => ({ url: "/admin/compliance", method: "POST", body }),
      invalidatesTags: [{ type: "Compliance", id: "LIST" }]
    }),
    updateComplianceDocument: builder.mutation<
      { document: ComplianceDocumentAdmin },
      { slug: string; body: Partial<ComplianceDocumentAdmin> }
    >({
      query: ({ slug, body }) => ({
        url: `/admin/compliance/${slug}`,
        method: "PUT",
        body
      }),
      invalidatesTags: (_r, _e, { slug }) => [
        { type: "Compliance", id: slug },
        { type: "Compliance", id: "LIST" }
      ]
    }),
    deleteComplianceDocument: builder.mutation<{ deleted: boolean }, string>({
      query: (slug) => ({ url: `/admin/compliance/${slug}`, method: "DELETE" }),
      invalidatesTags: [{ type: "Compliance", id: "LIST" }]
    })
  })
});

export const {
  useLoginMutation,
  useGetMeQuery,
  useLogoutMutation,
  useGetSettingsQuery,
  useGetSiteBrandingQuery,
  useUpdateProfileMutation,
  useUpdateSiteSettingsMutation,
  useChangePasswordMutation,
  useListTeamQuery,
  useGetTeamQuery,
  useCreateTeamMutation,
  useUpdateTeamMutation,
  useDeleteTeamMutation,
  useListTestimonialsQuery,
  useCreateTestimonialMutation,
  useUpdateTestimonialMutation,
  useDeleteTestimonialMutation,
  useListContactInquiriesQuery,
  useUpdateContactStatusMutation,
  useDeleteContactInquiryMutation,
  useListNewsletterSubscribersQuery,
  useDeleteNewsletterSubscriberMutation,
  useGetAutodhunRedPlansQuery,
  useUpdateAutodhunRedPlansMutation,
  useGetFeaturedPressQuery,
  useUpdateFeaturedPressMutation,
  useListComplianceDocumentsQuery,
  useGetComplianceDocumentQuery,
  useCreateComplianceDocumentMutation,
  useUpdateComplianceDocumentMutation,
  useDeleteComplianceDocumentMutation
} = adminApi;

export async function uploadImageFile(
  file: File,
  folder = "autodhun"
): Promise<UploadResult> {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("autodhun_admin_token") : null;
  const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";
  const form = new FormData();
  form.append("image", file);
  form.append("folder", folder);

  const res = await fetch(`${base}/admin/upload`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form
  });

  const json = (await res.json()) as {
    success: boolean;
    data?: UploadResult;
    message?: string;
  };
  if (!res.ok || !json.success || !json.data) {
    throw new Error(json.message ?? "Upload failed");
  }
  return json.data;
}

export async function uploadPdfFile(
  file: File,
  folder = "compliance"
): Promise<import("@/types/api").PdfUploadResult> {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("autodhun_admin_token") : null;
  const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";
  const form = new FormData();
  form.append("file", file);
  form.append("folder", folder);

  const res = await fetch(`${base}/admin/upload-pdf`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form
  });

  const json = (await res.json()) as {
    success: boolean;
    data?: import("@/types/api").PdfUploadResult;
    message?: string;
  };
  if (!res.ok || !json.success || !json.data) {
    throw new Error(json.message ?? "PDF upload failed");
  }
  return json.data;
}
