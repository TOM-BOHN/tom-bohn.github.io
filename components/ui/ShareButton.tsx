'use client'

import { ShareMenu } from '@/components/ui/ShareMenu'

/**
 * Detail-page Share control. Thin wrapper around the shared Share menu
 * (`variant="button"`) so blog posts and project pages keep one import.
 */
export function ShareButton({ title }: { title: string }) {
  return <ShareMenu title={title} variant="button" />
}
