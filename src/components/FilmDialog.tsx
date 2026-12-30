import { useLayoutEffect, useRef } from 'react';
import { Icon } from '../icons';

const FILM = 'https://player.cloudinary.com/embed/?cloud_name=clam8q03&public_id=5five-Film1-MissingRecord-16x9-v3&player[autoplay]=true';

/**
 * The film behind "See how it works", over the whole page. Shown only while open, so the video loads on the
 * click and stops on close. Closes with the X, Escape or a click beside the film; the browser returns focus.
 */
export function FilmDialog({ onClose }: { onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  // layout effect: it closes before the element is removed, which is what lets the browser return focus
  useLayoutEffect(() => {
    const d = box.current!;
    d.showModal();
    return () => d.close();
  }, []);

  return (
    <dialog className="film" ref={box} aria-label="How 5five works" onCancel={onClose} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="filmv">
        <span className="filml">Loading the film…</span>
        <iframe src={FILM} title="How 5five works, video" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowFullScreen />
      </div>
      <button type="button" className="filmx" aria-label="Close video" onClick={onClose}>
        <Icon k="close" size={20} />
      </button>
    </dialog>
  );
}
