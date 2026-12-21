import type {Attachment} from "svelte/attachments";

/**
 * An attachment that turns any container to a dnd zone and all of its direct children to draggables.
 * Supports mouse, touch and keyboard interactions.
 * Pass a function that returns the options, not the options themselves: {@attach dndzone(() => ({items, onconsider, onfinalize}))}.
 * The zone is created once and updated whenever state the function reads changes.
 * The zone dispatches consider and finalize events, which call onconsider and onfinalize. The handlers are expected to
 * update the items, which then feed back in to the zone through the function.
 */
export declare function dndzone<T extends Item>(getOptions: () => Options<T>): Attachment<HTMLElement>;

/**
 * An attachment to make it easy to work with drag handles: {@attach dragHandleZone(() => ({items, onconsider, onfinalize}))}.
 * When using this you must also attach 'dragHandle' to an element inside each item within the zone.
 */
export declare function dragHandleZone<T extends Item>(getOptions: () => Options<T>): Attachment<HTMLElement>;

/**
 * An attachment that marks drag handles inside items that belong to a 'dragHandleZone': {@attach dragHandle}
 */
export declare const dragHandle: Attachment<HTMLElement>;

export type TransformDraggedElementFunction = (
    element?: HTMLElement, // the dragged element.
    draggedElementData?: Item, // the data of the item from the items array
    index?: number // the index the dragged element would get if dropped into the new dnd-zone
) => void;

export declare type Item = Record<string, any>;
export interface Options<T extends Item = Item> {
    items: T[]; // the list of items that was used to generate the children of the given node
    type?: string; // the type of the dnd zone. children dragged from here can only be dropped in other zones of the same type, defaults to a base type
    flipDurationMs?: number; // if the list animated using flip (recommended), specifies the flip duration such that everything syncs with it without conflict
    dragDisabled?: boolean;
    morphDisabled?: boolean;
    dropFromOthersDisabled?: boolean;
    zoneTabIndex?: number; // set the tabindex of the list container when not dragging
    zoneItemTabIndex?: number; // set the tabindex of the list container items when not dragging
    dropTargetClasses?: string[];
    dropTargetStyle?: Record<string, string>;
    transformDraggedElement?: TransformDraggedElementFunction;
    autoAriaDisabled?: boolean;
    centreDraggedOnCursor?: boolean;
    dropAnimationDisabled?: boolean;
    /**
     * Improve touch UX: true => default 80 ms delay, number => custom delay in ms.
     * false/undefined => drag starts instantly (legacy behaviour)
     */
    delayTouchStart?: boolean | number;
    /**
     * Use cursor position instead of dragged element center for drop zone detection
     */
    useCursorForDetection?: boolean;
    /**
     * Called with the consider event: whenever the dragged element needs to make room for itself in a new position in
     * the items, and when it leaves. Update the items to e.detail.items.
     */
    onconsider?: (e: CustomEvent<DndEvent<T>>) => void;
    /**
     * Called with the finalize event: on the target and origin zones when the dragged element is dropped into position.
     * Update the items to e.detail.items.
     */
    onfinalize?: (e: CustomEvent<DndEvent<T>>) => void;
}

/**
 * Will make the screen reader alert the provided text to the user
 * @param doc - the document to announce in, for a zone in another window such as an iframe or a popup.
 * Defaults to the document that loaded the library.
 */
export declare function alertToScreenReader(txt: string, doc?: Document): void;

// Every message key receives the same core context - itemLabel, zoneLabel, position, count -
// so a consumer can word any of them positionally. Only dragStarted carries an extra.
export interface AriaStrings {
    dragStarted?: (ctx: {itemLabel: string; zoneLabel: string; position: number; count: number; canMoveBetweenZones: boolean}) => string;
    movedToPosition?: (ctx: {itemLabel: string; zoneLabel: string; position: number; count: number}) => string;
    movedToZoneEnd?: (ctx: {itemLabel: string; zoneLabel: string; position: number; count: number}) => string;
    movedToZoneStart?: (ctx: {itemLabel: string; zoneLabel: string; position: number; count: number}) => string;
    dropped?: (ctx: {itemLabel: string; zoneLabel: string; position: number; count: number}) => string;
    zoneActiveInstruction?: string | ((ctx: {keyboardDragTrigger: "space" | "enter" | "space_or_enter"}) => string);
    zoneDragDisabledInstruction?: string;
}

