import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaCorner,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@oncesaid/ui"

const releases = Array.from({ length: 12 }, (_, index) => ({
  version: `v1.${12 - index}.0`,
  date: `Oct ${28 - index}, 2026`,
  downloads: `${18 - index},204`,
  size: "4.3 MB",
  node: "20+",
}))

export default function Demo() {
  return (
    <ScrollArea type="auto">
      <ScrollAreaViewport role="region" aria-label="Releases">
        <ScrollAreaContent>
          <table>
            <thead>
              <tr>
                <th>Version</th>
                <th>Date</th>
                <th>Downloads</th>
                <th>Size</th>
                <th>Node</th>
              </tr>
            </thead>
            <tbody>
              {releases.map((release) => (
                <tr key={release.version}>
                  <td>{release.version}</td>
                  <td>{release.date}</td>
                  <td>{release.downloads}</td>
                  <td>{release.size}</td>
                  <td>{release.node}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollAreaContent>
      </ScrollAreaViewport>
      <ScrollAreaScrollbar>
        <ScrollAreaThumb />
      </ScrollAreaScrollbar>
      <ScrollAreaScrollbar orientation="horizontal">
        <ScrollAreaThumb />
      </ScrollAreaScrollbar>
      <ScrollAreaCorner />
    </ScrollArea>
  )
}
