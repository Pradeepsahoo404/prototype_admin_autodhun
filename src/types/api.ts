export type ApiSuccess<T> = { success: true; data: T };
export type ApiError = { success: false; message: string; errors?: unknown };

export type AdminLoginPayload = { email: string; password: string };
export type AdminUser = {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
};

export type AdminLoginResponse = {
  token: string;
  admin: AdminUser;
};

export type SiteSettingsAdmin = {
  brandName: string;
  logoUrl: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
};

export type AdminSettingsResponse = {
  profile: AdminUser;
  site: SiteSettingsAdmin;
};

export type ChangePasswordPayload = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

export type TeamMemberAdmin = {
  slug: string;
  imageUrl: string;
  alt: string;
  column: number;
  height: "md" | "xl";
  sortOrder: number;
  isActive: boolean;
};

export type TestimonialAdmin = {
  slug: string;
  quote: string;
  name: string;
  role: string;
  avatarUrl?: string;
  sortOrder: number;
  isActive: boolean;
};

export type PressLogoAdmin = {
  slug: string;
  name: string;
  src: string;
  width: number;
  height: number;
  sortOrder?: number;
};

export type AutodhunRedPlanAdmin = {
  slug: string;
  badge: string;
  namePrimary: string;
  nameAccent: string;
  priceAmount: number;
  currencySymbol: string;
  period: string;
  tagline: string;
  ctaLabel: string;
  ctaHref: string;
  benefitsIntro: string;
  benefits: string[];
  sortOrder?: number;
  isActive?: boolean;
};

export type AutodhunRedPlansAdmin = {
  key: string;
  sectionKicker: string;
  sectionTitle: string;
  plans: AutodhunRedPlanAdmin[];
  isActive?: boolean;
};

export type FeaturedPressAdmin = {
  key: string;
  titleLine1: string;
  titleLine2: string;
  logos: PressLogoAdmin[];
  isActive?: boolean;
};

export type ServiceAdmin = {
  slug: string;
  title: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  sortOrder: number;
  isActive: boolean;
};

export type FaqSectionAdmin = {
  context: string;
  kicker?: string;
  titleLine1: string;
  titleLine2?: string;
  subtitle?: string;
  isActive?: boolean;
};

export type FaqEntryAdmin = {
  slug: string;
  context: string;
  question: string;
  answer: string;
  sortOrder: number;
  isActive: boolean;
};

export type AboutAdmin = {
  key: string;
  pillHeading?: string;
  title: string;
  imageUrl: string;
  imageAlt: string;
  paragraphs: string[];
  isActive?: boolean;
};

export type NewsletterSubscriberAdmin = {
  id: string;
  email: string;
  source: string;
  subscribedAt: string;
};

export type ContactInquiryAdmin = {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  status: "new" | "read" | "replied";
  emailSent: boolean;
  createdAt: string;
};

export type ComplianceDocumentAdmin = {
  slug: string;
  label: string;
  pdfUrl: string;
  previewUrl?: string;
  fileName: string;
  sortOrder: number;
  isActive: boolean;
};

export type UploadResult = { url: string; publicId: string };
export type PdfUploadResult = { url: string; publicId: string; fileName: string };
