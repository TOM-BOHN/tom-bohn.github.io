import { getPrTitles } from '@/lib/releases'

// Static export: rendered once at build time into out/releases/pull-requests.json (PR_TITLES_PATH).
export const dynamic = 'force-static'

export function GET() {
  return Response.json(getPrTitles())
}
