import { cookies } from 'next/headers';
import { verifyToken } from './auth';
import { db } from './db';

export async function getUserFromRequest() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;

    if (!token) return null;

    const decoded = verifyToken(token);
    if (!decoded) return null;

    const user = await db.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
        avatar: true,
      },
    });

    return user;
  } catch {
    return null;
  }
}

export async function requireAdmin() {
  const user = await getUserFromRequest();
  if (!user || user.role !== 'admin') return null;
  return user;
}