/**
 * Overrides the strings the library speaks to screen readers. Merges over the built-in English defaults,
 * so each call describes a whole locale rather than patching the previous one - anything a call leaves
 * out goes back to English.
 * This is global and applies to all dndzones.
 * Pass null to restore the built-in English strings.
 */
export declare function setAriaStrings(overrides: AriaStrings | null): void;

/**
 * Chooses which key(s) start and stop a keyboard drag on a focused item. Keys outside the trigger are left
 * completely untouched by the library, so the app can use them - ex: "space" keeps Enter free to activate the
 * focused item. This is global and applies to all dndzones. It can be called at any time.
 * Pass null or undefined (or call with no argument) to restore the default, "space_or_enter".
 * @throws {Error} if given anything other than the documented values, null, or undefined
 */
export declare function setKeyboardDragTrigger(trigger?: "space" | "enter" | "space_or_enter" | null): void;

/**
 * Allows using another key instead of "id" in the items data. This is global and applies to all dndzones.
 * Has to be called when there are no rendered dndzones whatsoever.
 * @throws {Error} if it was called when there are rendered dndzones or if it is given the wrong type (not a string)
 */
export declare function overrideItemIdKeyNameBeforeInitialisingDndZones(newKeyName: string): void;

export enum TRIGGERS {
    DRAG_STARTED = "dragStarted",
    DRAGGED_ENTERED = "draggedEntered", //only relevant for pointer interactions
    DRAGGED_ENTERED_ANOTHER = "dragEnteredAnother", //only relevant for pointer interactions
    DRAGGED_OVER_INDEX = "draggedOverIndex", //only relevant for pointer interactions
    DRAGGED_LEFT = "draggedLeft", //only relevant for pointer interactions
    DRAGGED_LEFT_ALL = "draggedLeftAll", //only relevant for pointer interactions
    DROPPED_INTO_ZONE = "droppedIntoZone",
    DROPPED_INTO_ANOTHER = "droppedIntoAnother",
    DROPPED_OUTSIDE_OF_ANY = "droppedOutsideOfAny",
    DRAG_STOPPED = "dragStopped" //only relevant for keyboard interactions - when the use exists dragging mode
}

export enum SOURCES {
    POINTER = "pointer", // mouse or touch
    KEYBOARD = "keyboard"
}

export interface DndEventInfo {
    trigger: TRIGGERS; // the type of dnd event that took place
    id: string;
    source: SOURCES; // the type of interaction that the user used to perform the dnd operation
}

export type DndEvent<T = Item> = {
    items: T[];
    info: DndEventInfo;
};

export declare const SHADOW_ITEM_MARKER_PROPERTY_NAME: "isDndShadowItem";
export declare const SHADOW_PLACEHOLDER_ITEM_ID: "id:dnd-shadow-placeholder-0000";
export declare const DRAGGED_ELEMENT_ID: "dnd-action-dragged-el";
export declare const SHADOW_ELEMENT_HINT_ATTRIBUTE_NAME = "data-is-dnd-shadow-item-hint";

/**
 * Allows the user to show/hide console debug output
 */
export declare function setDebugMode(isDebug: boolean): void;

export enum FEATURE_FLAG_NAMES {
    // Default value: false, This flag exists as a workaround for issue 454 (basically a browser bug) - seems like these rect values take time to update when in grid layout. Setting it to true can cause strange behaviour in the REPL for non-grid zones, see issue 470
    USE_COMPUTED_STYLE_INSTEAD_OF_BOUNDING_RECT = "FEATURE_FLAG_NAMES.USE_COMPUTED_STYLE_INSTEAD_OF_BOUNDING_RECT"
}
export declare function setFeatureFlag(flagName: FEATURE_FLAG_NAMES, flagValue: boolean): void;
