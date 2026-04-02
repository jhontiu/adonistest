import vine from '@vinejs/vine'

export const updateProfileValidator = vine.compile(
  vine.object({
    fullName: vine.string().trim().minLength(2).maxLength(100),
    email: vine.string().email().normalizeEmail(),
    currentPassword: vine.string().optional(),
    password: vine.string().minLength(8).confirmed().optional(),
  })
)
