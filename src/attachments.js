// The public dndzone, dragHandleZone and dragHandle: Svelte attachments, for {@attach ...} (svelte >= 5.29).
// They drive the zones in ./action.js and ./wrappers/withDragHandles.js, which are internal.
import {dndzone as createDndZone} from "./action";
import {dragHandleZone as createDragHandleZone, dragHandle as createDragHandle} from "./wrappers/withDragHandles";

/**
 * Turns one of the internal zones into an attachment factory.
 *
 * Svelte runs an attachment inside an effect: when state the attachment read changes, Svelte calls the cleanup it
 * returned and then runs it again, synchronously, on the same element. The zones are expensive to create and must
 * survive the consider handler changing the items in the middle of every drag, so a re-run updates the existing zone
 * rather than creating a new one: the cleanup only schedules the zone's destruction, and a re-run on the same element
 * takes the zone back before it happens. When the element goes away nothing takes the zone back, and it is destroyed.
 *
 * The options are read through a getter rather than passed as a value. With a value, {@attach} would read the state
 * itself and replace the whole attachment, in a later effect, whenever the items change.
 * @param {function(HTMLElement, Object): {update: function, destroy: function}} createZone
 * @param {string} name - the export's name, for error messages
 * @return {function(function(): Object): function(HTMLElement): function(): void}
 */
function zoneAttachment(createZone, name) {
    // the zone of each element, while it is attached or about to be destroyed
    const zones = new WeakMap();

    function destroyUnlessReattached(node, entry) {
        if (!entry.detached || zones.get(node) !== entry) return;
        zones.delete(node);
        entry.zone.destroy();
        node.removeEventListener("consider", entry.handleConsider);
        node.removeEventListener("finalize", entry.handleFinalize);
    }

    return function (getOptions) {
        if (typeof getOptions !== "function") {
            throw new Error(
                `${name} expects a function that returns its options, for example {@attach ${name}(() => ({items}))}, but instead it got a ${typeof getOptions}`
            );
        }
        return node => {
            // Read in the attachment's effect, so Svelte runs the attachment again when any state the getter, or the
            // zone, reads changes - including items changed in place. The handlers are kept aside rather than given to
            // the zone.
            const {onconsider, onfinalize, ...options} = getOptions() ?? {};
            let entry = zones.get(node);
            if (entry) {
                entry.detached = false;
                entry.handlers = {onconsider, onfinalize};
                entry.zone.update(options);
            } else {
                entry = {detached: false, handlers: {onconsider, onfinalize}};
                entry.handleConsider = e => entry.handlers.onconsider?.(e);
                entry.handleFinalize = e => entry.handlers.onfinalize?.(e);
                // Added before the zone is created, so the handlers run before the zone's own listeners (dragHandleZone
                // adds some)
                node.addEventListener("consider", entry.handleConsider);
                node.addEventListener("finalize", entry.handleFinalize);
                entry.zone = createZone(node, options);
                zones.set(node, entry);
            }
            const current = entry;
            return () => {
                current.detached = true;
                // The loading window's microtask queue, not the zone's: a closed popup's might never run, and the zone
                // would never be destroyed.
                queueMicrotask(() => destroyUnlessReattached(node, current));
            };
        };
    };
}

/**
 * {@attach dndzone(() => ({items, flipDurationMs, onconsider, onfinalize}))}
 * Turns the element to a dnd zone and all of its direct children to draggables. Supports mouse, touch and keyboard.
 * The zone dispatches consider and finalize events, which call onconsider and onfinalize. The handlers are expected to
 * update the items, which then feed back in to the zone through the getter.
 */
export const dndzone = zoneAttachment(createDndZone, "dndzone");

/**
 * {@attach dragHandleZone(() => ({items, onconsider, onfinalize}))}
 * A dndzone whose items can only be dragged by their handles. Mark the handle inside each item with {@attach dragHandle}.
 */
export const dragHandleZone = zoneAttachment(createDragHandleZone, "dragHandleZone");

/**
 * {@attach dragHandle}
 * Marks a drag handle inside an item of a dragHandleZone.
 * @param {HTMLElement} handle
 * @return {function(): void}
 */
export function dragHandle(handle) {
    return createDragHandle(handle).destroy;
}
