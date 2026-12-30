import { TrackedLink } from '@/components/TrackedLink'
import type { Offer } from '@/lib/offers'

/** Direct download of a free kit. products/free-kits.json records what is in each zip. */
export function KitDownload({ offer, source, className }: { offer: Offer; source: string; className: string }) {
  return (
    <TrackedLink href={offer.deliveryPath} download className={className}
      event="owned_offer_clicked" payload={{ source, tool: offer.slug, state: 'download' }}>
      {offer.cta}
    </TrackedLink>
  )
}
