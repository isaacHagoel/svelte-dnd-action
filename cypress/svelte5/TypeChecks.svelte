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

    const options = (): Options<Card> => ({items, flipDurationMs: 200});

    function check(node: HTMLElement) {
        // @ts-expect-error items is required
        dndzone(node, {flipDurationMs: 200});
        // @ts-expect-error items is required
        dragHandleZone(node, {});
        dragHandle(node).destroy();
    }
</script>

<div use:dndzone={{items, flipDurationMs: 200}} onconsider={consider} onfinalize={consider}></div>
<div use:dndzone={options()}></div>
<div use:dragHandleZone={{items}} onconsider={consider} use:check>
    <span use:dragHandle></span>
</div>
