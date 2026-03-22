interface VideoPlayerProps {
  url: string
}

export function VideoPlayer({ url }: VideoPlayerProps) {
  return (
    <video
      src={url}
      controls
      loop
      className="w-full rounded-lg mt-3 max-h-64 bg-black"
      style={{ aspectRatio: '16/9' }}
    />
  )
}
