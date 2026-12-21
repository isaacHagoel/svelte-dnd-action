<script lang="ts">
    import {dragHandleZone, dragHandle, type DndEvent} from "svelte-dnd-action";

    type Card = {id: string; label: string};

    let items: Card[] = $state([
        {id: "h1", label: "H1"},
        {id: "h2", label: "H2"},
        {id: "h3", label: "H3"}
    ]);

    function sort(e: CustomEvent<DndEvent<Card>>) {
        items = e.detail.items;
    }
</script>

<section data-testid="handles" aria-label="handles" {@attach dragHandleZone(() => ({items, onconsider: sort, onfinalize: sort}))}>
    {#each items as card (card.id)}
        <div data-id={card.id}>
            <span class="handle" aria-label="drag handle for {card.label}" {@attach dragHandle}></span>
            <span class="label">{card.label}</span>
        </div>
    {/each}
</section>
