import {isElementOffDocument} from "../../src/helpers/intersection";
import {createDraggedElementFrom} from "../../src/helpers/styler";
import {isRTL} from "../../src/helpers/util";
import {createList, failOnListenerErrors, key} from "./helpers/otherWindow";

failOnListenerErrors();

describe("right-to-left support", () => {
    const cleanups = [];
    afterEach(() =>
        cleanups
            .splice(0)
            .reverse()
            .forEach(cleanup => cleanup())
    );

    describe("isRTL", () => {
        it("follows the direction an element inherits", () => {
            const wrapper = document.createElement("div");
            wrapper.dir = "rtl";
            const child = document.createElement("div");
            wrapper.appendChild(child);
            document.body.appendChild(wrapper);
            cleanups.push(() => wrapper.remove());
            expect(isRTL(child)).to.equal(true);
            expect(isRTL(document.body)).to.equal(false);
        });
    });

    describe("keyboard reordering", () => {
        const layouts = {
            row: {zone: {display: "flex"}},
            column: {zone: {}},
            "row-reverse": {zone: {display: "flex", flexDirection: "row-reverse", width: "300px"}, itemWidths: ["80px", "80px", "80px"]},
            "column of unequal widths": {zone: {width: "400px"}, itemWidths: ["40px", "300px", "40px"]}
        };
        function grabMiddleItem(dir, layout = "row") {
            const {zone, itemWidths} = layouts[layout];
            const created = createList(document, {label: "List", names: ["a", "b", "c"], type: "rtl-keys", style: zone});
            created.zone.dir = dir;
            if (itemWidths) {
                ["a", "b", "c"].forEach((name, i) => (created.element(name).style.width = itemWidths[i]));
            }
            cleanups.push(() => {
                created.action.destroy();
                created.zone.remove();
            });
            created.element("b").focus();
            key(created.element("b"), "Enter");
            return created;
        }

        [
            {dir: "ltr", arrow: "ArrowLeft", expected: ["b", "a", "c"]},
            {dir: "ltr", arrow: "ArrowRight", expected: ["a", "c", "b"]},
            {dir: "rtl", arrow: "ArrowLeft", expected: ["a", "c", "b"]},
            {dir: "rtl", arrow: "ArrowRight", expected: ["b", "a", "c"]},
            {dir: "rtl", arrow: "ArrowDown", expected: ["a", "c", "b"]},
            {dir: "rtl", arrow: "ArrowUp", expected: ["b", "a", "c"]},
            {dir: "rtl", layout: "column", arrow: "ArrowRight", expected: ["a", "c", "b"]},
            {dir: "rtl", layout: "column", arrow: "ArrowLeft", expected: ["b", "a", "c"]},
            {dir: "rtl", layout: "row-reverse", arrow: "ArrowRight", expected: ["a", "c", "b"]},
            {dir: "rtl", layout: "row-reverse", arrow: "ArrowLeft", expected: ["b", "a", "c"]},
            {dir: "rtl", layout: "column of unequal widths", arrow: "ArrowRight", expected: ["a", "c", "b"]},
            {dir: "rtl", layout: "column of unequal widths", arrow: "ArrowLeft", expected: ["b", "a", "c"]}
        ].forEach(({dir, layout = "row", arrow, expected}) => {
            it(`moves the item with ${arrow} as expected in a ${dir} ${layout}`, () => {
                const created = grabMiddleItem(dir, layout);
                key(created.element("b"), arrow);
                expect(created.names()).to.deep.equal(expected);
                key(created.element("b"), "Escape");
            });
        });
    });

    describe("dragged element", () => {
        it("keeps the direction it inherits from a dir=rtl ancestor below the document element", () => {
            const wrapper = document.createElement("div");
            wrapper.dir = "rtl";
            const item = document.createElement("div");
            item.textContent = "item";
            wrapper.appendChild(item);
            document.body.appendChild(wrapper);
            const draggedEl = createDraggedElementFrom(item);
            document.body.appendChild(draggedEl);
            cleanups.push(() => {
                draggedEl.remove();
                wrapper.remove();
            });
            expect(getComputedStyle(draggedEl).direction).to.equal("rtl");
        });
    });

    describe("isElementOffDocument in a right-to-left document", () => {
        ["html", "body"].forEach(dirOn => {
            it(`treats an element in the left overflow of a scrolled RTL document as on the document (dir on ${dirOn})`, () => {
                const {documentElement, body} = document;
                const dirEl = dirOn === "html" ? documentElement : body;
                const originalDir = dirEl.dir;
                const originalBodyStyle = body.getAttribute("style");
                dirEl.dir = "rtl";
                body.style.width = "3000px";
                body.style.height = "10px";
                const el = document.createElement("div");
                el.style.cssText = "position: fixed; left: 10px; top: 0; width: 20px; height: 20px";
                body.appendChild(el);
                cleanups.push(() => {
                    el.remove();
                    window.scrollTo(0, 0);
                    dirEl.dir = originalDir;
                    if (originalBodyStyle === null) body.removeAttribute("style");
                    else body.setAttribute("style", originalBodyStyle);
                });
                window.scrollTo(-(documentElement.scrollWidth - documentElement.clientWidth), 0);
                expect(window.scrollX, "the document scrolled into its left overflow").to.be.below(-100);
                expect(isElementOffDocument(el)).to.equal(false);
            });
        });

        it("still treats an element beyond the left overflow as off the document", () => {
            const {documentElement, body} = document;
            const originalBodyStyle = body.getAttribute("style");
            body.dir = "rtl";
            body.style.width = "3000px";
            body.style.height = "10px";
            const el = document.createElement("div");
            body.appendChild(el);
            cleanups.push(() => {
                el.remove();
                window.scrollTo(0, 0);
                body.dir = "";
                if (originalBodyStyle === null) body.removeAttribute("style");
                else body.setAttribute("style", originalBodyStyle);
            });
            const overflow = documentElement.scrollWidth - documentElement.clientWidth;
            el.style.cssText = `position: fixed; left: ${-overflow - 100}px; top: 0; width: 20px; height: 20px`;
            expect(isElementOffDocument(el)).to.equal(true);
        });
    });
});
