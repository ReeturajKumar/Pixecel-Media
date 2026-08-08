import { useReelSwiper } from '../../ui';
import { useMediaActions, type MediaItem, type Video, type VideoFile } from '../../react';

interface ReelsViewProps {
  items: MediaItem[];
  loading: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
}

function isVideo(item: MediaItem): item is Video {
  return item.type === 'video';
}

/** Smallest mp4 file available — keeps the demo light on bandwidth. */
function bestFile(video: Video): VideoFile | undefined {
  const mp4s = video.files.filter((f) => f.fileType === 'video/mp4');
  const pool = mp4s.length ? mp4s : video.files;
  return [...pool].sort((a, b) => (a.width ?? 0) - (b.width ?? 0))[0];
}

export function ReelsView({ items, loading, hasMore, onLoadMore }: ReelsViewProps) {
  const videos = items.filter(isVideo);
  const { getContainerProps, getItemProps, activeIndex } = useReelSwiper(videos.length);
  const { trackView } = useMediaActions();

  return (
    <div className="reels" {...getContainerProps()}>
      {videos.map((video, index) => {
        const file = bestFile(video);
        const isActive = index === activeIndex;
        return (
          <div className="reels__item" key={video.id} {...getItemProps(index)}>
            <video
              src={file?.link}
              poster={video.thumbnail}
              muted
              loop
              playsInline
              autoPlay={isActive}
              controls
              onPlay={() => trackView(video)}
            />
            <p className="reels__credit">{video.author}</p>
          </div>
        );
      })}
      {videos.length === 0 && !loading && <p className="media-grid__status">No videos yet.</p>}
      {hasMore && (
        <button type="button" className="reels__more" onClick={onLoadMore} disabled={loading}>
          {loading ? 'Loading…' : 'Load more'}
        </button>
      )}
    </div>
  );
}
