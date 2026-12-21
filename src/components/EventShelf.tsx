import { useEffect, useId, useRef, useState, type ReactElement } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useText } from "../i18n/useText";

export function EventShelf({
  title,
  seeAll,
  children,
}: {
  title: string;
  seeAll: () => void;
  children: ReactElement[];
}) {
  const { t, lang } = useText();
  const id = useId();
  const track = useRef<HTMLDivElement>(null);
  const [previous, setPrevious] = useState(false);
  const [next, setNext] = useState(false);

  useEffect(() => {
    const row = track.current!;
    function update() {
      // In RTL, the initial offset is zero and scrolling forward goes negative.
      const offset = Math.abs(row.scrollLeft);
      setPrevious(offset > 1);
      setNext(offset + row.clientWidth < row.scrollWidth - 1);
    }
    const observer = new ResizeObserver(update);
    observer.observe(row);
    row.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      row.removeEventListener("scroll", update);
    };
  }, [children.length, lang]);

  function move(direction: number) {
    const row = track.current!;
    const step = row.clientWidth + parseFloat(getComputedStyle(row).columnGap);
    row.scrollBy({ left: direction * step * (lang === "ar" ? -1 : 1) });
  }

  return (
    <section className="shelf" aria-labelledby={id}>
      <div className="sectionTitle">
        <h2 id={id}>{title}</h2>
        <div className="shelfActions">
          <button onClick={seeAll}>
            {t("Tout voir|See all|查看全部|عرض الكل")}
          </button>
          {(previous || next) && (
            <>
              <button
                className="shelfArrow"
                disabled={!previous}
                onClick={() => move(-1)}
                aria-controls={id + "-events"}
                aria-label={
                  t(
                    "Événements précédents|Previous events|上一组活动|الفعاليات السابقة",
                  ) +
                  " · " +
                  title
                }
              >
                <ChevronLeft />
              </button>
              <button
                className="shelfArrow"
                disabled={!next}
                onClick={() => move(1)}
                aria-controls={id + "-events"}
                aria-label={
                  t(
                    "Événements suivants|Next events|下一组活动|الفعاليات التالية",
                  ) +
                  " · " +
                  title
                }
              >
                <ChevronRight />
              </button>
            </>
          )}
        </div>
      </div>
      <div className="shelfTrack" id={id + "-events"} ref={track}>
        {children}
      </div>
    </section>
  );
}
