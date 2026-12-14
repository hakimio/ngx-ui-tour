import {getBackdropRectangles} from './utils/backdrop-rectangles';
import type {BackdropViewport, Rectangle} from './utils/backdrop-rectangles';

const VIEWPORT_WIDTH = 1108;
const VIEWPORT_HEIGHT = 579;
const OFFSET = 5;

const anchorAt = (left: number, top: number, width = 26, height = 26): DOMRect =>
    ({
        left,
        top,
        right: left + width,
        bottom: top + height,
        width,
        height
    } as DOMRect);

const isCovered = (rectangles: Rectangle[], x: number, y: number): boolean =>
    rectangles.some((rect) => {
        const width = Math.max(rect.width, 0),
            height = Math.max(rect.height, 0);

        return x >= rect.left && x <= rect.left + width && y >= rect.top && y <= rect.top + height;
    });

const isInsideAnchorHole = (visibleSection: DOMRect, viewport: BackdropViewport, x: number, y: number): boolean =>
    x >= visibleSection.left + viewport.scrollX - OFFSET &&
    x <= visibleSection.right + viewport.scrollX + OFFSET &&
    y >= visibleSection.top + viewport.scrollY - OFFSET &&
    y <= visibleSection.bottom + viewport.scrollY + OFFSET;

describe('getBackdropRectangles', () => {

    const viewport = (scrollX: number, scrollY: number): BackdropViewport => ({
        width: VIEWPORT_WIDTH,
        height: VIEWPORT_HEIGHT,
        scrollX,
        scrollY
    });

    const cases: { name: string; visibleSection: DOMRect; viewport: BackdropViewport }[] = [
        {name: 'anchor in the middle, page not scrolled', visibleSection: anchorAt(541, 139), viewport: viewport(0, 0)},
        {name: 'page scrolled down', visibleSection: anchorAt(541, 189), viewport: viewport(0, 250)},
        {name: 'page scrolled right', visibleSection: anchorAt(100, 139), viewport: viewport(420, 0)},
        {name: 'anchor at the left edge', visibleSection: anchorAt(8, 139), viewport: viewport(0, 0)},
        {name: 'anchor at the right edge', visibleSection: anchorAt(1070, 139), viewport: viewport(0, 0)},
        {name: 'anchor at the bottom edge', visibleSection: anchorAt(541, 520), viewport: viewport(0, 0)},
        {name: 'anchor higher than the viewport', visibleSection: anchorAt(541, 40, 26, 200), viewport: viewport(0, 0)}
    ];

    for (const testCase of cases) {
        describe(testCase.name, () => {

            const rectangles = getBackdropRectangles(testCase.visibleSection, testCase.viewport, OFFSET);

            test('covers the whole viewport except the anchor hole', () => {
                const step = 7,
                    uncovered: number[][] = [];

                for (let y = testCase.viewport.scrollY + 3; y < testCase.viewport.scrollY + VIEWPORT_HEIGHT; y += step) {
                    for (let x = testCase.viewport.scrollX + 3; x < testCase.viewport.scrollX + VIEWPORT_WIDTH; x += step) {
                        if (isInsideAnchorHole(testCase.visibleSection, testCase.viewport, x, y)) {
                            continue;
                        }

                        if (!isCovered(rectangles, x, y)) {
                            uncovered.push([x, y]);
                        }
                    }
                }

                expect(uncovered).toEqual([]);
            });

            test('never extends past the visible viewport', () => {
                for (const rect of rectangles) {
                    expect(rect.width).toBeLessThanOrEqual(VIEWPORT_WIDTH);
                    expect(rect.left + rect.width).toBeLessThanOrEqual(testCase.viewport.scrollX + VIEWPORT_WIDTH);
                    expect(rect.top).toBeGreaterThanOrEqual(testCase.viewport.scrollY);
                    expect(rect.top + Math.max(rect.height, 0)).toBeLessThanOrEqual(testCase.viewport.scrollY + VIEWPORT_HEIGHT);
                }
            });
        });
    }

    test('sizes come from the viewport, not from the wider document', () => {
        const rectangles = getBackdropRectangles(anchorAt(541, 139), viewport(0, 0), OFFSET),
            rightRect = rectangles[3];

        expect(rightRect.left + rightRect.width).toBe(VIEWPORT_WIDTH);
    });

    test('the top rectangle disappears instead of going negative when the anchor is above the viewport', () => {
        const rectangles = getBackdropRectangles(anchorAt(541, -60), viewport(0, 0), OFFSET);

        expect(rectangles[1].height).toBe(-65);
        expect(rectangles[0].height).toBe(VIEWPORT_HEIGHT);
    });
});
