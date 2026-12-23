'use client'
import { useEffect, useRef } from 'react'
import 'leaflet/dist/leaflet.css'
import { showFar, type Place, type Point } from '@/lib/places'

export default function PlaceMap({ me, places, picked, onPick }: { me: Point; places: Place[]; picked: string; onPick: (id: string) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const choose = useRef(onPick)
  useEffect(() => {
    choose.current = onPick
  })
  useEffect(() => {
    let gone = false
    let remove = () => {}
    import('leaflet').then(({ default: L }) => {
      if (gone || !box.current) return
      const map = L.map(box.current, { scrollWheelZoom: false })
      remove = () => map.remove()
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map)
      const icon = (kind: string) => L.divIcon({ className: '', iconSize: [36, 36], iconAnchor: [18, 43], html: `<div class="marker ${kind}"></div>` })
      L.marker(me, { icon: icon('marker-me'), title: 'You' }).addTo(map)
      for (const p of places) L.marker(p, { icon: icon(p.id === picked ? 'marker-on' : ''), title: `${p.name}, ${showFar(p.far)}` }).addTo(map).on('click', () => choose.current(p.id))
      const seen = places.find((p) => p.id === picked)
      if (places.length) map.fitBounds(L.latLngBounds([me, ...(seen ? [seen] : places.slice(0, 5))]), { padding: [60, 60], maxZoom: 16 })
      else map.setView(me, 14)
    })
    return () => {
      gone = true
      remove()
    }
  }, [me, places, picked])
  return <div ref={box} className="map" role="region" aria-label="Map of the drop-off points" />
}
