<!-- Never rendered: svelte-check type checks it, and each @ts-expect-error fails the check if the next line has no error. -->
<script lang="ts">
    import {dndzone, dragHandleZone, dragHandle, TRIGGERS, type DndEvent, type Options} from "svelte-dnd-action";

    type Card = {id: number; title: string};

    let items: Card[] = $state([]);

    // The handlers' events are typed from the items
    function consider(e: CustomEvent<DndEvent<Card>>) {
        const title: string = e.detail.items[0].title;
        const trigger: TRIGGERS = e.detail.info.trigger;
        items = e.detail.items;
        return [title, trigger];
    }

    const options = (): Options<Card> => ({items, onconsider: consider, onfinalize: consider});

    function otherItems(e: CustomEvent<DndEvent<{id: number; other: boolean}>>) {
        return e;
    }

    // @ts-expect-error the options must be passed through a function
    dndzone({items: []});
    // @ts-expect-error items is required
    dndzone(() => ({flipDurationMs: 200}));
    // @ts-expect-error a handler for other items
    dndzone(() => ({items, onconsider: otherItems}));
    // @ts-expect-error a handler for other items
    dragHandleZone(() => ({items, onfinalize: otherItems}));
    // @ts-expect-error dragHandle is the attachment itself and takes no options
    dragHandle({items: []});
</script>

<div {@attach dndzone(() => ({items, flipDurationMs: 200, onconsider: consider, onfinalize: consider}))}></div>
<div {@attach dndzone(options)}></div>
<div {@attach dragHandleZone(() => ({items, onconsider: consider}))}>
    <span {@attach dragHandle}></span>
</div>
