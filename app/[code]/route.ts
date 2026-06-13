import { NextResponse } from 'next/server';
import { findByCode, incrementClicks } from '@/lib/links';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ code: string }> }
): Promise<NextResponse> {
  const { code } = await params;
  const url = findByCode(code);

  if (!url) {
    return new NextResponse('Not found', { status: 404 });
  }

  incrementClicks(code);
  return NextResponse.redirect(url, { status: 301 });
}
