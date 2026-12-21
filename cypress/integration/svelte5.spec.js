// The zones, as {@attach} attachments in Svelte 5 pages built from cypress/svelte5 against the library build in dist/.
// `yarn test` builds both first (see the pretest script).
const PAGE = "cypress/svelte5/dist/index.html";
const UNKNOWN_OPTIONS_WARNING = "dndzone will ignore unknown options";

function visit(page) {
    // a query string rather than a hash, as cy.visit does not reload a page when only the hash changes
    cy.visit(`${PAGE}?${page}`, {
        onBeforeLoad(win) {
            cy.spy(win.console, "warn").as("warn");
            cy.spy(win.console, "error").as("error");
        }
    });
    cy.get("section").should("exist");
}

function center(el) {
    const rect = el.getBoundingClientRect();
    return {x: rect.left + rect.width / 2, y: rect.top + rect.height / 2};
}

function mouse(win, target, type, {x, y}) {
    target.dispatchEvent(new win.MouseEvent(type, {button: 0, clientX: x, clientY: y, bubbles: true, cancelable: true}));
}

// Presses the mouse on `grab`, drags it onto the centre of `drop` and releases it there
function pointerDrag(grab, drop) {
    let start;
    let end;
    cy.window().then(win => {
        const grabEl = win.document.querySelector(grab);
        start = center(grabEl);
        mouse(win, grabEl, "mousedown", start);
        mouse(win, win, "mousemove", {x: start.x, y: start.y + 5});
    });
    // let the consider handler re-render the list with the shadow item before measuring the destination
    cy.wait(50);
    cy.window().then(win => {
        end = center(win.document.querySelector(drop));
        mouse(win, win, "mousemove", {x: (start.x + end.x) / 2, y: (start.y + end.y) / 2});
        mouse(win, win, "mousemove", end);
    });
    // the zones are observed every 100-200ms
    cy.wait(400);
    cy.window().then(win => mouse(win, win, "mouseup", end));
}

function key(selector, keyName) {
    cy.window().then(win => {
        win.document.querySelector(selector).dispatchEvent(new win.KeyboardEvent("keydown", {key: keyName, bubbles: true, cancelable: true}));
    });
}

function shouldHaveOrder(zone, ids) {
    cy.get(`[data-testid="${zone}"] > [data-id]`).should($items => {
        expect($items.toArray().map(el => el.dataset.id)).to.deep.equal(ids);
    });
}

