// ─── Zod Validation Schemas ───────────────────────────────────────────────────
// All API input validation is performed here using Zod.
// These schemas are shared between API route handlers and can be used
// client-side for form validation as well (same source of truth).
//
// WHY ZOD:
// - Runtime type safety (TypeScript types are compile-time only)
// - Automatic .parse() throws with structured error messages
// - .safeParse() returns { success, data, error } — perfect for API routes
// - First-class Next.js / TypeScript ecosystem support

import { z } from 'zod'
import { safeNavigationHref } from '@/lib/safe-link'

// ─── Shared Primitives ─────────────────────────────────────────────────────

const slug = z
  .string()
  .min(1, 'Slug is required')
  .max(200)
  .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens only')

const optionalString = (max: number) =>
  z.string().max(max).optional().nullable()

const optionalSafeLink = z
  .string()
  .max(500)
  .trim()
  .refine((value) => value === '' || safeNavigationHref(value) !== null, 'Link must use HTTP(S) or a same-site path')
  .optional()
  .nullable()

// ─── Contact ───────────────────────────────────────────────────────────────

export const contactMessageSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  email: z.string().trim().email('Invalid email address').max(254),
  company: z.string().trim().min(1, 'Company is required').max(150),
  service: z.string().max(100).trim().optional().nullable(),
  message: z
    .string()
    .trim()
    .min(10, 'Message must be at least 10 characters')
    .max(5000),
})

export type ContactMessageInput = z.infer<typeof contactMessageSchema>

export const newsletterSubscriptionSchema = z.object({
  email: z.string().trim().email('Invalid email address').max(254),
})

export const commentSchema = z.object({
  name: z.string().min(2, 'Name is required').max(80).trim(),
  content: z.string().min(3, 'Comment is required').max(1000).trim(),
  rating: z.number().int().min(1).max(5),
})

// ─── Project ───────────────────────────────────────────────────────────────

export const createProjectSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200).trim(),
  slug,
  description: z.string().min(1, 'Description is required').max(5000).trim(),
  challenge: optionalString(5000),
  solution: optionalString(5000),
  results: optionalString(5000),
  category: z.string().min(1, 'Category is required').max(100).trim(),
  thumbnail: optionalSafeLink,
  images: optionalString(10000),
  technologies: optionalString(2000),
  client: optionalString(200),
  year: optionalString(10),
  previewUrl: optionalSafeLink,
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  order: z.number().int().min(0).default(0),
})

export const updateProjectSchema = createProjectSchema.partial()

export type CreateProjectInput = z.infer<typeof createProjectSchema>
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>

// ─── Service ───────────────────────────────────────────────────────────────

export const createServiceSchema = z.object({
  title: z.string().min(1).max(200).trim(),
  slug,
  description: z.string().min(1).max(5000).trim(),
  icon: z.string().min(1).max(100).trim(),
  process: optionalString(10000),
  benefits: optionalString(10000),
  published: z.boolean().default(true),
  order: z.number().int().min(0).default(0),
})

export const updateServiceSchema = createServiceSchema.partial()

export type CreateServiceInput = z.infer<typeof createServiceSchema>
export type UpdateServiceInput = z.infer<typeof updateServiceSchema>

// ─── Team Member ───────────────────────────────────────────────────────────

export const createTeamMemberSchema = z.object({
  name: z.string().min(1).max(200).trim(),
  role: z.string().min(1).max(200).trim(),
  bio: optionalString(2000),
  image: optionalSafeLink,
  published: z.boolean().default(true),
  order: z.number().int().min(0).default(0),
})

export const updateTeamMemberSchema = createTeamMemberSchema.partial()

export type CreateTeamMemberInput = z.infer<typeof createTeamMemberSchema>
export type UpdateTeamMemberInput = z.infer<typeof updateTeamMemberSchema>

// ─── Client ────────────────────────────────────────────────────────────────

export const createClientSchema = z.object({
  name: z.string().min(1).max(200).trim(),
  logo: optionalSafeLink,
  website: optionalSafeLink,
  workDescription: optionalString(10000),
  caseStudyLink: optionalSafeLink,
  featured: z.boolean().default(false),
  order: z.number().int().min(0).default(0),
})

export const updateClientSchema = createClientSchema.partial()

export type CreateClientInput = z.infer<typeof createClientSchema>
export type UpdateClientInput = z.infer<typeof updateClientSchema>

// ─── Testimonial ───────────────────────────────────────────────────────────

export const createTestimonialSchema = z.object({
  name: z.string().min(1).max(200).trim(),
  role: z.string().min(1).max(200).trim(),
  company: z.string().min(1).max(200).trim(),
  content: z.string().min(10).max(2000).trim(),
  image: optionalSafeLink,
  rating: z.number().int().min(1).max(5).default(5),
  featured: z.boolean().default(false),
  order: z.number().int().min(0).default(0),
})

export const updateTestimonialSchema = createTestimonialSchema.partial()

export type CreateTestimonialInput = z.infer<typeof createTestimonialSchema>
export type UpdateTestimonialInput = z.infer<typeof updateTestimonialSchema>

// ─── Blog Post ─────────────────────────────────────────────────────────────

export const createBlogPostSchema = z.object({
  title: z.string().min(1).max(300).trim(),
  slug,
  excerpt: optionalString(500),
  content: optionalString(100000),
  coverImage: optionalSafeLink,
  category: optionalString(100),
  tags: optionalString(500),
  published: z.boolean().default(true),
  authorName: optionalString(200),
})

export const updateBlogPostSchema = createBlogPostSchema.partial()

export type CreateBlogPostInput = z.infer<typeof createBlogPostSchema>
export type UpdateBlogPostInput = z.infer<typeof updateBlogPostSchema>

// ─── Newsletter ────────────────────────────────────────────────────────────

export const newsletterSchema = z.object({
  email: z.string().email('Invalid email').max(254).trim().toLowerCase(),
})

export type NewsletterInput = z.infer<typeof newsletterSchema>
