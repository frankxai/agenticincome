'use client'

import { useSyncExternalStore } from 'react'

function subscribeToFragment(refresh: () => void) {
  window.addEventListener('hashchange', refresh)
  return () => window.removeEventListener('hashchange', refresh)
}

export function useLocationFragment() {
  return useSyncExternalStore(subscribeToFragment, () => window.location.hash, () => '')
}
