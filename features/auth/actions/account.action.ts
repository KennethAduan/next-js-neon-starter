"use server"

import { ActionError, authActionClient } from "@/lib/safe.action"
import {
  UserChangePasswordSchema,
  UserProfileUpdateSchema,
} from "@/features/users/schema/user.schema"
import { eq } from "drizzle-orm"
import { db } from "@/lib/db"
import { user as userTable } from "@/lib/db/schema"
import { createUserSearchFields } from "@/lib/search/create-user-search-fields"
import { auth } from "@/features/auth/server/auth"
import { headers } from "next/headers"
import { getAuthErrorMessage } from "@/features/auth/utils/get-auth-error-message"
import { extractObjectKey } from "@/lib/storage/object-path"
import { mapUserToClient } from "@/features/users/server/map-user"

const ACTION_NAME = {
  GET_ACCOUNT_PROFILE: "getAccountProfile",
  UPDATE_ACCOUNT_PROFILE: "updateAccountProfile",
  CHANGE_PASSWORD: "changePassword",
} as const

export const getAccountProfileAction = authActionClient
  .metadata({ actionName: ACTION_NAME.GET_ACCOUNT_PROFILE })
  .action(async ({ ctx }) => {
    if (!ctx.session?.user.id) {
      throw new ActionError("Unauthorized")
    }
    const uid = ctx.session.user.id
    const user = await db.query.user.findFirst({
      where: eq(userTable.id, uid),
    })

    if (!user) {
      return { success: false as const, message: "User not found" }
    }

    return { success: true as const, user: await mapUserToClient(user) }
  })

async function persistAccountProfileUpdate(
  uid: string,
  parsedInput: {
    firstName: string
    lastName: string
    phoneNumber: string
    photoURL: string | null
  }
) {
  const { firstName, lastName, phoneNumber, photoURL } = parsedInput
  const existing = await db.query.user.findFirst({
    where: eq(userTable.id, uid),
  })
  if (!existing) {
    return { success: false as const, message: "User not found" }
  }

  const search = createUserSearchFields({
    firstName,
    lastName,
    email: existing.email,
  })

  const [updated] = await db
    .update(userTable)
    .set({
      firstName,
      lastName,
      phoneNumber,
      image: extractObjectKey(photoURL),
      name: `${firstName} ${lastName}`.trim(),
      ...search,
    })
    .where(eq(userTable.id, uid))
    .returning()

  if (!updated) {
    return { success: false as const, message: "User not found" }
  }

  return {
    success: true as const,
    user: await mapUserToClient(updated),
    message: "Profile updated",
  }
}

export const updateAccountProfileAction = authActionClient
  .metadata({ actionName: ACTION_NAME.UPDATE_ACCOUNT_PROFILE })
  .inputSchema(UserProfileUpdateSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.session?.user.id) {
      throw new ActionError("Unauthorized")
    }
    return persistAccountProfileUpdate(ctx.session.user.id, parsedInput)
  })

export const changePasswordAction = authActionClient
  .metadata({ actionName: ACTION_NAME.CHANGE_PASSWORD })
  .inputSchema(UserChangePasswordSchema)
  .action(async ({ parsedInput }) => {
    try {
      await auth.api.changePassword({
        body: {
          currentPassword: parsedInput.currentPassword,
          newPassword: parsedInput.newPassword,
          revokeOtherSessions: true,
        },
        headers: await headers(),
      })

      await auth.api.signOut({
        headers: await headers(),
      })

      return {
        success: true as const,
        message: "Password updated. Please log in with your new password.",
      }
    } catch (error) {
      return {
        success: false as const,
        message: getAuthErrorMessage(error),
      }
    }
  })
