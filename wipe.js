const admin = require('firebase-admin');

// No credentials needed if we run this via the CLI or use a service account.
// Wait, to run a Node.js script against Firebase, I need service account credentials.
// A simpler way: I can just use firebase-cli commands to delete paths!
