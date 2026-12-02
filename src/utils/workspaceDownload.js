import { createZipBlob, generateWorkspaceReadme } from './zipBuilder'

export function downloadWorkspaceZip(example) {
  const files = example?.workspaceFiles
  if (!files?.length) return

  const entryFile = files.find(file => file.role === 'entry') ?? files[0]
  const readme = generateWorkspaceReadme({
    name: example.name,
    description: example.description,
    entryPath: entryFile?.path,
    files,
    externalDependencies: example.externalDependencies,
  })

  const archiveFiles = [
    ...files.map(file => ({ path: file.path, content: file.sourceCode })),
    { path: 'README.md', content: readme },
  ]

  const blob = createZipBlob(archiveFiles)
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${example.id}.zip`
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
