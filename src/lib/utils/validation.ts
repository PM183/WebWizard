import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export const registerSchema = z.object({
  username: z.string()
    .min(2, 'Username must be at least 2 characters')
    .max(50, 'Username must be less than 50 characters')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Username can only contain letters, numbers, hyphens, and underscores'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string()
    .min(6, 'Password must be at least 6 characters')
    .max(100, 'Password must be less than 100 characters'),
  confirmPassword: z.string(),
  role: z.enum(['admin', 'student'], {
    errorMap: () => ({ message: 'Please select a valid role' }),
  }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
})

export const createPollSchema = z.object({
  title: z.string()
    .min(1, 'Title is required')
    .max(200, 'Title must be less than 200 characters'),
  description: z.string()
    .max(1000, 'Description must be less than 1000 characters')
    .optional(),
  options: z.array(
    z.object({
      option_text: z.string()
        .min(1, 'Option text is required')
        .max(100, 'Option text must be less than 100 characters'),
      color: z.string()
        .regex(/^#[0-9A-F]{6}$/i, 'Please enter a valid hex color'),
    })
  ).min(2, 'At least 2 options are required')
   .max(10, 'Maximum 10 options allowed'),
  expires_at: z.string().optional(),
  is_anonymous: z.boolean().default(false),
  allow_multiple_votes: z.boolean().default(false),
})

export const updatePollSchema = createPollSchema.extend({
  status: z.enum(['draft', 'active', 'closed']).optional(),
}).partial()

export const voteSchema = z.object({
  poll_id: z.string().uuid('Invalid poll ID'),
  option_ids: z.array(z.string().uuid('Invalid option ID'))
    .min(1, 'At least one option must be selected'),
})

export const profileUpdateSchema = z.object({
  username: z.string()
    .min(2, 'Username must be at least 2 characters')
    .max(50, 'Username must be less than 50 characters')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Username can only contain letters, numbers, hyphens, and underscores')
    .optional(),
  role: z.enum(['admin', 'student']).optional(),
})

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string()
    .min(6, 'Password must be at least 6 characters')
    .max(100, 'Password must be less than 100 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
})

export type LoginForm = z.infer<typeof loginSchema>
export type RegisterForm = z.infer<typeof registerSchema>
export type CreatePollForm = z.infer<typeof createPollSchema>
export type UpdatePollForm = z.infer<typeof updatePollSchema>
export type VoteForm = z.infer<typeof voteSchema>
export type ProfileUpdateForm = z.infer<typeof profileUpdateSchema>
export type PasswordChangeForm = z.infer<typeof passwordChangeSchema>