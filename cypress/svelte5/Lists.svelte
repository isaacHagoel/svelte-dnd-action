<script lang="ts">
    import {flip} from "svelte/animate";
    import {dndzone, type DndEvent} from "svelte-dnd-action";

    type Card = {id: string; label: string};

    const flipDurationMs = 100;
    let first: Card[] = $state([
        {id: "a1", label: "A1"},
        {id: "a2", label: "A2"},
        {id: "a3", label: "A3"}
    ]);
    let second: Card[] = $state([{id: "b1", label: "B1"}]);
    let dragDisabled = $state(false);
    let added = 0;
    // One line for every finalize, written by the handlers passed in the options
    let log: string[] = $state([]);

    function considerFirst(e: CustomEvent<DndEvent<Card>>) {
        first = e.detail.items;
    }
    function finalizeFirst(e: CustomEvent<DndEvent<Card>>) {
        first = e.detail.items;
        log.push(`first:${e.detail.info.trigger}:${e.detail.info.id}`);
    }
    function considerSecond(e: CustomEvent<DndEvent<Card>>) {
        second = e.detail.items;
    }
    function finalizeSecond(e: CustomEvent<DndEvent<Card>>) {
        second = e.detail.items;
        log.push(`second:${e.detail.info.trigger}:${e.detail.info.id}`);
    }
    function addCard() {
        added += 1;
        first = [...first, {id: `new${added}`, label: `New${added}`}];
    }
    function pushCard() {
        added += 1;
        first.push({id: `new${added}`, label: `New${added}`});
    }
</script>

<label><input type="checkbox" data-testid="drag-disabled" bind:checked={dragDisabled} /> drag disabled</label>
<button type="button" data-testid="add" onclick={addCard}>add a card</button>
<button type="button" data-testid="push" onclick={pushCard}>push a card</button>

<section
    data-testid="first"
    aria-label="first"
    {@attach dndzone(() => ({items: first, flipDurationMs, dragDisabled, onconsider: considerFirst, onfinalize: finalizeFirst}))}
>
    {#each first as card (card.id)}
        <div data-id={card.id} aria-label={card.label} animate:flip={{duration: flipDurationMs}}>{card.label}</div>
    {/each}
</section>

<section
    data-testid="second"
    aria-label="second"
    {@attach dndzone(() => ({items: second, flipDurationMs, dragDisabled, onconsider: considerSecond, onfinalize: finalizeSecond}))}
>
    {#each second as card (card.id)}
        <div data-id={card.id} aria-label={card.label} animate:flip={{duration: flipDurationMs}}>{card.label}</div>
    {/each}
</section>

<ol data-testid="log">
    {#each log as line, i (i)}
        <li>{line}</li>
    {/each}
</ol>
