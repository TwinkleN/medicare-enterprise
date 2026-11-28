
import test from "node:test";
import assert from "node:assert/strict";
import { debounce } from "../src/utils/debounce.js";

test("debounce should execute only the latest call", async () => {
    let result = "";

    const searchPatients = (name) => {
        result = name;
    };

    const debouncedSearch = debounce(searchPatients, 500);

    debouncedSearch("J");
    debouncedSearch("Jo");
    debouncedSearch("John");

    await new Promise(resolve => setTimeout(resolve, 600));

    assert.equal(result, "John");
});
