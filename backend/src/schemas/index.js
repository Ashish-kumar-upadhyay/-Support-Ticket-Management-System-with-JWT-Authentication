const { z } = require("zod");

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid resource id");
const registerSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
    password: z.string().min(8).max(72),
  }),
});
const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
    password: z.string().min(8).max(72),
  }),
});
const createTicketSchema = z.object({
  body: z.object({
    title: z.string().trim().min(3).max(120),
    description: z.string().trim().min(10).max(5000),
    category: z.enum(["technical", "billing", "account", "general"]),
    priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
  }),
});
const updateTicketSchema = z.object({
  body: z
    .object({
      title: z.string().trim().min(3).max(120).optional(),
      description: z.string().trim().min(10).max(5000).optional(),
      category: z.enum(["technical", "billing", "account", "general"]).optional(),
      priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
    })
    .refine((value) => Object.keys(value).length > 0, "Provide at least one field"),
  params: z.object({ id: objectId }),
});
const idSchema = z.object({ params: z.object({ id: objectId }) });
const commentSchema = z.object({
  body: z.object({ body: z.string().trim().min(1).max(2000) }),
  params: z.object({ id: objectId }),
});
const adminUpdateSchema = z.object({
  body: z
    .object({
      status: z.enum(["open", "in_progress", "resolved", "closed"]).optional(),
      priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
    })
    .refine((value) => Object.keys(value).length > 0, "Provide status or priority"),
  params: z.object({ id: objectId }),
});
const listSchema = z.object({
  query: z.object({
    status: z.enum(["open", "in_progress", "resolved", "closed"]).optional(),
    priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
    search: z.string().trim().max(100).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
  }),
});

module.exports = {
  registerSchema,
  loginSchema,
  createTicketSchema,
  updateTicketSchema,
  idSchema,
  commentSchema,
  adminUpdateSchema,
  listSchema,
};
