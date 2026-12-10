// Line icons for the six process steps, drawn for this site.
const paths: string[][] = [
  // cutting: a sheet and the cutting wheel's line
  ['M4 6h24v20H4z', 'M4 19L28 11', 'M22 6l-2 4'],
  // edging: a corner being rounded
  ['M6 26V12a6 6 0 016-6h14', 'M10 26V14a4 4 0 014-4h12', 'M6 26h4'],
  // drilling: a panel with a hole and a notch
  ['M4 6h24v20H4z', 'M16 16m-4 0a4 4 0 108 0a4 4 0 10-8 0', 'M22 26v-4h6'],
  // washing: water drops over a pane
  ['M4 20h24v6H4z', 'M10 4c2 3 3 5 3 6.5a3 3 0 01-6 0C7 9 8 7 10 4z', 'M22 6c2 3 3 5 3 6.5a3 3 0 01-6 0C19 11 20 9 22 6z'],
  // toughening: heat rising from a pane
  ['M4 22h24v4H4z', 'M10 18c-2-3 2-5 0-8s2-5 0-7', 'M16 18c-2-3 2-5 0-8s2-5 0-7', 'M22 18c-2-3 2-5 0-8s2-5 0-7'],
  // inspection and dispatch: a crate with a tick
  ['M4 10h24v16H4z', 'M4 10l4-5h16l4 5', 'M11 18l4 4 7-8'],
]

export function ProcessIcon({ step }: { step: number }) {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[step].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  )
}
