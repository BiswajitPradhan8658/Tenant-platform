const { z } = require("zod");

// User Registration Schema
// Validates: firstName, lastName, email, password, organizationName, referralCode (optional)
const registerSchema = z.object({
  firstName: z
    .string()
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name must not exceed 50 characters")
    .trim(),

  lastName: z
    .string()
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name must not exceed 50 characters")
    .trim(),

  email: z.string().email("Invalid email format").toLowerCase().trim(),

  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),

  organizationName: z
    .string()
    .min(2, "Organization name must be at least 2 characters")
    .max(100, "Organization name must not exceed 100 characters")
    .trim(),

  role: z.enum(["ADMIN", "STAFF", "USER"]).optional().default("ADMIN"),

  referralCode: z.string().optional().nullable(),
});

// User Login Schema
// Validates: email, password
const loginSchema = z.object({
  email: z.string().email("Invalid email format").toLowerCase().trim(),

  password: z.string().min(1, "Password is required"),
});

module.exports = {
  registerSchema,
  loginSchema,
};
