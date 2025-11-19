'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import {
  loginSchema,
  signupSchema,
  resetPasswordSchema,
  type LoginInput,
  type SignupInput,
  type ResetPasswordInput,
} from '@/lib/validations/auth'

export async function login(formData: LoginInput) {
  const validatedFields = loginSchema.safeParse(formData)

  if (!validatedFields.success) {
    return {
      error: validatedFields.error.flatten().fieldErrors,
    }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({
    email: validatedFields.data.email,
    password: validatedFields.data.password,
  })

  if (error) {
    return {
      error: { _form: ['メールアドレスまたはパスワードが正しくありません'] },
    }
  }

  redirect('/dashboard')
}

export async function signup(formData: SignupInput) {
  const validatedFields = signupSchema.safeParse(formData)

  if (!validatedFields.success) {
    return {
      error: validatedFields.error.flatten().fieldErrors,
    }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.signUp({
    email: validatedFields.data.email,
    password: validatedFields.data.password,
  })

  if (error) {
    return {
      error: { _form: [error.message] },
    }
  }

  redirect('/dashboard')
}

export async function resetPassword(formData: ResetPasswordInput) {
  const validatedFields = resetPasswordSchema.safeParse(formData)

  if (!validatedFields.success) {
    return {
      error: validatedFields.error.flatten().fieldErrors,
    }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.resetPasswordForEmail(
    validatedFields.data.email,
    {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/reset-password/confirm`,
    }
  )

  if (error) {
    return {
      error: { _form: [error.message] },
    }
  }

  return {
    success: 'パスワードリセットメールを送信しました',
  }
}

export async function signout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}
