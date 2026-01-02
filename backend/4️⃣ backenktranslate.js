const { TranslationServiceClient } = require("@google-cloud/translate").v3;

const client = new TranslationServiceClient();

module.exports = client;
