import {mount, type Component} from "svelte";
import "./style.css";
import * as dnd from "svelte-dnd-action";
import Lists from "./Lists.svelte";
import Handles from "./Handles.svelte";
import Toggle from "./Toggle.svelte";

const pages: Record<string, Component> = {lists: Lists, handles: Handles, toggle: Toggle};
const page = pages[location.search.slice(1)] ?? Lists;

// For assertions the page itself can't make, such as whether every zone was destroyed
Object.assign(window, {dnd});
mount(page, {target: document.getElementById("app")!});
