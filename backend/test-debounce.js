
import { debounce } from "./src/utils/debounce.js";

const searchPatients = (name) => {
    console.log("Searching patients:", name);
};

const debouncedSearch = debounce(searchPatients, 500);

debouncedSearch("J");
debouncedSearch("Jo");
debouncedSearch("Joh");
debouncedSearch("John");
