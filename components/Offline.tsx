'use client'
import { useEffect } from 'react'

export default function Offline() {
  useEffect(() => {
    if (process.env.NODE_ENV === 'production') navigator.serviceWorker?.register('/sw.js').catch(() => {})
  }, [])
  return null
}
