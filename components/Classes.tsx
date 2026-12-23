'use client'
import { useEffect, useState } from 'react'
import { KIND_INFO, KINDS } from '@/lib/items'
import { addTeam, importTeam, play, removeTeam, useMemory } from '@/lib/store'
import { fromCode, toCode, total, type Team } from '@/lib/teams'
import { colorOf } from '@/lib/town'
import Icon from './Icon'
import TopBar from './TopBar'

export default function Classes() {
  const { teams, playing, colors } = useMemory()
  const [name, setName] = useState('')
  const [incoming, setIncoming] = useState<Team | null>(null)
  const [asking, setAsking] = useState('')
  const [said, setSaid] = useState('')

  useEffect(() => {
    const read = () => {
      const code = /^#team=(.+)$/.exec(window.location.hash)?.[1]
      setIncoming(code ? fromCode(code) : null)
      if (code && !fromCode(code)) setSaid('This link is damaged. Ask for it again.')
    }
    read()
    window.addEventListener('hashchange', read)
    return () => window.removeEventListener('hashchange', read)
  }, [])

  const ranked = [...teams].sort((a, b) => total(b) - total(a))
  const most = Math.max(1, ...teams.map(total))
  const used = KINDS.filter((k) => teams.some((t) => t.counts[k]))
  const close = () => {
    setIncoming(null)
    window.history.replaceState(null, '', '/class')
  }
  const share = async (team: Team) => {
    const url = `${window.location.origin}/class#team=${toCode(team)}`
    try {
      if (navigator.share) await navigator.share({ title: `${team.name}: ${total(team)} items sorted`, url })
      else {
        await navigator.clipboard.writeText(url)
        setSaid(`Link copied. Open it on the other device to add ${team.name} there.`)
      }
    } catch {} // the person closed the share window
  }

  return (
    <>
      <TopBar />
      <main className="wrap page">
        <div className="split head"><h1>Class challenge</h1><p>Make a team, sort together for a week, and see how much each bin got. No accounts and no pupils’ names.</p></div>
        {incoming && (
          <div className="tile dark"><p><strong>{incoming.name}, {total(incoming)} items</strong><br />{teams.some((t) => t.id === incoming.id) ? 'Its newer score replaces the one on this device.' : 'Add this team to the scoreboard on this device?'}</p><span className="row push"><button className="btn btn-white" onClick={() => (importTeam(incoming), close())}>{teams.some((t) => t.id === incoming.id) ? 'Update it' : 'Add it'}</button><button className="btn btn-line" onClick={close}>No</button></span></div>
        )}
        <section className="card stack">
          <h2>{teams.length ? 'Scoreboard' : 'Start with one team'}</h2>
          {ranked.map((t) => (
            <div key={t.id} className="team">
              <div className="row"><strong className="name">{t.name}</strong><strong>{total(t)}</strong>{playing === t.id && <span className="tag">Sorting now</span>}</div>
              <div className="stackbar" role="img" aria-label={`${t.name}: ${KINDS.filter((k) => t.counts[k]).map((k) => `${KIND_INFO[k].name} ${t.counts[k]}`).join(', ') || 'nothing yet'}`}>
                {KINDS.filter((k) => t.counts[k]).map((k) => <span key={k} style={{ width: `${((t.counts[k] ?? 0) / most) * 100}%`, background: colorOf(k, colors) }} />)}
              </div>
              <div className="row">
                <button className="chip" aria-pressed={playing === t.id} onClick={() => play(playing === t.id ? '' : t.id)}>{playing === t.id ? 'Stop counting' : 'Count for this team'}</button>
                <button className="chip" onClick={() => share(t)}><Icon name="link" /> Send the score</button>
                <button className="chip" onBlur={() => setAsking('')} onClick={() => (asking === t.id ? removeTeam(t.id) : setAsking(t.id))} aria-label={asking === t.id ? undefined : `Delete ${t.name}`}>{asking === t.id ? 'Delete for good' : <Icon name="trash" />}</button>
              </div>
            </div>
          ))}
          {used.length > 0 && <ul className="row">{used.map((k) => <li key={k} className="row"><span className="dot small" style={{ background: colorOf(k, colors) }} />{KIND_INFO[k].name}</li>)}</ul>}
          {said && <p role="status">{said}</p>}
          <form className="row nowrap" onSubmit={(e) => (e.preventDefault(), name.trim() && (addTeam(name), setName('')))}>
            <input className="input" value={name} maxLength={30} onChange={(e) => setName(e.target.value)} placeholder="Class 5A" aria-label="Name of the team" />
            <button className="btn"><Icon name="plus" /> Add a team</button>
          </form>
        </section>
        <section className="cards">
          <article className="card"><h2>1. Choose a team</h2><p className="soft">Press &quot;Count for this team&quot;. Its name appears at the top of every page.</p></article>
          <article className="card"><h2>2. Sort real things</h2><p className="soft">Each item you photograph or type gives the team one point in its bin. The game does not count.</p></article>
          <article className="card"><h2>3. Bring scores together</h2><p className="soft">Scores stay on this device. Send a team’s link to the teacher’s device, and it joins the board there.</p></article>
        </section>
      </main>
    </>
  )
}
