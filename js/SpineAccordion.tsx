// Adapted from Crafter UI https://21st.dev/@crafterui/components/spine-accordion

"use client";

// A shelf of work you open one piece at a time.
//
// Closed, every project is a spine: a hairline column with its name set
// bottom-to-top along the edge, the way a title runs down the side of a book on
// a shelf. Point at one and it unfurls - the spine slides open into a framed
// picture and the art fades up inside it while everything else closes back to a
// hairline.
//
// The whole layout is one animated length: flex-basis. A closed panel asks for
// one spine's thickness, the open one asks for the entire shelf, and flex
// settles the overshoot by shrinking everybody in proportion - which, with the
// spines floored at their own thickness, hands the open panel every pixel the
// others do not need. The shelf therefore fits four pieces or twenty with no
// measurement and no per-count tuning, and the same rule stacks it into rows in
// a narrow container, because flex-basis follows the main axis whichever way it
// happens to point.
import * as React from "react";



export interface SpineAccordionItem {
  /** Project name, set along the spine. Also names the panel for a11y. */
  title: string;
  description: string; href: string; product: string; alt: string;
  /** Art revealed when the panel opens. Any src an <img> takes. */
  image: string;
  /** Sits at the far end of the spine, e.g. a year range. @default undefined */
  meta?: string;
}

export interface SpineAccordionProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "children" | "onChange"
> {
  /** Pieces, in shelf order. */
  items: SpineAccordionItem[];
  /** Open panel when controlled. Leave unset for internal state. @default undefined */
  index?: number;
  /** Open panel on mount when uncontrolled. @default 0 */
  defaultIndex?: number;
  /** Fires on every change, from pointer, tap or keyboard focus. @default undefined */
  onIndexChange?: (index: number) => void;
  /**
   * Thickness of a closed spine - its width in a row, its height in a stack.
   * Any CSS length; also sets the gutter the open panel's art is inset by.
   * @default "4rem"
   */
  spine?: string;
}

export function SpineAccordion({
  items,
  index,
  defaultIndex = 0,
  onIndexChange,
  spine = "4rem",
  className,
  ...props
}: SpineAccordionProps) {
  const [internal, setInternal] = React.useState(defaultIndex);
  const open = index ?? internal;
  const shelf = React.useRef<HTMLDivElement>(null);
  const previous = React.useRef(open);
  React.useLayoutEffect(() => {
    if (previous.current === open) return;
    previous.current = open;
    const row = shelf.current;
    if (!row || row.clientWidth > 810) return;
    const panel = row.children[open];
    const bounds = panel.getBoundingClientRect();
    const mast = document.querySelector('.mast')?.getBoundingClientRect().bottom ?? 100;
    if (bounds.top < mast || bounds.bottom > innerHeight)
      panel.scrollIntoView({block:'start', behavior:'instant'});
  }, [open]);

  const select = React.useCallback(
    (next: number) => {
      if (index === undefined) setInternal(next);
      onIndexChange?.(next);
    },
    [index, onIndexChange],
  );


  return (
    <section className={className} style={{ "--spine": spine } as React.CSSProperties} {...props}>
      <div className="industry-shelf" ref={shelf}>
        {items.map((item,i)=>{
          const isOpen = i === open;
          return <div key={item.title} className="industry-pane" data-open={isOpen}
            style={{ flexBasis: isOpen ? "100%" : "var(--spine)" }}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => select(i)}
              onFocus={event => { if(event.currentTarget.matches(':focus-visible')) select(i); }}
              onPointerEnter={(event) => {
                // Hover opens - but only under a mouse. On touch the enter
                // event arrives with the tap that is already selecting, and a
                // stylus fires it from a hover the reader never meant.
                if (event.pointerType === "mouse") select(i);
              }}

              aria-controls={'sector-'+i} aria-label={item.title}>
              <span>{item.title}</span><small aria-hidden="true">{item.meta}</small>
            </button>
            <div className="industry-art" id={'sector-'+i} aria-hidden={!isOpen}>
              <img src={item.image} alt={item.alt} loading="lazy" draggable={false}/>
              <div>
                <p>{item.description}</p>
                <a tabIndex={isOpen?0:-1} href={item.href}>{item.product} <span aria-hidden="true">&#8599;</span></a>
              </div>
            </div>
          </div>;
        })}
      </div>
    </section>
  );
}
