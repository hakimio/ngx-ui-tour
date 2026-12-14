export interface Rectangle {
    width: number;
    height: number;
    top: number;
    left: number;
}

export interface BackdropViewport {
    width: number;
    height: number;
    scrollX: number;
    scrollY: number;
}

/**
 * Four rectangles that cover `viewport` around `visibleSection` and leave a hole of
 * `offset` around the highlighted anchor.
 *
 * `visibleSection` is the part of the anchor that is actually visible, in viewport
 * coordinates. The returned rectangles are in document coordinates, so they stay in
 * place when the document scrolls.
 *
 * Sizes come from the viewport, not from the document: a document wider than the
 * viewport would otherwise stretch the backdrop, add a scrollbar and shift every
 * subsequent measurement.
 */
export const getBackdropRectangles = (
    visibleSection: DOMRect,
    viewport: BackdropViewport,
    offset: number,
): Rectangle[] => {
    const leftRect: Rectangle = {
            width: visibleSection.left + viewport.scrollX - offset,
            height: viewport.height,
            top: viewport.scrollY,
            left: 0
        },
        topRect: Rectangle = {
            width: visibleSection.width + offset * 2,
            height: visibleSection.top - offset,
            top: viewport.scrollY,
            left: visibleSection.left + viewport.scrollX - offset
        },
        bottomRect: Rectangle = {
            width: visibleSection.width + offset * 2,
            height: viewport.height - visibleSection.bottom - offset,
            top: visibleSection.bottom + viewport.scrollY + offset,
            left: visibleSection.left + viewport.scrollX - offset
        },
        rightRect: Rectangle = {
            width: viewport.width - visibleSection.right - offset,
            height: viewport.height,
            top: viewport.scrollY,
            left: visibleSection.right + viewport.scrollX + offset
        };

    return [leftRect, topRect, bottomRect, rightRect];
};
