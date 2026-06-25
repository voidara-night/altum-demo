import type { AuthUserDTO } from "@altum/shared";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../db";
import { env } from "../env";
import { ApiError } from "../lib/http";
import { toAuthUserDTO } from "../lib/mappers";

export async function login(
  email: string,
  password: string,
): Promise<{ token: string; user: AuthUserDTO }> {
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
    include: { dealer: true },
  });
  if (!user) throw new ApiError(401, "Credenciales inválidas");

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) throw new ApiError(401, "Credenciales inválidas");

  const token = jwt.sign(
    { userId: user.id, dealerId: user.dealerId, role: user.role },
    env.JWT_SECRET,
    { expiresIn: "8h" },
  );
  return { token, user: toAuthUserDTO(user) };
}

export async function getMe(userId: string): Promise<AuthUserDTO> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { dealer: true },
  });
  if (!user) throw new ApiError(401, "Usuario no encontrado");
  return toAuthUserDTO(user);
}