describe("Svelte 5", () => {
    afterEach(() => {
        // the handlers are taken out of the options before the zone sees them
        cy.get("@warn").should(warn => {
            const unknownOptions = warn.getCalls().filter(call => String(call.args[0]).includes(UNKNOWN_OPTIONS_WARNING));
            expect(unknownOptions, "unknown options warnings").to.have.length(0);
        });
        cy.get("@error").should("not.have.been.called");
    });

    describe("dndzone", () => {
        beforeEach(() => visit("lists"));

        it("reorders with the mouse, calling the handlers in the options", () => {
            pointerDrag('[data-id="a1"]', '[data-id="a3"]');
            shouldHaveOrder("first", ["a2", "a3", "a1"]);
            cy.get('[data-testid="log"] li').should("have.length", 1).and("have.text", "first:droppedIntoZone:a1");
            // the zone was not created again during the drag, so it keeps working
            pointerDrag('[data-id="a1"]', '[data-id="a2"]');
            shouldHaveOrder("first", ["a1", "a2", "a3"]);
        });

        it("moves an item to another zone", () => {
            pointerDrag('[data-id="a1"]', '[data-id="b1"]');
            cy.get('[data-testid="second"] > [data-id="a1"]').should("exist");
            shouldHaveOrder("first", ["a2", "a3"]);
            cy.get('[data-testid="log"] li').should($lines => {
                const lines = $lines.toArray().map(li => li.textContent);
                expect(lines).to.include("second:droppedIntoZone:a1");
                expect(lines).to.include("first:droppedIntoAnother:a1");
            });
        });

        it("reorders with the keyboard", () => {
            key('[data-id="a1"]', " ");
            key('[data-id="a1"]', "ArrowDown");
            key('[data-id="a1"]', " ");
            shouldHaveOrder("first", ["a2", "a1", "a3"]);
        });

        it("updates the zone when the state its options read changes", () => {
            cy.get('[data-testid="drag-disabled"]').check();
            pointerDrag('[data-id="a1"]', '[data-id="a3"]');
            shouldHaveOrder("first", ["a1", "a2", "a3"]);
            cy.get('[data-testid="log"] li').should("have.length", 0);

            cy.get('[data-testid="drag-disabled"]').uncheck();
            pointerDrag('[data-id="a1"]', '[data-id="a3"]');
            shouldHaveOrder("first", ["a2", "a3", "a1"]);
        });

        it("makes items that are added later draggable", () => {
            cy.get('[data-testid="add"]').click();
            shouldHaveOrder("first", ["a1", "a2", "a3", "new1"]);
            pointerDrag('[data-id="new1"]', '[data-id="a1"]');
            shouldHaveOrder("first", ["new1", "a1", "a2", "a3"]);
            cy.get('[data-testid="log"] li').should("have.text", "first:droppedIntoZone:new1");
        });

        it("makes items pushed into the same array draggable", () => {
            cy.get('[data-testid="push"]').click();
            shouldHaveOrder("first", ["a1", "a2", "a3", "new1"]);
            pointerDrag('[data-id="new1"]', '[data-id="a1"]');
            shouldHaveOrder("first", ["new1", "a1", "a2", "a3"]);
            cy.get('[data-testid="log"] li').should("have.text", "first:droppedIntoZone:new1");
        });

        it("rejects options that are not passed through a function", () => {
            cy.window().then(win => {
                expect(() => win.dnd.dndzone({items: []})).to.throw("dndzone expects a function that returns its options");
                expect(() => win.dnd.dragHandleZone({items: []})).to.throw("dragHandleZone expects a function that returns its options");
            });
        });
    });

    describe("dragHandleZone and dragHandle", () => {
        beforeEach(() => visit("handles"));

        it("drags only by the handle", () => {
            pointerDrag('[data-id="h1"] .label', '[data-id="h3"]');
            shouldHaveOrder("handles", ["h1", "h2", "h3"]);

            pointerDrag('[data-id="h1"] .handle', '[data-id="h3"]');
            shouldHaveOrder("handles", ["h2", "h3", "h1"]);
        });

        it("reorders with the keyboard from the handle", () => {
            cy.get('[data-id="h1"] .handle').should("have.attr", "role", "button").and("have.attr", "tabindex", "0");
            key('[data-id="h1"] .handle', " ");
            key('[data-id="h1"]', "ArrowDown");
            key('[data-id="h1"]', " ");
            shouldHaveOrder("handles", ["h2", "h1", "h3"]);
        });
    });

    describe("teardown", () => {
        beforeEach(() => visit("toggle"));

        it("destroys the zones when their elements are removed", () => {
            cy.window().then(win => {
                expect(() => win.dnd.overrideItemIdKeyNameBeforeInitialisingDndZones("id")).to.throw();
            });
            cy.get('[data-testid="shown"]').uncheck();
            cy.get("section").should("not.exist");
            cy.window().then(win => {
                expect(() => win.dnd.overrideItemIdKeyNameBeforeInitialisingDndZones("id")).not.to.throw();
            });
        });

        it("works again when the elements come back", () => {
            cy.get('[data-testid="shown"]').uncheck();
            cy.get("section").should("not.exist");
            cy.get('[data-testid="shown"]').check();
            pointerDrag('[data-id="t1"]', '[data-id="t2"]');
            shouldHaveOrder("plain", ["t2", "t1"]);
            // the handlers in the options of the new zone are called
            cy.get('[data-testid="considered"]').invoke("text").then(Number).should("be.greaterThan", 0);
        });
    });
});
