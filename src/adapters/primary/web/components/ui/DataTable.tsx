import type { ReactNode } from 'react'

interface Props {
  columns: string[]
  rows: ReactNode[][]
  legend: string
}

/** Alternative accessible aux graphiques : tableau de données repliable. */
export function DataTable({ columns, rows, legend }: Props) {
  return (
    <details className="mt-3 text-xs sm:text-sm">
      <summary className="cursor-pointer font-semibold text-brand underline-offset-2 hover:underline">
        Afficher les chiffres du graphique
      </summary>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <caption className="sr-only">{legend}</caption>
          <thead>
            <tr className="border-b border-line">
              {columns.map((c) => (
                <th key={c} scope="col" className="px-2 py-1.5 font-semibold whitespace-nowrap">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((l, i) => (
              <tr key={i} className="border-b border-line/60">
                {l.map((c, j) =>
                  j === 0 ? (
                    <th key={j} scope="row" className="px-2 py-1 font-medium whitespace-nowrap">
                      {c}
                    </th>
                  ) : (
                    <td key={j} className="nombre px-2 py-1 whitespace-nowrap">
                      {c}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  )
}
