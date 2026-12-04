"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { COUNTRIES, type CountryCode } from "@/config/countries";
import { createClient } from "@/lib/supabase/server";

export type AuthActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string; retryAfterSeconds?: number };

const RESET_COOLDOWN_MS = 60_000;
const RESET_WINDOW_MS = 15 * 60_000;
const RESET_MAX_PER_WINDOW = 5;

type RateEntry = { lastSentAt: number; attempts: number[] };
const globalForRate = globalThis as unknown as {
  __faktoroResetRateLimit?: Map<string, RateEntry>;
};
const resetRateMap =
  globalForRate.__faktoroResetRateLimit ?? new Map<string, RateEntry>();
globalForRate.__faktoroResetRateLimit = resetRateMap;

export async function signInAction(input: {
  email: string;
  password: string;
}): Promise<AuthActionResult<{ redirectTo: string }>> {
  const email = input.email.trim().toLowerCase();
  const password = input.password;
  if (!email || !password) {
    return {
      ok: false,
      error: "Veuillez saisir votre e-mail et votre mot de passe.",
    };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      const msg = (error?.message ?? "").toLowerCase();
      if (msg.includes("invalid login")) {
        return { ok: false, error: "Adresse e-mail ou mot de passe incorrect." };
      }
      if (msg.includes("email not confirmed")) {
        return {
          ok: false,
          error:
            "Veuillez confirmer votre adresse e-mail via le lien reçu avant de vous connecter.",
        };
      }
      return {
        ok: false,
        error: error?.message ?? "Impossible de vous connecter pour le moment.",
      };
    }

    const { data: membership } = await supabase
      .from("memberships")
      .select("org_id")
      .eq("user_id", data.user.id)
      .limit(1)
      .maybeSingle();

    return {
      ok: true,
      data: {
        redirectTo: membership?.org_id ? "/tableau-de-bord" : "/bienvenue",
      },
    };
  } catch {
    return {
      ok: false,
      error:
        "Erreur de connexion au serveur d'authentification. Vérifiez votre accès Internet et réessayez.",
    };
  }
}

export async function signUpAction(input: {
  fullName: string;
  email: string;
  password: string;
}): Promise<AuthActionResult<{ needsEmailConfirmation: boolean }>> {
  const fullName = input.fullName.trim();
  const email = input.email.trim().toLowerCase();
  const password = input.password;

  if (fullName.length < 2) {
    return { ok: false, error: "Veuillez renseigner votre nom complet." };
  }
  if (!email.includes("@")) {
    return { ok: false, error: "Adresse e-mail invalide." };
  }
  if (password.length < 6) {
    return {
      ok: false,
      error: "Le mot de passe doit contenir au moins 6 caractères.",
    };
  }

  try {
    const supabase = await createClient();
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: `${siteUrl}/auth/callback?next=/bienvenue`,
      },
    });

    if (error) {
      return { ok: false, error: error.message };
    }

    return {
      ok: true,
      data: { needsEmailConfirmation: !data.session },
    };
  } catch {
    return {
      ok: false,
      error:
        "Impossible de joindre le serveur d'inscription. Vérifiez votre connexion et réessayez.",
    };
  }
}

export async function signOutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/connexion");
}

export async function createOrganizationAction(input: {
  name: string;
  countryCode: CountryCode;
  email: string;
  phone: string;
  city: string;
  address: string;
  signatureName: string;
}): Promise<AuthActionResult<{ orgId: string }>> {
  const name = input.name.trim();
  if (name.length < 2) {
    return { ok: false, error: "Le nom de l'entreprise est obligatoire." };
  }

  const country = COUNTRIES[input.countryCode] ?? COUNTRIES.BJ;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Session expirée. Veuillez vous reconnecter." };
  }

  const { data, error } = await supabase.rpc("create_organization", {
    p_name: name,
    p_country_code: country.code,
    p_timezone: country.timezone,
    p_currency: country.currency,
    p_default_tax_rate: country.defaultTaxRate,
    p_email: input.email.trim() || user.email || "",
    p_phone: input.phone.trim(),
    p_city: input.city.trim(),
    p_address: input.address.trim(),
    p_signature_name: input.signatureName.trim(),
  });

  if (error || !data) {
    return {
      ok: false,
      error: error?.message ?? "Impossible de créer votre entreprise.",
    };
  }

  revalidatePath("/", "layout");
  return { ok: true, data: { orgId: data } };
}

export async function updateProfileAction(input: {
  fullName: string;
  phone: string;
}): Promise<AuthActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { ok: false, error: "Session expirée." };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: input.fullName.trim(),
      phone: input.phone.trim(),
    })
    .eq("id", user.id);

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/", "layout");
  revalidatePath("/parametres/compte");
  return { ok: true, data: undefined };
}

export async function requestPasswordResetAction(input: {
  email: string;
}): Promise<AuthActionResult<{ retryAfterSeconds: number }>> {
  const email = input.email.trim().toLowerCase();
  if (!email || !email.includes("@")) {
    return { ok: false, error: "Veuillez saisir une adresse e-mail valide." };
  }

  const now = Date.now();
  const entry = resetRateMap.get(email) ?? { lastSentAt: 0, attempts: [] };
  const recentAttempts = entry.attempts.filter((ts) => now - ts < RESET_WINDOW_MS);

  const elapsedSinceLast = now - entry.lastSentAt;
  if (entry.lastSentAt > 0 && elapsedSinceLast < RESET_COOLDOWN_MS) {
    const remaining = Math.ceil((RESET_COOLDOWN_MS - elapsedSinceLast) / 1000);
    return {
      ok: false,
      error: `Veuillez patienter ${remaining} seconde${remaining > 1 ? "s" : ""} avant de renvoyer un e-mail.`,
      retryAfterSeconds: remaining,
    };
  }

  if (recentAttempts.length >= RESET_MAX_PER_WINDOW) {
    const oldest = recentAttempts[0];
    const remaining = Math.max(
      60,
      Math.ceil((RESET_WINDOW_MS - (now - oldest)) / 1000)
    );
    return {
      ok: false,
      error:
        "Trop de demandes de réinitialisation pour cette adresse. Réessayez dans quelques minutes.",
      retryAfterSeconds: remaining,
    };
  }

  const supabase = await createClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl}/auth/callback?next=/reinitialiser`,
  });

  if (error) {
    const msg = error.message.toLowerCase();
    if (msg.includes("rate limit") || msg.includes("too many") || error.status === 429) {
      resetRateMap.set(email, {
        lastSentAt: now,
        attempts: [...recentAttempts, now],
      });
      return {
        ok: false,
        error:
          "Limite d'envoi atteinte. Veuillez patienter 60 secondes avant de réessayer.",
        retryAfterSeconds: 60,
      };
    }
    return { ok: false, error: error.message };
  }

  resetRateMap.set(email, {
    lastSentAt: now,
    attempts: [...recentAttempts, now],
  });

  return { ok: true, data: { retryAfterSeconds: 60 } };
}

export async function updatePasswordAction(input: {
  password: string;
}): Promise<AuthActionResult> {
  if (input.password.length < 6) {
    return {
      ok: false,
      error: "Le nouveau mot de passe doit contenir au moins 6 caractères.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    password: input.password,
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/", "layout");
  return { ok: true, data: undefined };
}
