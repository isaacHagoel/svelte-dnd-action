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
        function grabMiddleItem(dir) {
            const created = createList(document, {label: "Row", names: ["a", "b", "c"], type: "rtl-keys", style: {display: "flex"}});
            created.zone.dir = dir;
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
            {dir: "rtl", arrow: "ArrowUp", expected: ["b", "a", "c"]}
        ].forEach(({dir, arrow, expected}) => {
            it(`moves the item the way ${arrow} points in a ${dir} zone`, () => {
                const created = grabMiddleItem(dir);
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
        it("treats an element in the left overflow of a scrolled RTL document as on the document", () => {
            const {documentElement, body} = document;
            const originalDir = documentElement.dir;
            const originalBodyStyle = body.getAttribute("style");
            documentElement.dir = "rtl";
            body.style.width = "3000px";
            body.style.height = "10px";
            const el = document.createElement("div");
            el.style.cssText = "position: fixed; left: 10px; top: 0; width: 20px; height: 20px";
            body.appendChild(el);
            cleanups.push(() => {
                el.remove();
                window.scrollTo(0, 0);
                documentElement.dir = originalDir;
                if (originalBodyStyle === null) body.removeAttribute("style");
                else body.setAttribute("style", originalBodyStyle);
            });
            window.scrollTo(-(documentElement.scrollWidth - documentElement.clientWidth), 0);
            expect(window.scrollX, "the document scrolled into its left overflow").to.be.below(-100);
            expect(isElementOffDocument(el)).to.equal(false);
        });
    });
});
