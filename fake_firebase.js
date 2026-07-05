
global.firebase = {
    database: () => ({
        ref: () => ({
            on: () => {},
            once: () => Promise.resolve({ exists: () => false }),
            push: () => {},
            set: () => Promise.resolve(),
            update: () => Promise.resolve(),
            remove: () => Promise.resolve()
        })
    })
};
global.window = global;

