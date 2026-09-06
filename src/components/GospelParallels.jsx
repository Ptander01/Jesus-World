import { useMemo } from 'react'
import { useInView } from '../hooks/useViz.js'
import { parables, PARALLEL_GOSPELS, GOSPEL_LABEL } from '../data/gospel-parallels.js'
import '../styles/visuals.css'

// Gospel Parallels — a synopsis matrix (parable × the four Gospels). The one
// reference the analytical charts don't give: where each episode actually sits.
// It makes the Context pane's "horizontal reading" concrete, and the shared
// Gospel Lens drives it — pick a Gospel and its column lights while the others
// dim, so what each writer keeps and drops reads at a glance (John, tellingly,
// carries no parables at all).
//
// The lit set per lens: All → every column; Synoptics → Matthew/Mark/Luke;
// a single Gospel → only that column.
const litSet = (lens) => {
  if (lens === 'Synoptics') return new Set(['matthew', 'mark', 'luke'])
  if (['Matthew', 'Mark', 'Luke', 'John'].includes(lens)) return new Set([lens.toLowerCase()])
  return new Set(PARALLEL_GOSPELS) // All
}

export default function GospelParallels({ lens = 'All' }) {
  const [ref, inView] = useInView()
  const lit = useMemo(() => litSet(lens), [lens])

  // A few honest derived counts — the point of the table, stated as numbers.
  const stats = useMemo(() => {
    const has = (p, g) => Boolean(p[g])
    const onlyLuke = parables.filter((p) => has(p, 'luke') && !has(p, 'matthew') && !has(p, 'mark') && !has(p, 'john')).length
    const allSynoptics = parables.filter((p) => has(p, 'matthew') && has(p, 'mark') && has(p, 'luke')).length
    const inJohn = parables.filter((p) => has(p, 'john')).length
    return { total: parables.length, onlyLuke, allSynoptics, inJohn }
  }, [])

  return (
    <div className={`jw-viz${inView ? ' in' : ''}`} ref={ref}>
      <div className="jw-card">
        <div className="jw-h">Where the Parables Sit</div>
        <div className="jw-cap">
          The same parable, tracked across the four Gospels — the horizontal reading the{' '}
          <a className="jw-inline-link" href="#/context/parallel-accounts">Parallel Accounts</a> study
          describes. Set the Gospel Lens above to light one witness and watch the gaps appear.
        </div>

        <div className="jw-par-stats">
          <span><b>{stats.total}</b> parables</span>
          <span><b>{stats.onlyLuke}</b> only in Luke</span>
          <span><b>{stats.allSynoptics}</b> in all three Synoptics</span>
          <span><b>{stats.inJohn}</b> in John</span>
        </div>

        <div className="jw-scrollx">
          <table className="jw-par">
            <thead>
              <tr>
                <th className="jw-par-name" scope="col">Parable</th>
                {PARALLEL_GOSPELS.map((g) => (
                  <th
                    key={g}
                    scope="col"
                    className={`jw-par-col${lit.has(g) ? '' : ' jw-par-col--dim'}`}
                  >
                    {GOSPEL_LABEL[g]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {parables.map((p) => (
                <tr key={p.name}>
                  <th className="jw-par-name" scope="row">{p.name}</th>
                  {PARALLEL_GOSPELS.map((g) => {
                    const on = lit.has(g)
                    const cls = `jw-par-cell${on ? '' : ' jw-par-cell--dim'}${p[g] ? ' jw-par-cell--has' : ''}`
                    return (
                      <td key={g} className={cls}>
                        {p[g] ? p[g] : <span className="jw-par-empty" aria-hidden="true">·</span>}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="jw-par-note">
          Chapter:verse within each Gospel. Compiled from standard Gospel harmonies.
        </p>
      </div>
    </div>
  )
}
