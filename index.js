/************************************
 * TELEGRAM BOT WITH FIREBASE + QUOTES
 ************************************/

const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');

// Firebase Admin
const { initializeApp, cert } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');

/* ==============================
   TELEGRAM BOT TOKEN
   ============================== */
const TOKEN = "8474608426:AAFdU1_78pS7RRrs9TF7Z7YmCoc2U0bJU3Y"; // 🔥 MUST be a valid NEW token

// Create Telegram bot (polling)
const bot = new TelegramBot(TOKEN, { polling: true });

/* ==============================
   SHOW TELEGRAM POLLING ERRORS
   ============================== */
bot.on("polling_error", (error) => {
  console.error("❌ TELEGRAM POLLING ERROR:", error.message);
});

/* ==============================``````````````````````````````````````````````````````11111111111111111111111111111111111111111111111111111111111111111111111111
   FIREBASE INITIALIZATION
   ============================== */
const serviceAccount = require('./serviceAccountKey.json');

initializeApp({
  credential: cert(serviceAccount)
});

const db = getFirestore();

console.log("🤖 Telegram Bot running with Firebase + Quote API...");

/* ==============================
   MESSAGE HANDLER
   ============================== */
bot.on('message', async (msg) => {
  const chatId = msg.chat.id;

  if (!msg.text) return;

  const input = msg.text.trim().split(" ");
  const command = input[0].toUpperCase();

  try {
    /* ===== INSERT COMMAND ===== */
    if (command === "INSERT") {
      if (input.length < 3) {
        return bot.sendMessage(
          chatId,
          "❌ Usage:\nINSERT <key> <value>"
        );
      }

      const key = input[1];
      const value = input.slice(2).join(" ");

      await db.collection("personalData").add({
        key: key,
        dataValue: value,
        userID: msg.from.id,
        createdAt: new Date()
      });

      return bot.sendMessage(chatId, `✅ "${key}" saved successfully`);
    }

    /* ===== GET COMMAND ===== */
    else if (command === "GET") {
      const snapshot = await db
        .collection("personalData")
        .where("userID", "==", msg.from.id)
        .get();

      if (snapshot.empty) {
        return bot.sendMessage(chatId, "❌ No data found");
      }

      let reply = "📄 Your Stored Data:\n\n";

      snapshot.forEach(doc => {
        const data = doc.data();
        reply += `🔹 ${data.key} : ${data.dataValue}\n`;
      });

      return bot.sendMessage(chatId, reply);
    }

    /* ===== QUOTE COMMAND (STABLE API) ===== */
    else if (command === "QUOTE") {
      const response = await axios.get("https://zenquotes.io/api/random");

      const quote = response.data[0].q;
      const author = response.data[0].a;

      return bot.sendMessage(
        chatId,
        `💬 "${quote}"\n\n— ${author}`
      );
    }

    /* ===== HELP MESSAGE ===== */
    else {
      return bot.sendMessage(
        chatId,
        `📌 Available Commands:

INSERT <key> <value>
GET
QUOTE`
      );
    }

  } catch (error) {
    console.error("❌ FULL ERROR:", error);
    bot.sendMessage(chatId, `⚠️ Error: ${error.message}`);
  }
});
