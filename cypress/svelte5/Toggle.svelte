<script lang="ts">
    import {dndzone, dragHandleZone, dragHandle, type DndEvent} from "svelte-dnd-action";

    type Card = {id: string};

    let shown = $state(true);
    let items: Card[] = $state([{id: "t1"}, {id: "t2"}]);
    let considered = $state(0);

    function consider(e: CustomEvent<DndEvent<Card>>) {
        considered += 1;
        items = e.detail.items;
    }
    function finalize(e: CustomEvent<DndEvent<Card>>) {
        items = e.detail.items;
    }
</script>

<label><input type="checkbox" data-testid="shown" bind:checked={shown} /> zones shown</label>
<p>considered <output data-testid="considered">{considered}</output></p>

{#if shown}
    <section data-testid="plain" aria-label="plain" use:dndzone={{items}} onconsider={consider} onfinalize={finalize}>
        {#each items as card (card.id)}
            <div data-id={card.id}>{card.id}</div>
        {/each}
    </section>
    <section data-testid="with-handles" aria-label="with handles" use:dragHandleZone={{items: [{id: "th1"}]}}>
        <div data-id="th1"><span class="handle" aria-label="drag handle" use:dragHandle></span></div>
    </section>
{/if}
