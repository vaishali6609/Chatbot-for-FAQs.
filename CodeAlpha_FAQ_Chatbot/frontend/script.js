/**
 * =============================================================================
 * CodeAlpha FAQ Chatbot — script.js
 * Frontend logic: send messages, call Flask API, render responses
 * =============================================================================
 */

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

/** Base URL of the Flask backend. Change port if you run on a different one. */
const API_BASE_URL = "http://127.0.0.1:5000";

/** POST endpoint for chatbot queries */
const CHAT_ENDPOINT = `${API_BASE_URL}/api/chat`;

// ---------------------------------------------------------------------------
// DOM References
// ---------------------------------------------------------------------------

const chatWindow     = document.getElementById("chat-window");
const userInput      = document.getElementById("user-input");
const sendBtn        = document.getElementById("send-btn");
const clearBtn       = document.getElementById("clear-btn");
const typingIndicator = document.getElementById("typing-indicator");
const errorBanner    = document.getElementById("error-banner");
const errorText      = document.getElementById("error-text");
const charCount      = document.getElementById("char-count");
const charCounter    = document.querySelector(".char-counter");

// ---------------------------------------------------------------------------
// Event Listeners
// ---------------------------------------------------------------------------

/** Send on button click */
sendBtn.addEventListener("click", handleSend);

/** Send on Enter key (Shift+Enter is ignored, so user can't add newlines anyway) */
userInput.addEventListener("keydown", function (e) {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    handleSend();
  }
});

/** Character counter update */
userInput.addEventListener("input", updateCharCounter);

/** Clear chat button */
clearBtn.addEventListener("click", clearChat);

// ---------------------------------------------------------------------------
// Core Functions
// ---------------------------------------------------------------------------

/**
 * handleSend
 * Validates the input, shows the user message, calls the backend,
 * and renders the bot's response.
 */
async function handleSend() {
  const question = userInput.value.trim();

  // --- Validation: empty input ---
  if (!question) {
    showError("Please type a question before sending.");
    userInput.focus();
    return;
  }

  // Hide any previous error
  hideError();

  // Render user's message bubble
  appendMessage(question, "user");

  // Clear and disable input while waiting
  userInput.value = "";
  updateCharCounter();
  setInputState(false);

  // Show typing / loading indicator
  showTypingIndicator();

  try {
    // --- Call the Flask backend ---
    const response = await fetch(CHAT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: question }),
    });

    // Handle HTTP-level errors (4xx, 5xx)
    if (!response.ok) {
      let errMsg = "An error occurred. Please try again.";
      try {
        const errData = await response.json();
        if (errData && errData.error) errMsg = errData.error;
      } catch (_) { /* ignore JSON parse errors on error responses */ }
      throw new Error(errMsg);
    }

    const data = await response.json();

    // Render the bot's answer
    hideTypingIndicator();
    appendMessage(data.answer, "bot", !data.found);

  } catch (error) {
    hideTypingIndicator();

    // Friendly message for network / server errors
    let displayMsg;
    if (
      error instanceof TypeError ||
      error.message.includes("Failed to fetch") ||
      error.message.includes("NetworkError")
    ) {
      displayMsg =
        "⚠️ Cannot connect to the chatbot server. Please make sure the Flask backend is running on port 5000 and try again.";
    } else {
      displayMsg = `⚠️ ${error.message}`;
    }

    appendMessage(displayMsg, "bot", true);
  }

  // Re-enable input
  setInputState(true);
  userInput.focus();
}

// ---------------------------------------------------------------------------
// UI Helper Functions
// ---------------------------------------------------------------------------

/**
 * appendMessage
 * Creates and inserts a message bubble into the chat window.
 *
 * @param {string}  text        - The message text to display.
 * @param {"user"|"bot"} sender - Which side the bubble belongs to.
 * @param {boolean} isError     - If true, applies the error/fallback style to bot messages.
 */
