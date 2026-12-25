import type { HeadingSample } from "./anchors";
import { clamp } from "./utils";

/** Closest the label comes to the top or bottom of the pane, in pixels. */
const EDGE_GAP = 4;

/**
 * The heading that best names the stretch of the note between `top` and
 * `bottom`: the highest-level one in it, and the first of those on a tie. A
 * stretch with no heading of its own belongs to the last one above it.
 *
 * `headings` is in document order, positioned in the same space as the bounds.
 */
export function pickHeading(
    this: void,
    headings: readonly HeadingSample[],
    top: number,
    bottom: number
): HeadingSample | null {
    let best: HeadingSample | null = null;
    let above: HeadingSample | null = null;
    for (const heading of headings) {
        // A pixel of slack, so a heading sitting exactly on the top edge is not
        // lost to rounding.
        if (heading.y < top - 1) above = heading;
        else if (heading.y >= bottom) break;
        else if (!best || heading.level < best.level) best = heading;
    }
    return best ?? above;
}

/**
 * The label beside the pointer that names the section a click would land in.
 *
 * It sits in the minimap's container rather than in the panel, so changing it
 * never touches the panel's copy of the note.
 */
export class HeadingLabel {
    private readonly container: HTMLElement;
    private readonly element: HTMLElement;
    private readonly level: HTMLElement;
    private readonly text: HTMLElement;

    constructor(container: HTMLElement) {
        this.container = container;
        this.element = container.createDiv({ cls: "minimap-heading-label" });
        this.level = this.element.createSpan({
            cls: "minimap-heading-label-level",
        });
        this.text = this.element.createSpan({
            cls: "minimap-heading-label-text",
        });
    }

    /** Name `heading`, centred on `y` as measured from the container's top. */
    show(heading: HeadingSample, y: number) {
        const level = `H${heading.level}`;
        if (this.level.textContent !== level) this.level.setText(level);
        if (this.text.textContent !== heading.text)
            this.text.setText(heading.text);

        const height = this.element.offsetHeight;
        const lowest = this.container.clientHeight - height - EDGE_GAP;
        this.element.style.top = `${clamp(
            y - height / 2,
            EDGE_GAP,
            Math.max(EDGE_GAP, lowest)
        )}px`;
        this.element.classList.add("is-visible");
    }

    hide() {
        this.element.classList.remove("is-visible");
    }
}
