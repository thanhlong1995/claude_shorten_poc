import { NextResponse } from 'next/server';
import { createLink } from '@/lib/links';

export async function POST(request: Request): Promise<NextResponse> {
  const body = await request.json().catch(() => null);
  const url: unknown = body?.url;

  if (!url || typeof url !== 'string') {
    return NextResponse.json(
      { error: "That doesn't look like a valid URL." },
      { status: 400 }
    );
  }

  try {
    new URL(url);
  } catch {
    return NextResponse.json(
      { error: "That doesn't look like a valid URL." },
      { status: 400 }
    );
  }

  const code = createLink(url);
  const host = request.headers.get('host') ?? 'localhost:3000';
  const protocol = host.startsWith('localhost') ? 'http' : 'https';

  return NextResponse.json({ shortUrl: `${protocol}://${host}/${code}` });
}
