
export const debounce = (callback, delay) => {
    let timer;

    return (...args) => {
        // Clear the previous timer
        clearTimeout(timer);

        // Start a new timer
        timer = setTimeout(() => {
            callback(...args);
        }, delay);
    };
};

/**
 * Why do we need a closure in debounce?

Interview-ready answer:
We use a closure to preserve the timer variable between function calls. 
This allows each new call to clear the previous timer and schedule a new one.
 Without the closure, we couldn't reliably maintain the timer state across calls.
 */