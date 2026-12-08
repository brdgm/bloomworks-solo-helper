/**
 * Downloads JSON as a local file without sending it to a server.
 */
export default function downloadJson(data: unknown, filename: string) : void {
  const blob = new Blob([JSON.stringify(data, undefined, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  try {
    link.click()
  }
  finally {
    link.remove()
    // Let the browser start reading the download before releasing the object URL.
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
}