function appendMessage(text, sender, isError = false) {
  const messageDiv = document.createElement("div");
  messageDiv.classList.add("message");
  messageDiv.setAttribute("role", "article");

  if (sender === "user") {
    messageDiv.classList.add("user-message");

    // User avatar (initials icon)
    const avatar = document.createElement("div");
    avatar.classList.add("avatar", "user-avatar");
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = "You";

    // Bubble
    const bubble = document.createElement("div");
    bubble.classList.add("bubble");
    bubble.textContent = text;

    messageDiv.appendChild(avatar);
    messageDiv.appendChild(bubble);

  } else {
    // Bot message
    messageDiv.classList.add("bot-message");
    if (isError) messageDiv.classList.add("error-response");

    // Bot avatar
    const avatar = document.createElement("div");
    avatar.classList.add("avatar", "bot-avatar");
    avatar.setAttribute("aria-hidden", "true");
    avatar.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
        <path d="M12 2a2 2 0 0 1 2 2v1h1a3 3 0 0 1 3 3v1h.5a1.5 1.5 0 0 1 0 3H18v3a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3v-3h-.5a1.5 1.5 0 0 1 0-3H6V8a3 3 0 0 1 3-3h1V4a2 2 0 0 1 2-2zm-2 9a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm4 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"/>
      </svg>`;

    // Bubble — split on newlines to preserve paragraph formatting
    const bubble = document.createElement("div");
    bubble.classList.add("bubble");

    // Convert newline characters into separate <p> tags for readability
    const paragraphs = text.split("\n").filter(line => line.trim() !== "");
    if (paragraphs.length > 1) {
      paragraphs.forEach(para => {
        const p = document.createElement("p");
        p.textContent = para;
        bubble.appendChild(p);
      });
    } else {
      bubble.textContent = text;
    }

    messageDiv.appendChild(avatar);
    messageDiv.appendChild(bubble);
  }

  chatWindow.appendChild(messageDiv);
  scrollToBottom();
}

/**
 * scrollToBottom
 * Smoothly scrolls the chat window to show the latest message.
 */
function scrollToBottom() {
  chatWindow.scrollTo({ top: chatWindow.scrollHeight, behavior: "smooth" });
}

/**
 * showTypingIndicator
 * Reveals the animated "bot is typing" dots.
 */
function showTypingIndicator() {
  typingIndicator.classList.remove("hidden");
  // Scroll so the indicator is visible
  chatWindow.parentElement.appendChild(typingIndicator);
  scrollToBottom();
}

/**
 * hideTypingIndicator
 * Hides the typing indicator.
 */
function hideTypingIndicator() {
  typingIndicator.classList.add("hidden");
}

/**
 * setInputState
 * Enables or disables the text input and send button during API calls.
 *
 * @param {boolean} enabled
 */
function setInputState(enabled) {
  userInput.disabled  = !enabled;
  sendBtn.disabled    = !enabled;
}

/**
 * showError
 * Displays a validation or network error in the error banner.
 *
 * @param {string} message
 */
function showError(message) {
  errorText.textContent = message;
  errorBanner.classList.remove("hidden");
}

/**
 * hideError
 * Hides the error banner.
 */
function hideError() {
  errorBanner.classList.add("hidden");
}

/**
 * clearChat
 * Removes all messages from the chat window and re-inserts the welcome message.
 */
function clearChat() {
  // Clear all existing messages
  chatWindow.innerHTML = "";

  // Re-insert the welcome message
  const welcomeDiv = document.createElement("div");
  welcomeDiv.classList.add("message", "bot-message", "welcome-message");
  welcomeDiv.setAttribute("role", "article");
  welcomeDiv.innerHTML = `
    <div class="avatar bot-avatar" aria-hidden="true">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
        <path d="M12 2a2 2 0 0 1 2 2v1h1a3 3 0 0 1 3 3v1h.5a1.5 1.5 0 0 1 0 3H18v3a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3v-3h-.5a1.5 1.5 0 0 1 0-3H6V8a3 3 0 0 1 3-3h1V4a2 2 0 0 1 2-2zm-2 9a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm4 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"/>
      </svg>
    </div>
    <div class="bubble">
      <p>👋 Hello! I'm the <strong>LearnHub Assistant</strong>.</p>
      <p>I can answer questions about our online learning platform — courses, enrollment, certificates, payments, accounts, and more.</p>
      <p>Type your question below and press <strong>Enter</strong> or click <strong>Send</strong>.</p>
    </div>`;

  chatWindow.appendChild(welcomeDiv);

  // Clear input and hide errors
  userInput.value = "";
  updateCharCounter();
  hideError();
  userInput.focus();
}

/**
 * updateCharCounter
 * Updates the character count display and changes colour near the limit.
 */
function updateCharCounter() {
  const len = userInput.value.length;
  charCount.textContent = len;

  charCounter.classList.remove("near-limit", "at-limit");
  if (len >= 500) {
    charCounter.classList.add("at-limit");
  } else if (len >= 430) {
    charCounter.classList.add("near-limit");
  }
}

// ---------------------------------------------------------------------------
// Initialisation
// ---------------------------------------------------------------------------

/** Set focus to the input field on page load */
window.addEventListener("DOMContentLoaded", () => {
  userInput.focus();
});
