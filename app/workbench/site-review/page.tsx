import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteReview } from '@/components/SiteReview'
import { baseOpenGraph } from '@/lib/open-graph'
import { reviewMode } from '@/lib/site-review/gate'
import { example } from '@/lib/site-review/example'
import '../offer-brief/offer-brief.css'
import './site-review.css'

const path = '/workbench/site-review'
const title = 'Free website review: what to fix first'
const description = 'Enter your website and get the three fixes that matter most, with screenshots. The review opens your site on a phone and a computer, presses the buttons and tries the forms. Free, no email.'

export const metadata: Metadata = {
  title, description, alternates: { canonical: path },
  openGraph: { ...baseOpenGraph, title, description, url: path },
}

export default function SiteReviewPage() {
  const mode = reviewMode().kind
  return <div className="ob-workspace sr-workspace">
    <nav aria-label="Breadcrumb" className="ob-breadcrumb"><Link href="/workbench">Workbench</Link><span aria-hidden="true">/</span><span aria-current="page">Website review</span></nav>
    <header className="ob-header">
      <h1>What should you fix first on your website?</h1>
      <p>We open your site on a phone and a computer, press the buttons, try the forms and read the pages the way a customer would. You get the three fixes that matter most, with pictures. Free, no email.</p>
    </header>
    <SiteReview open={mode === 'front' || mode === 'here'} example={example} />
    <section className="sr-about">
      <h2>What it can and cannot tell you</h2>
      <p>It finds things that turn customers away: a form that refuses a normal phone number, a price that differs between two pages, a window whose button cannot be reached on a phone, a fact people need and cannot find.</p>
      <p>It does not log in, buy anything or see what happens after a form is sent. It opens three pages, so a problem further in can be missed. Part of the list is an AI&apos;s judgement, and each item says so. Look at the picture before you change anything.</p>
      <p>We tested it in December 2026 on seven small sites made for the purpose, with 18 problems planted by someone who did not build it. Over two runs it found three in four of them, and about one statement in twelve was wrong. We have fixed the causes we found. Expect it to miss things and to be wrong now and then.</p>
    </section>
  </div>
}
