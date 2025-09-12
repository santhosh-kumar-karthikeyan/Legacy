// src/components/PosterCarousel.jsx
import React, { useEffect, useRef, useState } from "react";
import poster1 from "../assets/poster1.png";
import poster2 from "../assets/poster2.png";
import { X } from "lucide-react";

export default function PosterCarousel({
  className = "",
  images = [
    { src: poster1, alt: "Event Poster 1" },
    { src: poster2, alt: "Event Poster 2" },
  ],
}) {
  const [openSrc, setOpenSrc] = useState(null);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!openSrc) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onEsc = (e) => e.key === "Escape" && setOpenSrc(null);
    window.addEventListener("keydown", onEsc);
    setTimeout(() => closeBtnRef.current?.focus(), 0);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onEsc);
    };
  }, [openSrc]);

  return (
    <>
      {/* FLOW LAYOUT: no absolute elements so it doesn't overlap anything */}
      <section
        className={[
          "relative z-0 w-full max-w-6xl mx-auto",
          "py-8 sm:py-10 md:py-12", // vertical breathing space
          "px-4",
          className,
        ].join(" ")}
      >
        {/* decorative but contained glows */}
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-6 left-6 w-56 h-56 rounded-full bg-cyan-400/10 blur-3xl" />
          <div className="absolute -bottom-8 right-6 w-64 h-64 rounded-full bg-fuchsia-400/10 blur-3xl" />
        </div>

        {/* Posters in flow, responsive, never overlapping */}
        <div className="flex flex-col sm:flex-row items-end justify-center gap-6 sm:gap-8">
          {images[0] && (
            <PosterCard
              img={images[0]}
              tilt="-6"
              hoverTilt="-3"
              onOpen={setOpenSrc}
            />
          )}
          {images[1] && (
            <PosterCard
              img={images[1]}
              tilt="5"
              hoverTilt="3"
              onOpen={setOpenSrc}
            />
          )}
        </div>
      </section>

      {/* Lightbox */}
      {openSrc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Poster preview"
          className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => e.target === e.currentTarget && setOpenSrc(null)}
        >
          <div className="relative w-full max-w-5xl">
            <button
              ref={closeBtnRef}
              aria-label="Close"
              onClick={() => setOpenSrc(null)}
              className="absolute -top-10 right-0 inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/10 text-white hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-cyan-400 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative rounded-xl overflow-hidden ring-1 ring-white/10 bg-white/5">
              <img
                src={openSrc}
                alt="Poster enlarged"
                className="block w-full h-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}

      <style>{`
        .paper-card{
          width: clamp(220px, 44vw, 420px);
          /* fixed aspect keeps layout stable & prevents overlap jumps */
          aspect-ratio: 3 / 4;
          background: linear-gradient(180deg, rgba(255,255,255,.92), rgba(255,255,255,.88));
          border: 1px solid rgba(0,0,0,.06);
          border-radius: 14px;
          box-shadow:
            0 12px 30px rgba(0,0,0,.18),
            0 2px 0 rgba(0,0,0,.06) inset;
          padding: 12px; /* white border like printed paper */
          overflow: visible; /* let tape show */
          will-change: transform;
        }
        .dark .paper-card{
          background: linear-gradient(180deg, rgba(35,35,50,.9), rgba(35,35,50,.86));
          border-color: rgba(255,255,255,.06);
        }
      `}</style>
    </>
  );
}

function PosterCard({ img, tilt = "0", hoverTilt = "0", onOpen }) {
  return (
    <figure
      className={`paper-card relative cursor-pointer rotate-[${tilt}deg] hover:rotate-[${hoverTilt}deg] hover:-translate-y-1 transition-transform duration-300`}
      onClick={() => onOpen(img.src)}
      title="Click to enlarge"
    >
      <Tape />
      <img
        src={img.src}
        alt={img.alt}
        className="block w-full h-full object-contain rounded-md"
        draggable={false}
      />
    </figure>
  );
}

function Tape() {
  return (
    <div className="absolute inset-0 pointer-events-none">
      <span className="absolute -top-2 -left-1 w-14 h-4 rotate-[-12deg] bg-yellow-200/80 rounded-[2px] shadow-sm" />
      <span className="absolute -top-2 -right-1 w-12 h-4 rotate-[8deg] bg-yellow-200/70 rounded-[2px] shadow-sm" />
      <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-10 h-3 rotate-[1deg] bg-yellow-200/60 rounded-[2px] shadow-sm" />
    </div>
  );
}
